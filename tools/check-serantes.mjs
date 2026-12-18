// Verify the terrain that actually gets rendered, independently of ground().
import assert from 'node:assert/strict'
import {Raycaster,Scene,Vector3} from '../dist/three.js'
import {terrain,ground} from '../dist/terrain.js'
import {landmarks} from '../dist/landmarks.js'
const scene=new Scene(),bodies=[]
terrain(scene)
const patches=scene.children.filter(m=>m.name.startsWith('Serantes'))
const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
function check(x,z){
  ray.ray.origin.set(x,600,z)
  const hit=ray.intersectObjects(patches)[0]
  assert.ok(hit&&Math.abs(hit.point.y-ground(x,z))<.001,'desnivel en '+[x,z])
}
for(const [x,z,y] of [[-2334,-3137,451],[-2143,-2850,358],[-1509,-2071,245]]){
  assert.equal(ground(x,z),y)
  for(let a=0;a<6.28;a+=.42)for(const r of [4,11,28,52,72,85])
    check(x+r*Math.cos(a),z+r*Math.sin(a))
}
const south=v=>[-2143+v*Math.sin(-.3),-2850+v*Math.cos(-.3)]
assert.ok(ground(...south(52))<355,'foso excavado en la ladera')
assert.ok(Math.abs(ground(...south(40))-358)<.001)
assert.ok(Math.abs(ground(...south(59))-358)<.001)
landmarks(scene,ground,(...box)=>{bodies.push(box);return ()=>{}})
const perches=scene.userData.perches
for(const [x,z,y] of [[-2334,-3137,459],[-2143,-2850,364],[-1509,-2071,250.9]]){
  const nearby=perches.filter(p=>Math.hypot(p.x-x,p.z-z)<37&&p.y>=y)
  assert.ok(nearby.length>=3,'posaderos en '+[x,z])
  for(const p of nearby){
    assert.ok(bodies.some(([x,z,w,d,y,a=0])=>{
      const dx=p.x-x,dz=p.z-z
      return Math.abs(p.y-y)<.3&&Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<w/2&&
        Math.abs(dx*Math.sin(a)+dz*Math.cos(a))<d/2
    }),'la cubierta debe impedir atravesar el edificio')
  }
}
console.log('Cotas, foso, colisiones y posaderos del Serantes verificados.')
