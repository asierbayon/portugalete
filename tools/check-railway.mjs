// Check the visible railheads against the rendered terrain, not just the
// centreline formula. Sample past the old cutoff and the flight boundary.
import assert from 'node:assert/strict'
import {animate} from '../dist/motion.js'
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
// Measure the gap below the ore bridge and check the mouth in the hillside.
const district=new Scene()
const barges=[]
const {oreLoader}=landmarks(district,ground,(x,z,w,d,y,a)=>{
  if(w===8.35&&d===23.5)barges.push({x,z,a})
})
ray.ray.direction.set(0,1,0)
for(const offset of [-1.7,0,1.7]){
  ray.ray.origin.set(trackX(920)+offset,grade(920)+.56,920-offset)
  const span=ray.intersectObjects(district.children)[0]
  assert.ok(span&&span.distance>8&&span.distance<14,'Gálibo del paso inferior')
}
// Probe along the track at the bridge and the first chute. Both piers
// should be solid across the deck, wider at the foot, with open spans.
for(const [x,z,dx,dz] of [[-47,911,19,-28],[-27.21,782.75,-30,-77]]){
  ray.ray.direction.set(dx,0,dz).normalize()
  const {x:s,z:c}=ray.ray.direction
  for(const offset of [-1.9,0,1.9]){
    function face(y){
      ray.ray.origin.set(x-7*s+offset*c,y,z-7*c-offset*s)
      const hit=ray.intersectObjects(district.children)[0]
      assert.ok(hit&&hit.distance>5&&hit.distance<6,'Sección de la pila de piedra')
      return hit.distance
    }
    assert.ok(face(6)<face(15),'La base de la pila debe ser más ancha')
  }
}
ray.ray.origin.set(-104,21,954)
ray.ray.direction.set(-25,0,9).normalize()
const bore=ray.intersectObjects(district.children)[0]
assert.ok(bore&&bore.distance>20&&bore.distance<23,'Boca del túnel de La Benedicta')
console.log('Andenes, topes, vía de viajeros, paso inferior y túnel minero verificados.')

// Follow every stone to the hold, using the same footprints as the gull.
assert.equal(barges.length,2)
const batch=district.children.find(m=>m.name==='La Benedicta • descarga'&&m.geometry.type==='IcosahedronGeometry')
const landed=new Set()
for(let step=0;step<=250;step++){
  animate(district,step/25)
  const data=batch.instanceMatrix.array
  for(let i=0;i<batch.count;i++){
    const x=data[16*i+12],y=data[16*i+13],z=data[16*i+14]
    assert.ok(Number.isFinite(x+y+z))
    if(y>=3.2)continue
    assert.ok(barges.some(b=>{
      const dx=x-b.x,dz=z-b.z,c=Math.cos(b.a),s=Math.sin(b.a)
      return Math.abs(dx*c-dz*s)<3.5&&Math.abs(dx*s+dz*c)<6.9
    }),'Mineral fuera de la bodega')
    landed.add(i)
  }
}
assert.equal(landed.size,batch.count)
console.log('Descarga de mineral en las dos gabarras verificada.')

// The steamer waits for a signal. Track the stream in hatch coordinates
// and make sure the cargo stays aboard once the gate closes.
const ship=district.getObjectByName('La Benedicta • vapor')
const cargo=district.children.find(m=>m.name==='La Benedicta • embarque'&&m.geometry.type==='IcosahedronGeometry')
assert.ok(oreLoader.nearby(new Vector3(12,19,756)))
assert.ok(!oreLoader.nearby(new Vector3(-64,2,-177)))
// Count soles on the two end decks of each lighter and on the collier's
// bridge and side decks. Nobody should be standing in an open hold.
const hands=district.children.find(m=>m.name==='La Benedicta • tripulantes'&&m.geometry.type==='BoxGeometry')
function checkDecks(){
  const feet=Array.from({length:hands.count},(_,i)=>new Vector3().fromArray(hands.instanceMatrix.array,i*16+12))
  for(const {x,z,a} of barges){
    for(const end of [-1,1]){
      const aboard=feet.filter(p=>{
        const dx=p.x-x,dz=p.z-z,v=end*(dx*Math.sin(a)+dz*Math.cos(a))
        return Math.abs(p.y-2.259)<.001&&Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<2&&v>7.4&&v<11
      })
      assert.equal(aboard.length,2)
    }
  }
  feet.forEach(p=>ship.worldToLocal(p))
  assert.equal(feet.filter(p=>Math.abs(p.y-6.119)<.001&&Math.abs(p.x)<3.8&&Math.abs(p.z+7.75)<1.4).length,2)
  assert.equal(feet.filter(p=>Math.abs(p.y-3.434)<.001&&Math.abs(p.x)>3.5&&Math.abs(p.x)<4.6&&Math.abs(p.z)<5).length,4)
}
const snapshot=()=>cargo.instanceMatrix.array.slice()
const empty=snapshot()
animate(district,20)
assert.deepEqual(snapshot(),empty)
oreLoader.load(20)
const received=new Set(),local=new Vector3()
let peak=0
for(let step=0;step<=225;step++){
  const t=20+step/25
  animate(district,t)
  if(step%25===0)checkDecks()
  if(step===50)oreLoader.load(t) // Ignore a second signal mid-discharge.
  const data=cargo.instanceMatrix.array
  let top=0
  for(let i=0;i<cargo.count;i++){
    local.fromArray(data,16*i+12)
    ship.worldToLocal(local)
    assert.ok(Number.isFinite(local.x+local.y+local.z))
    if(i>=108)top=Math.max(top,local.y)
    else if(local.y>5)continue
    else received.add(i)
    assert.ok(Math.abs(local.x)<3.26&&Math.abs(local.z)<4.91&&local.y>=1.2,'Mineral fuera del vapor')
  }
  assert.ok(top>=peak)
  if(step<=105)assert.ok(top<1.22,'Bodega vacía antes de la caída del mineral')
  peak=top
}
assert.equal(received.size,108)
assert.ok(peak>4.3)
assert.equal(oreLoader.progress(29),1)
const full=snapshot()
animate(district,55)
assert.deepEqual(snapshot(),full)
oreLoader.load(55)
animate(district,55)
assert.deepEqual(snapshot(),empty)
animate(district,64)
assert.deepEqual(snapshot(),full)
oreLoader.reset()
animate(district,65)
assert.equal(oreLoader.progress(65),null)
assert.deepEqual(snapshot(),empty)
console.log('Señal, embarque del mineral, carga a bordo y reinicio del vapor verificados.')
