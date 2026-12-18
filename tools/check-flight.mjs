import {perchAt} from '../dist/flock.js'
import {tide} from "../dist/weather.js"
// Exercise the shipped physics at fixed time steps, without a renderer.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {walkingSurface} from '../dist/walking.js'
import {createGull} from '../dist/gull.js'
import {PerspectiveCamera,Object3D} from '../dist/three.js'

const source=readFileSync(new URL('../dist/flight.js',import.meta.url),'utf8')
const section=(from,to)=>source.slice(source.indexOf(from),source.indexOf(to))
const events={},bodies=[],canvas={},controls={}
// A sloping pavement on a flat bank. The water starts at x=300.
const ground=x=>x>=300&&x<320?3:0
const paving=[300,3.08,100, 300,3.08,110, 310,3.18,100]
const surfaceAt=walkingSurface({geometry:{attributes:{position:{array:paving}}}},ground)
const camera=new PerspectiveCamera(),gull={model:new Object3D(),update(){}}
const {spawn,advance,frame,clear,setFreeFlight,view}=runInNewContext(
 section('const {sin,cos','const skyPhoto')+
 section('let mode=','const perches=')+
 section('function spawn','const requested=')+
 section('const flightKeys','function setMode')+
 section('function setFreeFlight',"$('#home').onclick")+
 section("addEventListener('keydown'","addEventListener('blur'")+
 section('function stickAxis',"$('#sound').onclick")+
 section('function floorAt','const map=')+`
 mode='fly'
 ;({spawn,clear,setFreeFlight,view,frame(start,end){
   flyFrame(start,end,Math.min(.125,(end-start)/1000))
   return {yaw,bank}
 },advance(seconds,input={},dt=.01){
   keys=input
   for(let i=0;i<Math.round(seconds/dt);i++){time+=dt;fly(dt)}
   return {...pos,yaw,bank,pitch,speed,turnHome,viewPitch,wing,freeFlight,pace,grounded,swimming,perch,walkBlend,stride,walkYaw}
 }})`,{
   pos:{set(x,y,z){Object.assign(this,{x,y,z})}},
   addEventListener:(name,fn)=>events[name]=fn,go:{},tips:{},journal:{},canvas,
   document:{body:{dataset:{},classList:{toggle(){}}}},
   $:key=>controls[key]??={setAttribute(){}},
   stick:{style:{},firstElementChild:{style:{}}},
   perches:[{x:312,y:6,z:108}],perchAt,bodies,tide,ground,surfaceAt,message(){},
   camera,gull,innerWidth:1080,innerHeight:680
 })

