// Check the visible railheads against the rendered terrain, not just the
// centreline formula. Sample past the old cutoff and the flight boundary.
import assert from 'node:assert/strict'
import {Scene,Raycaster,Vector3} from '../dist/three.js'
import {terrain,ground} from '../dist/terrain.js'
import {landmarks} from '../dist/landmarks.js'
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
// Measure the gap below the trestle and check the mouth in the hillside.
const district=new Scene()
landmarks(district,ground,()=>{})
ray.ray.direction.set(0,1,0)
for(const offset of [-1.7,0,1.7]){
  ray.ray.origin.set(trackX(920)+offset,grade(920)+.56,920-offset)
  const span=ray.intersectObjects(district.children)[0]
  assert.ok(span&&span.distance>8&&span.distance<14,'Gálibo del paso inferior')
}
ray.ray.origin.set(-104,21,954)
ray.ray.direction.set(-25,0,9).normalize()
const bore=ray.intersectObjects(district.children)[0]
assert.ok(bore&&bore.distance>20&&bore.distance<23,'Boca del túnel de La Benedicta')
console.log('Andenes, topes, vía de viajeros, paso inferior y túnel minero verificados.')
