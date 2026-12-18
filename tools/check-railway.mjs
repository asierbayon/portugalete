// Check the visible railheads against the rendered terrain, not just the
// centreline formula. Sample past the old cutoff and the flight boundary.
import assert from 'node:assert/strict'
import {Scene,Raycaster,Vector3} from '../dist/three.js'
import {terrain,ground} from '../dist/terrain.js'
import {terminus} from '../dist/terminus.js'
import {grade,trackX,platformX} from '../dist/railway.js'

const scene=new Scene()
terrain(scene)
const stops=[]
terminus(scene,(...body)=>stops.push(body))
const rail=scene.getObjectByName('Portugalete – La Benedicta – Sestao')
assert.ok(rail)
const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
function check(x,z){
  ray.ray.origin.set(x,30,z)
  const hit=ray.intersectObject(rail)[0]
  assert.ok(hit&&Math.abs(hit.point.y-grade(z)-.555)<.02,'Missing rail at '+[x,z])
  assert.ok(ground(x,z)<hit.point.y-.2,'Buried rail at '+[x,z])
}
for(const sign of [-1,1]){
  for(let z=163;z<1600;z+=3){
    const slope=trackX(z+.5)-trackX(z-.5)
    check(trackX(z)+sign*.824*Math.hypot(1,slope),z)
  }
  check(platformX-4.02+sign*.824,340)
}
assert.equal(stops.filter(([,z])=>z<170).length,2)
assert.ok(trackX(920)>-74&&trackX(920)<-47,'Missed the ore viaduct')
console.log('Both platforms, buffer stops and passenger rail clearance passed.')
