import {muskizWater} from '../dist/muskiz-plan.js'
import {perchAt} from '../dist/flock.js'
import {tide} from "../dist/weather.js"
// Exercise the shipped physics at fixed time steps, without a renderer.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {walkingSurface} from '../dist/walking.js'
import {createGull} from '../dist/gull.js'
import {PerspectiveCamera,Object3D,Vector3} from '../dist/three.js'

const source=readFileSync(new URL('../dist/flight.js',import.meta.url),'utf8')
const section=(from,to)=>source.slice(source.indexOf(from),source.indexOf(to))
const events={},bodies=[],canvas={setPointerCapture(){}},controls={}
// A sloping pavement on a flat bank. The water starts at x=300.
const ground=x=>x>=300&&x<320?3:0
const paving=[300,3.08,100, 300,3.08,110, 310,3.18,100]
const surfaceAt=walkingSurface({geometry:{attributes:{position:{array:paving}}}},ground)
const camera=new PerspectiveCamera(),gull={model:new Object3D(),update(){}}
const {spawn,advance,frame,clear,view}=runInNewContext(
 section('const {sin,cos','const skyPhoto')+
 section('let mode=','const perches=')+
 section('function spawn','const requested=')+
 section('const flightKeys','function setMode')+
 section('function stationary',"$('#home').onclick")+
 section("addEventListener('keydown'","addEventListener('blur'")+
 section('function stickAxis',"$('#sound').onclick")+
 section('function floorAt','const map=')+`
 mode='fly'
 ;({spawn,clear,view,frame(start,end){
   flyFrame(start,end,Math.min(.125,(end-start)/1000))
   return {yaw,bank}
 },advance(seconds,input={},dt=.01){
   keys=input
   for(let i=0;i<Math.round(seconds/dt);i++){time+=dt;fly(dt)}
   return {...pos,yaw,bank,pitch,speed,viewPitch,wing,pace,grounded,swimming,perch,walkBlend,stride,walkYaw}
 }})`,{
   pos:{set(x,y,z){Object.assign(this,{x,y,z})}},
   addEventListener:(name,fn)=>events[name]=fn,go:{},tips:{},journal:{},canvas,
   document:{body:{dataset:{},classList:{toggle(){}}}},
   $:key=>controls[key]??={setAttribute(name,value){this[name]=value},blur(){}},
   stick:{style:{},firstElementChild:{style:{}}},
   perches:[{x:312,y:6,z:108}],perchAt,bodies,muskizWater,tide,ground,surfaceAt,message(){},
   camera,gull,innerWidth:1080,innerHeight:680
 })

const cruise=[0,60,200,0]
spawn(cruise)
const resting=advance(1)
assert.ok(resting.speed===0&&resting.wing>.4,'vuelo libre al despegar')
const forward=advance(1,{KeyW:true})
assert.ok(forward.wing>resting.wing,'aleteo más amplio al avanzar')
const climb=advance(1,{Space:true})
assert.ok(climb.pitch>.4&&climb.wing>forward.wing,'subir con el pico levantado y aletear con fuerza')
assert.ok(advance(1,{ShiftLeft:true}).wing<resting.wing,'suavizar el aleteo al descender')
assert.ok(advance(1,{KeyA:true}).bank<-.3,'inclinarse al desplazarse de lado')
const halfPi=Math.PI/2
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

