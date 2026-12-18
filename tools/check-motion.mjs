import {tramway} from '../dist/tramway.js'
import {walkingSurface} from '../dist/walking.js'
import {bridge} from '../dist/bridge.js'
import {pier} from '../dist/pier.js'
import {town} from '../dist/town.js'
import assert from 'node:assert/strict'
import {Scene} from '../dist/three.js'
import {grade,trackX} from '../dist/railway.js'
import {animate} from '../dist/motion.js'
import {ground,terrain} from '../dist/terrain.js'
import {landmarks} from '../dist/landmarks.js'

const scene=new Scene()
terrain(scene)
landmarks(scene,ground,()=>{})
function checkParts(name,count,update=t=>animate(scene,t)){
  const meshes=scene.children.filter(m=>m.name===name)
  assert.equal(meshes.length,count,name)
  const snapshot=()=>meshes.map(m=>m.instanceMatrix.array.slice())
  update(0)
  const first=snapshot()
  for(const t of [.71,3.5,26,113.17]){
    update(t)
    meshes.forEach((m,i)=>{
      assert.ok(m.userData.moving&&!m.castShadow)
      assert.ok(m.instanceMatrix.array.every(Number.isFinite))
      assert.notDeepEqual(m.instanceMatrix.array,first[i],name)
    })
  }
  update(0)
  assert.deepEqual(snapshot(),first)
}
checkParts('Los Hoyos • ganado',3)
const herd=scene.getObjectByName('Los Hoyos • ganado')
const centers=()=>Array.from(herd.instanceMatrix.array).filter((_,i)=>i%16===12)
const start=centers()
animate(scene,1)
const end=centers()
// Each cow has a body, four patches, two ears, a tail, neck, head and muzzle.
for(let i=0;i<=8;i++)assert.notEqual(start[i*11],end[i*11])
console.log('Movimiento de las ocho vacas y del burro verificado.')

const ferry=bridge(scene)
checkParts('Puente Bizkaia • viajeros',5,t=>{ferry(t);animate(scene,t)})
for(const t of [0,19,33,61,82]){
  const x=ferry(t)
  animate(scene,t)
  let feet=0
  for(const mesh of scene.children.filter(m=>m.name==='Puente Bizkaia • viajeros')){
    const a=mesh.instanceMatrix.array
    for(let i=12;i<a.length;i+=16){
      assert.ok(Math.abs(a[i]-x)<3.2)
      assert.ok(Math.abs(a[i+2])<2.85)
      assert.ok(a[i+1]>3.29&&a[i+1]<5.5)
      if(a[i+1]<3.34)feet++
    }
  }
  assert.equal(feet,16)
}
const gradient=()=>({addColorStop(){}})
const brush=new Proxy({
  createLinearGradient:gradient,createRadialGradient:gradient,
  createImageData:()=>({data:new Uint8ClampedArray(0)}),
  getImageData:()=>({data:new Uint8ClampedArray(0)})
},{get:(g,key)=>g[key]??(()=>{})})
globalThis.document={createElement:()=>({getContext:()=>brush})}
const train=[]
const stacks=town(scene,ground,(x,z,w,d,y,yaw)=>{
  if(w!==3||d<9)return
  const body={x,z,y,yaw}
  train.push(body)
  return (x,z,y,yaw)=>Object.assign(body,{x,z,y,yaw})
})
checkParts('Portugalete • paseo',6)
console.log('Paseantes y pasajeros de la barquilla verificados.')

checkParts('Bilbao–Portugalete • tren',2)
checkParts('La Benedicta • vagonetas',3)
checkParts('La Benedicta • cargadores',4)
const surface=scene.children.filter(m=>m.name==='Town paving'||m.userData.walkway)
  .reduce((height,mesh)=>walkingSurface(mesh,height),ground)
tramway(scene,()=>{},surface)
checkParts('Azeta • tranvía',2)
checkParts('Santurce • tranvía',2)
assert.equal(train.length,6)
const engines=[train[0],train.at(-1)],funnels=stacks.slice(-2)
const directions=new Set()
let nearest=Infinity,farthest=0
for(let t=0;t<260;t+=.5){
  const previous=train[0].z
  animate(scene,t)
  for(const [i,{x,z,y}] of train.entries()){
    assert.ok(Math.abs(x-trackX(z))<.05)
    assert.ok(Math.abs(y-grade(z)-.555-(i===0||i===5?4.3:3.82))<.04)
    if(i)assert.ok(Math.abs(Math.hypot(x-train[i-1].x,z-train[i-1].z)-(i===1||i===5?11.7:13.8))<.05)
  }
  const dz=train[0].z-previous
  for(const [i,engine] of engines.entries()){
    const stack=funnels[i],sign=i===0?-1:1
    assert.ok(Math.abs(Math.hypot(engine.x-stack.x,engine.z-stack.z)-3.5)<.03)
    assert.ok(sign*(stack.z-engine.z)>0)
    if(Math.abs(dz)>.01){
      directions.add(Math.sign(dz))
      assert.equal(stack.strength,sign*dz>0?1:0,'Solo tira la locomotora delantera')
    }
  }
  nearest=Math.min(nearest,train[0].z)
  farthest=Math.max(farthest,train.at(-1).z)
}
assert.equal(directions.size,2)
assert.ok(nearest>171&&nearest<180&&farthest>1200&&farthest<1260)
console.log('Recorrido, gálibo, acoplamiento y chimenea del tren verificados.')

const deck=new Scene()
pier(deck,ground,()=>{})
const visitors=deck.children.filter(m=>m.userData.moving)
assert.equal(visitors.length,13)
const cart=deck.getObjectByName('Muelle de Hierro • carretilla')
const porter=deck.getObjectByName('Muelle de Hierro • porter')
const poses=()=>visitors.map(m=>m.geometry.attributes.position.array.slice())
const rest=poses()
for(let t=.5;t<=70;t+=.5){
  animate(deck,t)
  assert.ok(Math.abs(cart.position.distanceTo(porter.position)-1.42)<1e-5)
  assert.equal(cart.rotation.y,porter.rotation.y)
  for(const [i,m] of visitors.entries()){
    assert.ok(m.position.x>-82.55&&m.position.x< -77.45)
    const p=m.geometry.attributes.position
    if(t===.5)assert.notDeepEqual(p.array,rest[i])
    if(m.name.endsWith('angler')){
      let y=Infinity
      for(let j=0;j<p.count;j++)y=Math.min(y,p.getY(j))
      assert.ok(y<0)
    }
  }
}
animate(deck,0)
assert.deepEqual(poses(),rest)
console.log('Paseantes, aparejos y carretilla del muelle verificados.')
