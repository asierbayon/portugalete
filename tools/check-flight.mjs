// Exercise the shipped physics at fixed time steps, without a renderer.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const source=readFileSync(new URL('../dist/flight.js',import.meta.url),'utf8')
const section=(from,to)=>source.slice(source.indexOf(from),source.indexOf(to))
const events={}
const {spawn,advance,frame,clear}=runInNewContext(
 section('const {sin,cos','const skyPhoto')+
 section('let eye=','const pos=')+
 section('function spawn','const requested=')+
 section('const flightKeys','function setMode')+
 section("addEventListener('keydown'","addEventListener('blur'")+
 section('function floorAt','function view(')+`
 mode='fly'
 ;({spawn,clear,frame(start,end){
   flyFrame(start,end,Math.min(.125,(end-start)/1000))
   return {yaw,bank}
 },advance(seconds,input={},dt=.01){
   keys=input
   for(let i=0;i<Math.round(seconds/dt);i++)fly(dt)
   return {...pos,yaw,bank,pitch,speed,turnHome}
 }})`,{
   pos:{set(x,y,z){Object.assign(this,{x,y,z})}},
   addEventListener:(name,fn)=>events[name]=fn,go:{},journal:{},document:{},
   stick:{style:{},firstElementChild:{style:{}}},
   bodies:[],ground:()=>0,message(){},setCamera(){}
 })

const cruise=[0,60,200,0]
for(const dt of [.008,.01,.016]){
 spawn(cruise)
 const turn=advance(1,{ArrowRight:true},dt)
 assert.ok(turn.yaw>.73 && turn.yaw<.84)
 const glide=advance(.5,{},dt)
 assert.ok(glide.yaw>turn.yaw && glide.yaw-turn.yaw<.08,'giro excesivo')
 assert.ok(Math.abs(glide.bank)<.01,'nivelación de las alas')
 spawn(cruise)
 advance(1,{KeyA:true},dt)
 assert.ok(advance(.1,{KeyD:true},dt).bank>0,'inversión del alabeo')
 for(const key of ['KeyW','ArrowDown']){
   spawn(cruise)
   const vertical=advance(1,{[key]:true},dt)
   assert.ok(key==='KeyW'?vertical.y>66:vertical.y<51)
   const level=advance(.5,{},dt)
   assert.ok(Math.abs(level.y-vertical.y)<1.25,'desplazamiento vertical excesivo')
   assert.ok(Math.abs(level.pitch)<.01,'nivelación del cabeceo')
 }
}
console.log('Alabeo, cambio de dirección y cabeceo verificados.')

const halfPi=Math.PI/2
for(const [x,z,heading] of [[603,100,halfPi],[-1139,100,-halfPi],[-268,-924,0],
                            [-268,1124,Math.PI],[554,-866,halfPi/2]]){
 for(const input of [{},{Space:true}]){
   spawn([x,60,z,heading])
   assert.ok(advance(.1,input).turnHome,'inicio del regreso')
   assert.equal(advance(3.9,input).turnHome,0,'devolución del control al girar hacia el interior')
   const home=advance(2,input)
   assert.ok(((home.x+268)/870)**12+((home.z-100)/1023)**12<1,'regreso al interior del mapa')
 }
 spawn([x,60,z,heading+Math.PI])
 const inward=advance(.2,{KeyA:true})
 assert.ok(!inward.turnHome && inward.bank<-.6,'vuelo hacia el interior sin intervención automática')
}
for(const key of ['KeyA','KeyD']){
 spawn([603,60,100,halfPi])
 assert.equal(advance(.1,{[key]:true}).turnHome,key==='KeyA'?-1:1)
}
console.log('Regreso desde el borde del mapa y control del giro verificados.')

const stick={style:{},firstElementChild:{style:{}}}
const drag=runInNewContext(section('const {sin,cos','const skyPhoto')+
 section('function stickAxis','canvas.onpointerdown=')+`
 let dx,dy
 const finger={id:1,x:70,y:530}
 ;(clientX,clientY,pointerId=1)=>{
   moveStick({clientX,clientY,pointerId})
   return {dx,dy}
 }`,{stick})
assert.equal(drag(74,527).dx,0)
const swipe=drag(290,526)
assert.equal(swipe.dx,1)
assert.ok(swipe.dy===0)
assert.equal(stick.style.left,'225px')
assert.equal(drag(100,600,2).dx,1,'ignorar otros punteros')
assert.ok(drag(222,530).dx===0,'centrar tras un deslizamiento largo')
assert.equal(drag(190,465).dx,-.5)
assert.equal(drag(190,465).dy,1)
console.log('Zona muerta del control táctil, centrado e independencia de los ejes verificados.')

function tap(frames){
 clear()
 spawn(cruise)
 const key={code:'ArrowRight',preventDefault(){}}
 events.keydown({...key,timeStamp:20})
 if(frames)frame(0,50)
 events.keyup({...key,timeStamp:80})
 frame(frames?50:0,100)
 return frame(100,200)
}
const single=tap(false),split=tap(true)
assert.ok(single.yaw>.02 && single.yaw<.05,'pulsación breve registrada')
assert.ok(Math.abs(split.yaw-single.yaw)<.002,'respuesta uniforme entre fotogramas')
events.keydown({code:'KeyA',timeStamp:210,preventDefault(){}})
clear()
spawn(cruise)
assert.equal(frame(200,300).bank,0,'descartar las pulsaciones pendientes al pausar')
console.log('Pulsaciones breves entre fotogramas y reinicio de los controles verificados.')
