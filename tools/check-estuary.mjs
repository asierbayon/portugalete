import assert from 'node:assert/strict'
import {Scene,Vector3,Object3D} from '../dist/three.js'
import {terrain,ground} from '../dist/terrain.js'
import {barakaldoBank as left} from "../dist/barakaldo-plan.js"
import {nervion,erandioBank as right} from '../dist/estuary.js'
import {bankLine,pavement} from '../dist/bilbao-quays.js'
import {landmarks} from '../dist/landmarks.js'
import {crossings,bridgePoint,roadHeight,bridgePoints} from '../dist/bilbao-bridges.js'
import {passage} from '../dist/sendeja.js'
import {armFrame,swingAngle,swingPoints,swingCycle} from '../dist/perro-chico.js'
import {erandioRail} from '../dist/erandio.js'
import {walkingSurface} from '../dist/walking.js'

const scene=new Scene()
terrain(scene)
const bodies=[]
const {showDistricts}=landmarks(scene,ground,(...args)=>{
 bodies.push(args)
 return (x,z,h,a)=>{args[0]=x;args[1]=z;args[4]=h;args[5]=a}
})
const q=scene.children.find(m=>m.name==='Bilbao • Muelles de la ría')
const surface=walkingSurface(q,ground)
const water=(x,z)=>assert.equal(ground(x,z),0,'cauce interrumpido en '+[x,z])
for(let z=2432;z<5376;z+=3)water((left(z)+right(z))/2,z)
const railway=erandioRail()
for(let i=0;i<=500;i++){
 const {x,z}=railway.getPoint(i/500)
 assert.ok(x>right(z)+10&&ground(x,z)>0,'vía sobre el cauce en '+[x,z])
}
assert.ok(Math.abs(left(4852)-957)<2,'estribo nº 5 de la Orconera')
for(let i=1;i<nervion.length;i++){
 const [x,z]=nervion[i-1],[u,v]=nervion[i]
 if(v>11900)break
 for(let k=0;k<1;k+=.015)water(x+k*(u-x),z+k*(v-z))
}
for(const side of [-1,1]){
 const line=bankLine(side,2)
 for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i]
  for(let k=.02;k<1;k+=.02){
    const a=x+k*(u-x),b=z+k*(v-z)
    assert.ok(Math.abs(surface(a,b)-pavement)<.01,'muelle interrumpido en '+[a,b])
  }
 }
}
// Follow the centre and each side from quay to quay. Under the arches
// swimming height must never snap the gull onto the roadway above.
for(const [i,site] of crossings.entries()){
 const name=bridgePoints[i][0]
 const deck=scene.children.find(m=>m.name==='Bilbao • '+name&&m.userData.walkway)
 const walk=walkingSurface(deck,surface)
 for(const v of [0,site.w/2-.6,-site.w/2+.6]){
  for(let u=-site.r-9.97;u<site.r+10;u+=.13){
    const [x,z]=bridgePoint(site,u,v),h=roadHeight(site,u)
    assert.ok(Math.abs(walk(x,z,h)-h)<.01,name+' · tablero en '+[x,z])
    if(Math.abs(u)<site.r-8)assert.equal(walk(x,z,1),0,name+' · bajo el tablero')
  }
 }
}
// Moving collision strips must rotate off the centreline with the leaves.
const [,x,z]=swingPoints[0],camera={position:new Vector3(x,14,z)}
const leaves=bodies.filter(b=>b[3]===3.52&&b[2]===2&&Math.hypot(b[0]-x,b[1]-z)<46)
assert.equal(leaves.length,42)
for(const t of [0,42,70,97,145]){
 showDistricts(t,camera)
 const gap=Math.min(...leaves.map(([u,v])=>Math.hypot(x-u,z-v)))
 if(swingAngle(t)===0)assert.ok(gap<=1.01,'las hojas no cierran')
 if(t===70)assert.ok(gap>32,'el canal sigue ocupado')
 for(const s of [-1,1]){
  const [u,v,a]=armFrame(s,t)
  for(const d of [-8,16,32])assert.ok(leaves.some(([X,Z])=>
    Math.hypot(u+d*Math.cos(a)-X,v-d*Math.sin(a)-Z)<.01))
 }
}
// Check the full bow-to-stern sweep in both directions. Allow 2.2 m
// for half the beam, 1.8 m for the bridge and at least 3 m to spare.
const tug=new Object3D()
for(let t=0;t<2*swingCycle;t+=.25){
 passage(tug,t)
 const {position,rotation}=tug
 for(const s of [-1,1]){
  const [u,v,a]=armFrame(s,t)
  for(let d=-9;d<=9;d++){
   const X=position.x+d*Math.sin(rotation.y)-u,Z=position.z+d*Math.cos(rotation.y)-v
   const l=Math.max(-9.8,Math.min(33,X*Math.cos(a)-Z*Math.sin(a)))
   assert.ok(Math.hypot(X-l*Math.cos(a),Z+l*Math.sin(a))>7,'maniobra del remolcador a '+t+' s')
  }
 }
}
console.log('Cauce continuo, muelles transitables, cuatro pasos inferiores y pasarela giratoria verificados.')