const cruise=[0,60,200,0]
spawn(cruise)
const resting=advance(1)
assert.ok(resting.freeFlight&&resting.speed===0&&resting.wing>.4,'vuelo libre al despegar')
const forward=advance(1,{KeyW:true})
assert.ok(forward.wing>resting.wing,'aleteo más amplio al avanzar')
const climb=advance(1,{Space:true})
assert.ok(climb.pitch>.4&&climb.wing>forward.wing,'subir con el pico levantado y aletear con fuerza')
assert.ok(advance(1,{ShiftLeft:true}).wing<resting.wing,'suavizar el aleteo al descender')
assert.ok(advance(1,{KeyA:true}).bank<-.3,'inclinarse al desplazarse de lado')
setFreeFlight(false)
for(const dt of [.008,.01,.016]){
 spawn(cruise)
 const strokes=Array.from({length:50},()=>advance(.1,{},dt).wing)
 assert.ok(Math.max(...strokes)>.4&&Math.min(...strokes)<.05,'alternar aleteos y planeo')
 assert.equal(advance(0).speed,50/3.6,'aletear sin acelerar durante el planeo')
 assert.ok(advance(1,{Space:true},dt).wing>.9,'aleteo sostenido al acelerar')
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
 section('function stickAxis','function movePad')+`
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
assert.equal(stick.style.left,'245px')
assert.equal(drag(100,600,2).dx,1,'ignorar otros punteros')
assert.ok(drag(242,530).dx===0,'centrar tras un deslizamiento largo')
assert.equal(drag(220,485).dx,-.5)
assert.equal(drag(220,485).dy,1)
console.log('Zona muerta del control táctil, centrado e independencia de los ejes verificados.')

// Start with both thumbs at rest. They must not become a pinch gesture.
function thumb(id,pointerId){
 const pad=Object.assign(controls['#'+id],{
  id,setPointerCapture(){},lastElementChild:{style:{}},
  getBoundingClientRect:()=>({left:0,top:0,width:100,height:100})
 })
 const event=(x,y)=>({currentTarget:pad,pointerId,clientX:50+x,clientY:50+y})
 pad.onpointerdown(event(0,0))
 return (x,y)=>pad.onpointermove(event(x,y))
}
setFreeFlight(true)
spawn(cruise)
const move=thumb('movePad',1),pan=thumb('lookPad',2)
move(3,-55)
pan(55,2)
const both=advance(.5)
assert.ok(both.z<196&&both.yaw>.9&&both.y===60)
events.pointercancel({pointerId:1})
const turning=advance(.2)
assert.equal(turning.z,both.z)
assert.ok(turning.yaw>both.yaw)
events.lostpointercapture({pointerId:2})
assert.equal(advance(.2).yaw,turning.yaw)
thumb('movePad',3)(0,-50)
thumb('lookPad',4)(-50,0)
clear()
assert.equal(advance(.2).speed,0)
assert.equal(advance(0).yaw,turning.yaw)
for(const pad of ['#lookPad','#movePad'])assert.equal(controls[pad].lastElementChild.style.transform,'')
setFreeFlight(false)
console.log('Movimiento y vista simultáneos, cancelación y reinicio verificados.')

for(const [button,direction] of [['#rise',1],['#sink',-1]]){
 setFreeFlight(true)
 clear()
 spawn(cruise)
 controls[button].onpointerdown({currentTarget:{setPointerCapture(){}},pointerId:8,timeStamp:20})
 events.pointerup({pointerId:8,timeStamp:80})
 frame(0,100)
 frame(100,200)
 assert.ok(Math.abs(advance(0).y-(60+direction*.6))<1e-6,'toque de altura entre fotogramas')
}
setFreeFlight(false)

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

const locationOf=({x,y,z})=>[x,y,z].map(n=>Math.round(n*1e6)/1e6)
spawn(cruise)
setFreeFlight(true)
const still=advance(2)
assert.equal(still.speed,0)
assert.deepEqual(locationOf(still),[0,60,200])
for(const [key,expected] of [
 ['KeyW',[0,60,190]],['KeyS',[0,60,210]],['KeyD',[10,60,200]],['KeyA',[-10,60,200]],
 ['Space',[0,70,200]],['ShiftLeft',[0,50,200]],['ShiftRight',[0,50,200]]
]){
 spawn(cruise)
 assert.deepEqual(locationOf(advance(1,{[key]:true})),expected,key)
 assert.deepEqual(locationOf(advance(1)),expected,'sin deriva al soltar '+key)
}
spawn(cruise)
const look=advance(1,{ArrowRight:true,ArrowDown:true})
assert.deepEqual(locationOf(look),[0,60,200])
assert.ok(look.yaw>1.5&&look.viewPitch<-1)
const diagonal=advance(1,{KeyW:true,KeyA:true,Space:true})
assert.ok(Math.abs(Math.hypot(diagonal.x,diagonal.y-60,diagonal.z-200)-10)<1e-6)
spawn([0,2,200,halfPi])
assert.deepEqual(locationOf(advance(1,{KeyW:true})),[10,2,200])
assert.ok(advance(1,{ShiftLeft:true}).y>0)
spawn([0,40,0,0])
assert.equal(advance(1,{Space:true}).y,41,'bajo el tablero')
spawn([601,60,100,halfPi])
const edge=advance(1,{KeyW:true})
assert.ok(edge.x<=602&&edge.yaw===halfPi&&edge.speed===0)
assert.ok(advance(.5,{KeyS:true}).x<600)
bodies.push([0,195,20,2,80,1,0])
spawn(cruise)
const wall=advance(1,{KeyW:true,KeyD:true})
assert.ok(wall.z>=197&&wall.x>7&&wall.y===60,'deslizarse junto a una fachada')
setFreeFlight(false)
assert.deepEqual(locationOf(advance(0)),locationOf(wall))
assert.equal(advance(0).speed,50/3.6)
console.log('Vuelo estacionario, desplazamiento libre y límites verificados.')

events.keydown({code:'KeyW',timeStamp:40,preventDefault(){}})
events.keydown({code:'KeyF'})
frame(0,100)
const stopped=advance(0)
assert.ok(stopped.freeFlight&&stopped.speed===0)
assert.deepEqual(locationOf(stopped),locationOf(wall),'frenar sin avanzar con las teclas anteriores')
events.keydown({code:'KeyF',repeat:true})
assert.ok(advance(0).freeFlight)
spawn(cruise)
const adjust=key=>events.keydown({key,preventDefault(){}})
adjust('+')
assert.equal(advance(0).pace,37)
for(let i=0;i<36;i++)adjust('-')
assert.equal(advance(0).pace,1)
assert.deepEqual(locationOf(advance(3.6,{KeyD:true})),[1,60,200])
adjust('-')
const held=advance(2,{KeyD:true,Space:true,ArrowLeft:true})
assert.equal(held.speed,0)
assert.deepEqual(locationOf(held),[1,60,200])
assert.ok(held.yaw<0)
for(let i=0;i<90;i++)adjust('=')
assert.equal(advance(0).pace,86)
assert.ok(advance(1,{KeyW:true}).wing>resting.wing,'mantener el aleteo a velocidad máxima')
for(let i=0;i<4;i++)canvas.onwheel({deltaY:8,deltaMode:0,preventDefault(){}})
assert.equal(advance(0).pace,85)
events.keydown({code:'KeyF'})
assert.ok(!advance(0).freeFlight)
assert.equal(advance(0).pace,50)
const slider=controls['#pace']
for(const valueAsNumber of [33,12,2,0])slider.oninput({currentTarget:{valueAsNumber}})
slider.onchange({currentTarget:{valueAsNumber:0}})
const before=advance(0)
const hover=advance(8,{Space:true,ArrowUp:true,ArrowRight:true})
assert.equal(hover.speed,0)
assert.deepEqual(locationOf(hover),locationOf(before))
assert.ok(hover.yaw>before.yaw&&hover.viewPitch>before.viewPitch)
controls['#resume'].onclick()
assert.equal(advance(0).pace,50,'recuperar la velocidad anterior al arrastre')
spawn(cruise)
slider.onchange({currentTarget:{valueAsNumber:1}})
const slow=advance(1,{ArrowUp:true})
assert.ok(slow.speed>0&&slow.speed<=1/3.6&&slow.z<200&&slow.z>199.7)
events.keydown({code:'Space',timeStamp:20,preventDefault(){}})
adjust('0')
events.keydown({key:'0',repeat:true})
frame(0,100)
assert.deepEqual(locationOf(advance(2)),locationOf(slow))
adjust('0')
assert.equal(advance(0).pace,1)
assert.ok(advance(2).z<slow.z)
setFreeFlight(true)
assert.equal(advance(0).pace,85)
console.log('Frenado, vuelo estacionario y ajuste de velocidad en ambos modos verificados.')

for(const free of [true,false]){
 setFreeFlight(free)
 spawn(cruise)
 if(!free)adjust('0')
 const start=advance(.1)
 view(0)
 const origin=camera.position.clone(),direction=camera.quaternion.clone()
 const focal=camera.projectionMatrix.elements[5]
 canvas.onwheel({deltaY:-2000,deltaMode:0,preventDefault(){}})
 frame(0,100)
 view(.1)
 assert.equal(camera.zoom,8)
 assert.equal(camera.projectionMatrix.elements[5],8*focal)
 assert.ok(origin.equals(camera.position)&&direction.equals(camera.quaternion))
 assert.ok(!gull.model.visible)
 assert.equal(advance(0).pace,start.pace)
 assert.deepEqual(locationOf(advance(2)),locationOf(start))
 events.keydown({code:'KeyX'})
 view(.2)
 assert.ok(camera.zoom<8&&camera.zoom>1)
 controls['#zoomReset'].onclick()
 view(.3)
 assert.equal(camera.zoom,1)
 assert.ok(gull.model.visible)
 events.keydown({code:'KeyZ'})
 if(free)events.keydown({code:'KeyD',timeStamp:100,preventDefault(){}})
 else adjust('0')
 frame(100,200)
 view(.4)
 assert.equal(camera.zoom,1,'restablecer el zoom al volver a moverse')
 clear()
}
console.log('Zoom sin desplazamiento ni cambios de velocidad verificado en ambos modos.')

setFreeFlight(true)
slider.onchange({currentTarget:{valueAsNumber:36}})
spawn([302,6,102,0])
const landed=advance(1,{ShiftLeft:true})
assert.ok(landed.grounded&&landed.walkBlend===1&&landed.wing===0)
assert.deepEqual(locationOf(landed),[302,3.42,102])
const walking=advance(1,{KeyD:true,ShiftLeft:true})
assert.deepEqual(locationOf(walking),[303.45,3.4345,102])
assert.ok(walking.stride>3&&Math.abs(walking.walkYaw-halfPi)<.01)
const standing=advance(1)
assert.equal(standing.stride,walking.stride)
assert.equal(standing.speed,0)
assert.equal(standing.grounded,true)
bodies.push([305,102,1,2,8,1,0])
const blocked=advance(1,{KeyD:true})
assert.ok(blocked.x<304&&blocked.speed===0&&blocked.grounded)
const quay=advance(4,{KeyA:true})
assert.ok(quay.x>=300&&quay.x<300.02&&quay.grounded&&quay.speed===0)
const takeoff=advance(.25,{Space:true})
assert.ok(!takeoff.grounded&&takeoff.y>5&&takeoff.walkBlend===0)
spawn([290,5,102,0])
assert.ok(advance(2,{ShiftRight:true}).swimming)
assert.ok(advance(.5,{KeyW:true}).z<102)
assert.ok(!advance(.5,{Space:true}).swimming)
spawn([312,7,108,0])
assert.equal(advance(1,{ShiftLeft:true}).perch.y,6)
assert.equal(advance(.2,{Space:true}).perch,null)
spawn([305,12,102,0])
assert.ok(!advance(2,{ShiftLeft:true}).grounded,'no aterrizar en el volumen de un obstáculo')
spawn([312,6,102,0])
assert.ok(advance(1,{ShiftLeft:true}).grounded)
setFreeFlight(false)
assert.ok(!advance(.5).grounded,'despegar al cambiar a planeo')

const bird=createGull(),feet=bird.model.getObjectsByProperty('name','Webbed foot')
assert.equal(feet.length,2)
bird.update(1,0,0,0,1,.25,1)
assert.ok(!bird.model.getObjectByName('Left wing').visible)
assert.ok(feet[0].position.y<feet[1].position.y)
bird.update(2,0,0,0,1,.75,1)
assert.ok(feet[1].position.y<feet[0].position.y)
bird.update(3,0,0,0,1,.75,0)
assert.equal(feet[0].position.y,feet[1].position.y)
bird.update(4)
assert.ok(bird.model.getObjectByName('Left wing').visible&&!feet[0].parent.visible)
console.log('Aterrizaje, pasos alternos, pendientes, bordes y despegue verificados.')
