// Exercise the shipped physics at fixed time steps, without a renderer.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const source=readFileSync(new URL('../dist/flight.js',import.meta.url),'utf8')
const section=(from,to)=>source.slice(source.indexOf(from),source.indexOf(to))
const {spawn,advance}=runInNewContext(
 section('const {sin,cos','const skyPhoto')+
 section('let eye=','const pos=')+
 section('function spawn','const requested=')+
 section('function floorAt','function view(')+`
 ;({spawn,advance(seconds,input={},dt=.01){
   keys=input
   for(let i=0;i<Math.round(seconds/dt);i++)fly(dt)
   return {...pos,yaw,bank,pitch,speed,turnHome}
 }})`,{
   pos:{set(x,y,z){Object.assign(this,{x,y,z})}},
   bodies:[],ground:()=>0,message(){},setCamera(){}
 })

const cruise=[0,60,200,0]
for(const dt of [.008,.01,.016]){
 spawn(cruise)
 const turn=advance(1,{ArrowRight:true},dt)
 assert.ok(turn.yaw>.73 && turn.yaw<.84)
 const glide=advance(.5,{},dt)
 assert.ok(glide.yaw>turn.yaw && glide.yaw-turn.yaw<.08,'turn overshoot')
 assert.ok(Math.abs(glide.bank)<.01,'level wings')
 spawn(cruise)
 advance(1,{KeyA:true},dt)
 assert.ok(advance(.1,{KeyD:true},dt).bank>0,'reverse bank')
 for(const key of ['KeyW','ArrowDown']){
   spawn(cruise)
   const vertical=advance(1,{[key]:true},dt)
   assert.ok(key==='KeyW'?vertical.y>66:vertical.y<51)
   const level=advance(.5,{},dt)
   assert.ok(Math.abs(level.y-vertical.y)<1.25,'vertical overshoot')
   assert.ok(Math.abs(level.pitch)<.01,'level pitch')
 }
}
console.log('Bank, reversal and pitch response passed.')
