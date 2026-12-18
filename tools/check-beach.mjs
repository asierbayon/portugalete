// Run with node tools/check-beach.mjs. No browser or GPU required.
import assert from 'node:assert/strict'
import {Scene} from '../dist/three.js'
import {ground,beachStart} from '../dist/terrain.js'
import {bathers} from '../dist/bathers.js'

const scene=new Scene()
const update=bathers(scene,ground)
const animated=scene.children.filter(m=>m.userData.bathers)
const parties=animated.filter(m=>m.name.endsWith('parties'))
const towels=scene.children.filter(m=>!m.userData.bathers)
assert.ok(animated.length && parties.length)
const snapshot=meshes=>meshes.map(m=>m.instanceMatrix.array.slice())
const initial=snapshot(animated), guests=snapshot(parties),still=snapshot(towels)
const spray=animated.find(m=>m.geometry.type==='OctahedronGeometry')
assert.ok(spray)
for(let i=1;i<=240;i++){
  update(i/4)
  for(const mesh of animated){
    assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
    assert.equal(mesh.instanceMatrix.count,mesh.count)
  }
  // Every splash should be offshore and on the beach side of the iron pier.
  const a=spray.instanceMatrix.array
  for(let j=12;j<a.length;j+=16){
    const x=a[j],z=a[j+2]
    assert.ok(x>beachStart(z)&&x< -83,`Salpicadura fuera del agua en ${x}, ${z}`)
  }
}
assert.notDeepEqual(snapshot(animated),initial)
assert.notDeepEqual(snapshot(parties),guests)
assert.deepEqual(snapshot(towels),still)
update(0)
assert.deepEqual(snapshot(animated),initial)
console.log('Animación de la playa, distancia a la orilla y repetibilidad verificadas.')
