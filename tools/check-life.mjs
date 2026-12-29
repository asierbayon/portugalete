import assert from 'node:assert/strict'
import {Scene,Vector3} from '../dist/three.js'
import {animate} from '../dist/motion.js'
import {market} from '../dist/market.js'
import {neighbours} from '../dist/neighbours.js'
import {flock} from '../dist/flock.js'
import {bridge} from '../dist/bridge.js'
import {waterside} from '../dist/tides.js'
import {tide,minutes,light} from '../dist/weather.js'
import {riverFinds} from '../dist/river-finds.js'
import {keepsakes} from '../dist/album.js'

const scene=new Scene(),surface=()=>3.22
const bird={pos:new Vector3(-118,.4,-320),walking:true,yaw:0,stride:0}
const ferry=bridge(scene)
market(scene,surface,()=>{})
neighbours(scene,surface,()=>{})
flock(scene,()=>bird,()=>.043)
waterside(scene,[])
const track=scene.getObjectByName('El Salto • huellas')
const dial=scene.getObjectByName('Mareómetro • aguja')
const low=dial.instanceMatrix.array.slice()
assert.ok(track.instanceMatrix.array[13]>0)
bird.walking=false
function seek(t){
  ferry(t)
  animate(scene,t)
  for(const mesh of scene.children.filter(m=>m.userData.moving)){
    assert.ok(mesh.instanceMatrix.array.every(Number.isFinite),mesh.name)
  }
}
seek(.74)
assert.ok(track.instanceMatrix.array[13]<0,'La ola borra la huella')
seek(120)
assert.equal(tide(120),.36)
assert.notDeepEqual(dial.instanceMatrix.array,low)
seek(240)
assert.deepEqual(dial.instanceMatrix.array,low)
assert.equal(minutes(1.5),420)
assert.equal(light(1.5).mist,1)
assert.equal(light(380).dusk,1)
const walkers=scene.children.filter(m=>m.name==='Barquilla • embarque')
for(const t of [0,19,23,37,61,65,72,92,158]){
  seek(t)
  let aboard=false,ashore=false
  for(const m of walkers){
    const a=m.instanceMatrix.array
    for(let i=12;i<a.length;i+=16){
      if(Math.abs(a[i])<73.9)aboard=true
      if(Math.abs(a[i])>74.1)ashore=true
      assert.ok(a[i+1]>3&&a[i+1]<5.6)
    }
  }
  assert.ok(aboard&&ashore)
}
const ui={}
globalThis.document={querySelector:id=>ui[id]??={replaceChildren(){}},createElement:()=>({})}
globalThis.localStorage={ptObjects:'[0]'}
const find=keepsakes(scene,surface)
let hits=0
for(const [x,z] of [[-91.77,102],[-83.24,-191.6],[-112.5,144],[-179,152],[-85,-109]]){
  for(const y of [32,4,4])find({x,y,z},()=>hits++)
}
assert.equal(hits,4)
const count=9+riverFinds.length
assert.equal(ui['#objects'].textContent,'Hallazgos · 5 de '+count)
for(const [x,z] of [[-201,1627],[1819,-2380],[-2513,-5569],[-8874.5,-2599]]){
  const y=surface(x,z)
  find({x,y:y-4,z},()=>assert.fail('bajo el puente'))
  find({x,y:y+.32,z},()=>hits++)
}
assert.equal(hits,8)
assert.equal(ui['#objects'].textContent,'Hallazgos · 9 de '+count)
assert.deepEqual(JSON.parse(localStorage.ptObjects),[0,1,2,3,4,5,6,7,8])
for(const [,,x,z] of riverFinds){
  const y=surface(x,z)
  find({x,y:y+4,z},()=>assert.fail('demasiado alto'))
  for(let i=0;i<2;i++)find({x,y:y+.32,z},()=>hits++)
}
assert.equal(hits,count-1)
assert.equal(ui['#objects'].textContent,'Hallazgos · '+count+' de '+count)
assert.deepEqual(JSON.parse(localStorage.ptObjects),Array.from({length:count},(_,i)=>i))
console.log('Marea, reloj, huellas, pasajeros, actividad de la plaza y hallazgos verificados.')