// The pad centre keeps the current heading until release.
const pad=Object.assign(controls['#movePad'],{
 setPointerCapture(){},lastElementChild:{style:{}},
 getBoundingClientRect:()=>({left:0,top:0,width:100,height:100})
})
const pointer=(x=0,y=0)=>({currentTarget:pad,pointerId:1,clientX:50+x,clientY:50+y})
function assertStill(before){
 const after=advance(2)
 assert.equal(after.speed,0)
 for(const k of ['x','y','z','yaw'])assert.equal(after[k],before[k],'sin deriva en '+k)
}
for(const dt of [.008,.01,.016]){
 spawn(cruise)
 pad.onpointerdown(pointer())
 pad.onpointermove(pointer(4,3))
 const straight=advance(.5,{},dt)
 assert.ok(straight.z<196&&straight.y===60&&straight.yaw===0)
 assert.ok(Math.abs(straight.speed-10)<1e-6&&straight.wing<.01)
 pad.onpointermove(pointer(50,0))
 const right=advance(.5,{},dt)
 assert.ok(right.x>0&&right.z<200&&right.yaw>.65&&right.bank>.7&&right.y===60)
 pad.onpointermove(pointer())
 const level=advance(.5,{},dt)
 assert.ok(level.yaw===right.yaw&&level.x>right.x&&level.wing<.01)
 pad.onpointermove(pointer(-50,0))
 const left=advance(.5,{},dt)
 assert.ok(left.yaw<right.yaw&&left.bank<-.7)
 pad.onpointermove(pointer(0,-45))
 const up=advance(.5,{},dt)
 assert.ok(up.y>63&&up.pitch>0)
 events.pointercancel({pointerId:1})
 assertStill(up)
 pad.onpointerdown(pointer(0,45))
 const down=advance(.5,{},dt)
 assert.ok(down.y<up.y-3&&down.pitch<0)
 events.lostpointercapture({pointerId:1})
 assertStill(down)
 assert.equal(pad.lastElementChild.style.transform,'')
}
spawn(cruise)
const touch=(clientX,pointerId=1)=>({pointerType:'touch',pointerId,clientX,clientY:200})
canvas.onpointerdown(touch(120))
assertStill(advance(0))
canvas.onpointerdown(touch(220,2))
canvas.onpointermove(touch(320,2))
assertStill(advance(0))
events.pointerup(touch(320,2))
events.pointerup(touch(120))
view(0)
assert.equal(camera.zoom,2)
spawn(cruise)
canvas.onpointerdown(touch(120))
canvas.onpointermove(touch(165))
const turn=advance(.5)
assert.ok(turn.yaw>0&&turn.wing<.01&&turn.speed>9.9)
events.pointerup(touch(165))
assertStill(turn)
pad.onpointerdown(pointer())
advance(.1)
clear()
assertStill(advance(0))
spawn([290,5,102,0])
pad.onpointerdown(pointer(0,45))
assert.ok(advance(1).swimming)
pad.onpointermove(pointer(0,-45))
assert.ok(!advance(.5).grounded)
events.pointerup({pointerId:1})
assertStill(advance(0))
console.log('Planeo, giros, altura, despegue y parada sin deriva verificados.')

const toggle=controls['#speedToggle']
spawn(cruise)
toggle.onclick()
assert.equal(toggle['aria-pressed'],'true')
assertStill(advance(0))
pad.onpointerdown(pointer())
const fastGlide=advance(.5)
assert.ok(Math.abs(fastGlide.z-190)<1e-6&&fastGlide.wing<.01)
pad.onpointermove(pointer(15,-35))
assert.ok(Math.abs(advance(.5).speed-20)<1e-6)
toggle.onpointerup({pointerType:'touch',isPrimary:false})
events.pointerup({pointerId:2})
assert.equal(toggle['aria-pressed'],'false')
const normalGlide=advance(.5)
assert.ok(Math.abs(normalGlide.speed-10)<1e-6&&normalGlide.yaw>fastGlide.yaw)
events.pointerup({pointerId:1})
assertStill(normalGlide)
console.log('Cambio de velocidad en reposo y con un segundo dedo durante el planeo verificado.')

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
assert.ok(Math.abs(single.yaw-.06*1.85)<1e-6,'pulsación breve registrada')
assert.ok(Math.abs(split.yaw-single.yaw)<.002,'respuesta uniforme entre fotogramas')
events.keydown({code:'KeyA',timeStamp:210,preventDefault(){}})
clear()
spawn(cruise)
assert.equal(frame(200,300).bank,0,'descartar las pulsaciones pendientes al pausar')
console.log('Pulsaciones breves entre fotogramas y reinicio de los controles verificados.')

