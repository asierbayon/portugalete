import {fishing} from '../dist/fishing.js'
import {animate} from '../dist/motion.js'
import assert from 'node:assert/strict'
import {Scene,Vector3} from '../dist/three.js'
import {bank,ground} from '../dist/terrain.js'
import {harbour} from '../dist/harbour.js'
const scene=new Scene()
const update=harbour(scene,ground,()=>{})
fishing(scene,ground,()=>{})
const boats=scene.children.filter(m=>m.name==='Arrantzaleak')
assert.equal(boats.length,5)
const crew=boats.map(o=>o.geometry.attributes.position.array.slice())
const ships=scene.children.filter(m=>m.name==='El Abra • vapor')
const sails=scene.children.filter(m=>m.name==='El Abra • velero')
const skiffs=scene.children.filter(m=>m.name==='El Abra • bote')
assert.deepEqual([ships.length,sails.length,skiffs.length],[3,15,30])
const fleet=[...ships,...sails,...skiffs,...boats]
const initial=fleet.map(o=>o.position.clone())
const eye=o=>new Vector3(0,.83,-2).multiplyScalar(o.scale.x).applyQuaternion(o.quaternion).add(o.position)
const eyes=skiffs.map(eye)
for(let t=1;t<=500;t++){
  update(t)
  animate(scene,t)
  for(const [i,o] of fleet.entries()){
    const {x,z}=o.position
    if(t===1)assert.ok(o.position.distanceTo(initial[i])>.001)
    if(i>=48){
      if(t===1)assert.notDeepEqual(o.geometry.attributes.position.array,crew[i-48])
      continue
    }
    if(i>=18){
      assert.ok(eye(o).distanceTo(eyes[i-18])<1e-6)
      continue
    }
    assert.ok(Math.abs(z)>35)
    for(const f of [-1,0,1]){
      const d=f*(i<3?23:6)*o.scale.x
      const u=x+d*Math.sin(o.rotation.y),v=z+d*Math.cos(o.rotation.y)
      assert.ok(u>bank(v,-1)+4&&u<bank(v,1)-4&&Math.abs(u+80)>7,'Costa '+[i,t,u,v])
    }
  }
}
update(0)
animate(scene,0)
boats.forEach((o,i)=>assert.deepEqual(o.geometry.attributes.position.array,crew[i]))
assert.deepEqual(fleet.map(o=>o.position),initial)
console.log('Rumbos, orillas, amarras y paso de la barquilla verificados.')
