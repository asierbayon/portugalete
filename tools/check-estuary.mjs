import assert from 'node:assert/strict'
import {Scene} from '../dist/three.js'
import {terrain,ground} from '../dist/terrain.js'
import {barakaldoBank as left} from "../dist/barakaldo-plan.js"
import {nervion,erandioBank as right} from '../dist/estuary.js'
import {bankLine,pavement} from '../dist/bilbao-quays.js'
import {landmarks} from '../dist/landmarks.js'
import {walkingSurface} from '../dist/walking.js'

const scene=new Scene()
terrain(scene)
const bodies=[]
landmarks(scene,ground,(...args)=>{bodies.push(args)})
const q=scene.children.find(m=>m.name==='Bilbao • Muelles de la ría')
const surface=walkingSurface(q,ground)
const water=(x,z)=>assert.equal(ground(x,z),0,'cauce interrumpido en '+[x,z])
for(let z=2432;z<5376;z+=3)water((left(z)+right(z))/2,z)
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
console.log('Cauce continuo desde el Galindo y muelles de Bilbao transitables.')