const locationOf=({x,y,z})=>[x,y,z].map(n=>Math.round(n*1e6)/1e6)
spawn(cruise)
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
// Stay above the ridge while crossing the summit in both directions.
spawn([-2334,460,-3137,0])
assert.deepEqual(locationOf(advance(1,{KeyW:true})),[-2334,460,-3147])
assert.deepEqual(locationOf(advance(2,{KeyS:true})),[-2334,460,-3127])
assert.equal(advance(1,{Space:true}).y.toFixed(1),'470.0')
for(const [x,z] of [[601,100],[1340,2310],[2140,-2540],[-2500,-5600],[-5527,-6965],[-8899,-2627],[1174,3100],[2157,10046],[1960,10534]]){
 spawn([x,60,z,halfPi])
 assert.equal(advance(1,{KeyW:true}).x.toFixed(2),(x+10).toFixed(2))
}
spawn([3449,60,-2450,halfPi])
const edge=advance(1,{KeyW:true})
assert.ok(edge.x<=3450&&edge.yaw===halfPi&&edge.speed===0)
assert.ok(advance(.5,{KeyS:true}).x<3448)
bodies.push([0,195,20,2,80,1,0])
spawn(cruise)
const wall=advance(1,{KeyW:true,KeyD:true})
assert.ok(wall.z>=197&&wall.x>7&&wall.y===60,'deslizarse junto a una fachada')
console.log('Vuelo estacionario, desplazamiento libre y límites verificados.')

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
const slider=controls['#pace']
for(const valueAsNumber of [33,12,2,0])slider.oninput({currentTarget:{valueAsNumber}})
slider.onchange({currentTarget:{valueAsNumber:0}})
const before=advance(0)
const hover=advance(8,{Space:true,ArrowUp:true,ArrowRight:true})
assert.equal(hover.speed,0)
assert.deepEqual(locationOf(hover),locationOf(before))
assert.ok(hover.yaw>before.yaw&&hover.viewPitch>before.viewPitch)
controls['#resume'].onclick()
assert.equal(advance(0).pace,85,'recuperar la velocidad anterior al arrastre')
spawn(cruise)
slider.onchange({currentTarget:{valueAsNumber:1}})
const slow=advance(1,{KeyW:true})
assert.ok(slow.speed>0&&slow.speed<1/3.6+1e-9&&slow.z<200&&slow.z>199.7)
events.keydown({code:'Space',timeStamp:20,preventDefault(){}})
adjust('0')
events.keydown({key:'0',repeat:true})
frame(0,100)
assert.deepEqual(locationOf(advance(2)),locationOf(slow))
adjust('0')
assert.equal(advance(0).pace,1)
assert.deepEqual(locationOf(advance(2)),locationOf(slow),'recuperar velocidad sin avanzar')
console.log('Frenado, vuelo estacionario y ajuste de velocidad con y sin bloqueo de movimiento verificados.')

for(const locked of [false,true]){
 spawn(cruise)
 if(locked)adjust('0')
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
 if(locked)adjust('0')
 events.keydown({code:'KeyD',timeStamp:100,preventDefault(){}})
 frame(100,200)
 view(.4)
 assert.equal(camera.zoom,1,'restablecer el zoom al volver a moverse')
 clear()
}
console.log('Zoom sin desplazamiento ni cambios de velocidad verificado con y sin bloqueo de movimiento.')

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
assert.ok(advance(.5).grounded,'seguir posada sin intervención')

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

// El anillo superior del cuello debe quedar dentro del cráneo incluso al
// acicalarse, picotear o interrumpir el paso a mitad de la animación.
const neck=bird.model.getObjectByName('Breast and neck')
const head=bird.model.getObjectByName('Head and bill')
const point=new Vector3()
function checkNeck(t,fold,stride,speed,swimming=false){
 bird.update(t,0,.45,-.3,fold,stride,speed,swimming)
 bird.model.updateMatrixWorld()
 const {position,uv}=neck.geometry.attributes
 for(let i=0;uv.getX(i)===0;i++){
  point.fromBufferAttribute(position,i).applyMatrix4(neck.matrixWorld)
  head.worldToLocal(point)
  assert.ok(point.length()<.06,`Cuello separado en t=${t}, paso=${stride}`)
 }
}
for(let i=0;i<=120;i++){
 checkNeck(i/8,1,0,0)
 checkNeck(i/8,1,i/120,1.45)
 checkNeck(i/8,1,i/120,.36,true)
}
for(let i=0;i<=12;i++)checkNeck(8,i/12,.25,0)
console.log('Unión del cuello y la cabeza verificada en vuelo, al andar y en reposo.')

// Sumar el avance del cuerpo para comprobar los apoyos en el suelo.
for(const [index,foot] of feet.entries()){
 let previous
 for(let i=0;i<=100;i++){
  const stride=i/100
  bird.update(16+stride*.29,0,0,0,1,stride,1.45)
  const z=foot.position.z-.42*stride
  if(i)assert.ok(Math.abs(z-previous)<.014,'salto del pie al cerrar el paso')
  if((stride+index*.5)%1<.5){
   assert.equal(foot.position.y,-.32)
   if(i&&i%50)assert.ok(Math.abs(z-previous)<1e-6,'deslizamiento durante el apoyo')
  }
  previous=z
 }
}
console.log('Apoyos sin saltos ni deslizamiento al caminar verificados.')

// A river 32 m above the sea must use its own free surface at both tides.
spawn([-8880,34,-2627,0])
const riverSwim=advance(3,{ShiftLeft:true})
assert.ok(riverSwim.swimming&&riverSwim.grounded&&Math.abs(riverSwim.y-32.4)<.02)
assert.ok(advance(1,{Space:true}).y>33)
