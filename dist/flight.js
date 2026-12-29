import {luceroTrail} from './zierbena-plan.js'
import {muskizWater} from './muskiz-plan.js'
import {coastRoad} from './zierbena.js'
import {points} from './guide.js'
import {coastalChart} from './chart.js'
import {tramway} from './tramway.js'
import {sardineras} from './sardineras.js'
import {launches} from './lanchas.js'
import {pedestrians} from './pedestrians.js'
import {murrieta,mayor,virgen,climb} from './santurce-streets.js'
import {mole} from './santurce-quay.js'
import {ridgeTrails} from './serantes-plan.js'
import {album,keepsakes,photoFor} from './album.js'
import {townAt,portPoint} from './santurce-plan.js'
import {neighbours} from './neighbours.js'
import {lamps} from './lamps.js'
import {soundscape} from './sound.js'
import {flock,perchAt} from './flock.js'
import {tide} from './weather.js'
import {market} from './market.js'
import * as T from './three.js'
import {animate} from './motion.js'
import {createGull} from './gull.js'
import {walkingSurface} from './walking.js'
import {bridge} from './bridge.js'
import {town} from './town.js'
import {harbour} from './harbour.js'
import {landmarks} from './landmarks.js'
import {terrain,ground,bank as riverBank} from './terrain.js'
import {trackX,buffers,horizon} from './railway.js'
import {pier} from './pier.js'
import {fishing} from './fishing.js'
import {trackMotion} from './resolution.js'
import {sky} from './sky.js'
const $=s=>document.querySelector(s), canvas=$('#world'), go=$('#go'), journal=$('#journal')
const {sin,cos,min,max,abs,atan2,hypot,exp}=Math, clamp=(n,a,b)=>min(b,max(a,n))
const skyPhoto=new Image()
skyPhoto.src=new URL('./evening.jpg',import.meta.url)
// A 36 cm near plane gives three times the previous depth precision over the quays.
const scene=new T.Scene(), camera=new T.PerspectiveCamera(56,1,.36,24000)
const gull=createGull(), bodies=[]
function obstacle(x,z,w,d,y,a=0,underside=0){
 const body=[x,z,w/2+1.1,d/2+1.1,y,cos(a),sin(a),underside]
 bodies.push(body)
 return (x,z,y,a)=>{
  body[0]=x;body[1]=z;body[4]=y;body[5]=cos(a);body[6]=sin(a)
 }
}
terrain(scene,obstacle)
const chimneys=town(scene,ground,obstacle)
const {oreLoader,showPasture,showTrainera,showDistricts}=landmarks(scene,ground,obstacle,chimneys)
const surfaceAt=scene.children.filter(m=>m.name==='Town paving'||m.userData.walkway)
 .reduce((height,mesh)=>walkingSurface(mesh,height),ground)
const {trams}=tramway(scene,obstacle,surfaceAt)
market(scene,surfaceAt,obstacle)
neighbours(scene,surfaceAt,obstacle)
const showPedestrians=pedestrians(scene,surfaceAt)
const findObject=keepsakes(scene,surfaceAt)
const ships=harbour(scene,ground,obstacle,chimneys,surfaceAt), ferry=bridge(scene)
fishing(scene,ground,obstacle);pier(scene,ground,obstacle)
launches(scene,obstacle)
sardineras(scene,surfaceAt,obstacle)
lamps(scene,camera)
scene.add(gull.model)
for(const s of [-1,1]){
 obstacle(s*80,0,13,21,3.1)
 for(const j of [-1,1])obstacle(s*80,4*j,4.7,5.5,64)
}
obstacle(84,0,8,8,35)
const preview=[-64,2.4,-177,Math.PI-.255]
let found=new Set()
try{found=new Set(JSON.parse(localStorage.pt1900||'[]').filter(i=>points[i]))}catch{}
function photoButton(id){
 const photo=photoFor(id)
 return photo?'<button class="compare" data-photo="'+id+'" aria-haspopup="dialog">Comparar con la foto · '+photo+'</button>':''
}
const localities=points.map(([,x,z])=>townAt(x,z))
// Keep the familiar order at the mouth, then follow the upstream guide.
const towns=[...new Set(['Portugalete','Santurce','Sestao','Getxo','Zierbena','Muskiz',
 'Barakaldo','Bilbao','Erandio','Leioa',...localities])].filter(name=>localities.includes(name))
let district=''
const search=$('#guideSearch')
// Accept historical spellings, modern names and unaccented keyboard input.
const placeNames={Sestao:'Stau',Barakaldo:'Baracaldo',Getxo:'Guecho',Zierbena:'Ciérvana',Muskiz:'Musques',
 Santurce:'Santurtzi',Leioa:'Lejona',Bilbao:'Bilbo',Deusto:'Deustu',Begoña:'Begoña'}
const fold=value=>value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim()
const subjects=points.map(([name,,,,text,,,,id],i)=>
 fold([name,localities[i],placeNames[localities[i]],id,text].join(' ')))
function entries(){
 $('#count').textContent=found.size+'/'+points.length
 $('#towns').innerHTML=towns.map(name=>{
  let seen=0,total=0
  localities.forEach((place,i)=>{
   if(place===name){total++;if(found.has(i))seen++}
  })
  return '<button data-town="'+name+'" aria-pressed="'+(district===name)+'">'+name+'<small>'+seen+' / '+total+'</small></button>'
 }).join('')
 const progress=$('#progress')
 const query=fold(search.value||'').split(' ').filter(Boolean)
 let matches=0
 if(district)progress.innerHTML='Lugares de '+district+' · <button>Ver todos</button>'
 else progress.textContent=found.size===points.length?'Ya has visitado todos los lugares. Elige uno para volver a volar desde allí.':'Has visitado '+found.size+' de '+points.length+' lugares. Vuela cerca de cada uno para marcarlo en la guía o elige dónde empezar el vuelo.'
 // Always keep the original index, even when showing one locality.
 $('#entries').innerHTML=points.map(([name,x,z,r,text,,label,url],i)=>{
  if(district&&localities[i]!==district)return ''
  if(query.some(term=>!subjects[i].includes(term)))return ''
  matches++
  return '<section class="entry '+(found.has(i)?'seen':'')+'"><div><svg aria-label="'+(found.has(i)?'Visitado':'Sin visitar')+'"><use href="#pin"/></svg><h3>'+name+'</h3><button data-id="'+i+'" class="visit">Volar desde aquí</button></div><p>'+text+'</p><a target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+' <span aria-hidden="true">↗</span></a>'+photoButton(i)+'</section>'
 }).join('')
 if(query.length){
  const count=matches===0?'Sin resultados':matches===1?'1 lugar':matches+' lugares'
  progress.innerHTML=count+(district?' en '+district:'')+' · <button>Ver todos</button>'
 }
}
search.oninput=entries
function filterTown(name){
 district=name===district?'':name
 entries()
 $('#towns').querySelector('[data-town="'+name+'"]')?.focus({preventScroll:true})
}
$('#towns').onclick=e=>{
 const button=e.target.closest('button')
 if(button)filterTown(button.dataset.town)
}
$('#progress').onclick=e=>{
 if(!e.target.closest('button'))return
 search.value=''
 filterTown(district)
}
entries()
let mode='start', keys={}, finger=null, dx=0,dy=0
let zoom=1,pinch=null
const normalPace=36,fastPace=72
let fast=false,look=null,pace=normalPace,lastPace=pace,lastMode,wheelDelta=0
let time=0, last=0, yaw=0, bank=0,pitch=0, speed=0, wing=0, ferryX=0, viewPitch=0, sound=null,toastTimer
let swimming=false,perch=null
const standingHeight=.32
let grounded=false,walkBlend=0,walkYaw=0,stride=0
const perches=scene.userData.perches
const pos=new T.Vector3(), stick=$('#stick')
flock(scene,()=>({pos,walking:grounded&&!swimming&&!perch,stride,yaw:walkYaw,swimming}),surfaceAt)
function spawn([x,y,z,a,tilt]){
 swimming=false;perch=null
 grounded=false;walkBlend=stride=0;walkYaw=a
 setZoom(1)
 pos.set(x,y,z);yaw=a;pitch=bank=wing=0;speed=0;viewPitch=tilt??(y<9?.015:-.165)
}
// Start at the requested landmark while preserving the normal restart point.
const requested=fold(new URLSearchParams(location.search).get('view')||'').replaceAll(' ','-')
const aliases={santurtzi:'santurce',ciervana:'zierbena',stau:'sestao',baracaldo:'barakaldo',
 bilbo:'bilbao',guecho:'getxo',musques:'muskiz',lejona:'leioa',deustu:'deusto'}
const destination=requested&&points.find(p=>p[8]===(aliases[requested]||requested))
if(requested==='mercado'){
 spawn([-111,5.1,118,-1.57])
 $('#placeName').textContent='Mercado de las aldeanas'
}else if(requested==='coscojales'){
 spawn([-172,15.7,149.6,-2.073,.095])
 $('#placeName').textContent='Calle de Coscojales'
}else if(requested==='andenes'){
 spawn([-94,6.7,159,2.72,-.135])
 $('#placeName').textContent='Andenes de Portugalete'
}else if(requested==='caballos'){
 spawn([-2181.65,361.4,-2896,2.49,-.35])
 $('#placeName').textContent='Caballos en Nueve Cruces'
}else if(requested==='vacas'){
 spawn([-1642.3,220.6,-2265.5,.94,-.41])
 $('#placeName').textContent='Vacas en El Llano'
}else if(requested==='ovejas'){
 spawn([-2195.6,360.7,-2879.4,2.39,-.405])
 $('#placeName').textContent='Ovejas junto al fuerte del Serantes'
}else if(requested==='pretil'){
 spawn([-81.12,4.16,73.75,.33,-.19])
 $('#placeName').textContent='Pretil del Muelle Nuevo'
}else if(requested==='barandilla'){
 spawn([-80,4.22,-196.15,0,-.12])
 $('#placeName').textContent='Entrada del Muelle de Hierro'
}else if(requested==='cargaderos'){
 // A second angle on La Benedicta, sharing its existing guide entry.
 spawn([10,15,795,-1.02])
 $('#placeName').textContent='Cargaderos de La Benedicta'
}else{
 spawn(destination?destination[5]:preview)
 if(destination)$('#placeName').textContent=destination[0]
}
function restart(){
 oreLoader.reset()
 $('#placeName').textContent=''
 spawn(preview)
 setMode('start')
}
function message(str){
 $('#toast').textContent=str;$('#toast').classList.add('show');clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3100)
}
const flightKeys=new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS','Space','Enter'])
function flightKey(code){
 return flightKeys.has(code)||code==='ShiftLeft'||code==='ShiftRight'
}
const keyChanges=[]
function resetPad(point){
 if(point?.pad)point.pad.lastElementChild.style.transform=''
}
function clear(){
 resetPad(finger)
 pinch=null
 keyChanges.length=0;keys={};dx=dy=wheelDelta=0;finger=look=null;stick.style.display='none';stick.firstElementChild.style.transform=''
}
const title=$('header h1')
function placeTitle(){
 const name=townAt(pos.x,pos.z)
 if(title.textContent!==name)title.textContent=name
}
function setMode(m){
 placeTitle()
 mode=m;document.body.dataset.mode=m;clear();document.activeElement?.blur()
 $('#go span').textContent=m==='pause'?'Reanudar el vuelo':'Alzar el vuelo'
 $('#toast').classList.remove('show');if(sound)sound.level(m==='fly'?speed:null)
 last=performance.now()
}
go.onclick=()=>{go.blur();setMode('fly')}
function stationary(){
 return speed===0
}
function setZoom(value){
 // Opposite wheel steps can leave a tiny rounding error above 1×.
 const next=value<1.000001?1:min(8,value)
 if(next===zoom)return
 zoom=next
 document.body.classList.toggle('zoomed',zoom!==1)
 $('#zoomReset').textContent=Number(zoom.toFixed(1)).toLocaleString('es')+'×'
}
function stepZoom(direction){
 if(stationary())setZoom(zoom*Math.SQRT2**direction)
}
$('#zoomIn').onclick=()=>stepZoom(1)
$('#zoomOut').onclick=()=>stepZoom(-1)
$('#zoomReset').onclick=()=>setZoom(1)
function resumePace(){
 setPace(lastPace)
}
function setPace(value,remember=true){
 const next=clamp(value,0,86)
 if((next===0)!==(pace===0)){
  clear()
  speed=bank=pitch=0
  document.body.classList.toggle('hovering',next===0)
 }
 pace=next
 if(remember&&pace)lastPace=pace
 $('#pace').value=pace
 $('#pace').setAttribute('aria-valuetext',pace+' km/h')
 $('#target').textContent=pace
}
$('#resume').onclick=resumePace
$('#slower').onclick=e=>{e.currentTarget.blur();setPace(pace-1)}
$('#faster').onclick=e=>{e.currentTarget.blur();setPace(pace+1)}
// Preview a drag continuously, but restore its starting speed if it ends at zero.
$('#pace').oninput=e=>setPace(e.currentTarget.valueAsNumber,false)
$('#pace').onchange=e=>setPace(e.currentTarget.valueAsNumber)
$('#pace').onpointerup=e=>e.currentTarget.blur()
const speedToggle=$('#speedToggle')
function toggleSpeed(){
 fast=!fast
 speedToggle.setAttribute('aria-pressed',String(fast))
 speedToggle.blur()
}
speedToggle.onclick=toggleSpeed
// A second thumb gets pointer events but no click while the first steers.
speedToggle.onpointerup=e=>{
 if(e.pointerType==='touch'&&!e.isPrimary)toggleSpeed()
}
$('#home').onclick=restart
const loadButton=$('#loadOre')
function loadOre(){
 if(mode!=='fly'||journal.open||!oreLoader.nearby(pos))return
 loadButton.blur()
 oreLoader.load(time)
}
loadButton.onclick=loadOre
function showLoader(){
 const nearby=oreLoader.nearby(pos)
 if(!nearby){
  loadButton.hidden=true
  loadButton.disabled=false
  return
 }
 loadButton.hidden=false
 const progress=oreLoader.progress(time)
 const busy=progress!==null&&progress<1
 if(loadButton.disabled&&progress===1){
  message('Bodega del vapor llena')
  sound?.chime()
 }
 loadButton.disabled=busy
 const label=progress===null?'Cargar mineral':progress===0?'En la rampa…':
  progress===1?'Repetir carga':'Cargando… '+Math.floor(progress*100)+' %'
 if(loadButton.lastElementChild.textContent!==label)loadButton.lastElementChild.textContent=label
}
const tips=$('#tips')
$('#help').onclick=()=>tips.showModal()
tips.onclick=e=>{if(e.target===tips)tips.close()}
$('#pauseBtn').onclick=()=>setMode('pause')
$('#guide').onclick=()=>{
 clear()
 const current=mode==='start'&&$('#placeName').textContent&&destination
 const id=current?points.indexOf(current):points.findIndex(([,x,z,r],i)=>photoFor(i)&&hypot(pos.x-x,pos.z-z)<r)
 $('#nearPhoto').innerHTML=photoButton(id)
 journal.showModal();sound?.level(null)
}
$('#close').onclick=()=>journal.close()
journal.onclose=()=>{document.activeElement?.blur();last=performance.now();clear()}
journal.addEventListener('click',e=>{
 if(e.clientX<journal.getBoundingClientRect().left)journal.close()
 const photo=e.target.closest('.compare')
 if(photo){openPhoto(+photo.dataset.photo);return}
 const b=e.target.closest('.visit');if(!b)return
 journal.close();spawn(points[+b.dataset.id][5]);setMode('fly')
})
addEventListener('keydown',e=>{
 if(tips.open||journal.open||e.ctrlKey||e.metaKey||e.altKey)return
 if(mode==='fly'&&(e.code==='KeyZ'||e.code==='KeyX')){
  stepZoom(e.code==='KeyZ'?1:-1)
  return
 }
 if(e.code==='KeyE'&&!e.repeat){loadOre();return}
 if(mode==='fly'&&e.key==='0'){
  if(!e.repeat){
   if(pace)setPace(0)
   else resumePace()
  }
  return
 }
 if(mode==='fly'&&(e.key==='+'||e.key==='='||e.key==='-')){
  e.preventDefault()
  setPace(pace+(e.key==='-'?-1:1))
  return
 }
 if(e.target===$('#pace')&&e.code.startsWith('Arrow'))return
 if((e.key==='Enter'||e.key===' ')&&document.activeElement?.tagName==='BUTTON')return
 if(e.code==='Escape'||e.code==='KeyP'){if(mode!=='start'&&!e.repeat)setMode(mode==='fly'?'pause':'fly');return}
 if(e.code==='KeyR'&&!e.repeat){restart();return}
 if(!flightKey(e.code))return
 e.preventDefault()
 if(e.repeat||go.disabled)return
 if(mode!=='fly')setMode('fly')
 keyChanges.push({at:e.timeStamp,code:e.code,down:true})
})
addEventListener('keyup',e=>{
 if(mode==='fly'&&!journal.open&&flightKey(e.code))
  keyChanges.push({at:e.timeStamp,code:e.code,down:false})
})
addEventListener('blur',()=>{clear();if(mode==='fly'&&!journal.open)setMode('pause')})
// Keep a little slack on each axis so a sideways swipe doesn't change height.
function stickAxis(distance,range=45){
 return Math.sign(distance)*max(0,(abs(distance)-5)/(range-5))
}
function moveStick(e){
 if(e.pointerId!==finger?.id)return
 // Follow drags past full deflection so reversing never needs a long swipe back.
 const x=clamp(e.clientX-finger.x,-45,45),y=clamp(e.clientY-finger.y,-45,45)
 finger.x=e.clientX-x;finger.y=e.clientY-y
 dx=stickAxis(x);dy=stickAxis(-y)
 stick.style.left=finger.x+'px';stick.style.top=finger.y+'px'
 const radius=31/max(1,hypot(dx,dy))
 stick.firstElementChild.style.transform='translate('+dx*radius+'px,'+(-dy*radius)+'px)'
}
// Press the rim directly or drag from the centre. Keep control until release.
function movePad(e){
 if(e.pointerId!==finger?.id||!finger.pad)return
 const {pad,range}=finger
 const x=e.clientX-finger.x,y=e.clientY-finger.y
 const scale=range/max(range,hypot(x,y))
 dx=stickAxis(x*scale,range);dy=stickAxis(-y*scale,range)
 const travel=range*.72
 pad.lastElementChild.style.transform='translate('+dx*travel+'px,'+(-dy*travel)+'px)'
}
$('#movePad').onpointerdown=e=>{
 if(mode!=='fly'||pinch||finger)return
 const pad=e.currentTarget,rect=pad.getBoundingClientRect()
 finger={id:e.pointerId,pad,x:rect.left+rect.width/2,y:rect.top+rect.height/2,range:rect.width*.38}
 pad.setPointerCapture(e.pointerId)
 movePad(e)
}
$('#movePad').onpointermove=movePad
canvas.onpointerdown=e=>{
 if(mode!=='fly')return
 if(pinch)return
 // Two resting fingers can start on either side. Leave an active stick
 // alone so the second thumb can still steer during flight.
 const first=look||finger
 if(e.pointerType==='touch'&&first&&!first.pad&&!(look&&finger)&&stationary()&&!dx&&!dy){
  pinch={first,second:{id:e.pointerId,x:e.clientX,y:e.clientY},zoom,
   distance:max(1,hypot(first.x-e.clientX,first.y-e.clientY))}
  look=finger=null
  stick.style.display='none'
  canvas.setPointerCapture(e.pointerId)
  return
 }
 if(!pace||zoom>1||e.pointerType==='mouse'){
  if(look)return
  look={id:e.pointerId,x:e.clientX,y:e.clientY}
  canvas.setPointerCapture(e.pointerId)
  return
 }
 if(finger)return
 finger={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)
 stick.style.display='flex';moveStick(e)
}
canvas.onpointermove=e=>{
 if(pinch){
  const {first,second}=pinch
  const point=e.pointerId===first.id?first:second
  if(e.pointerId!==point.id)return
  point.x=e.clientX;point.y=e.clientY
  setZoom(pinch.zoom*hypot(first.x-second.x,first.y-second.y)/pinch.distance)
  return
 }
 if(e.pointerId!==look?.id)return moveStick(e)
 const sensitivity=3.6/(zoom*min(innerWidth,innerHeight))
 yaw+=(e.clientX-look.x)*sensitivity
 viewPitch=clamp(viewPitch-(e.clientY-look.y)*sensitivity,-1.5,1.5)
 look.x=e.clientX;look.y=e.clientY
}
canvas.onwheel=e=>{
 if(mode!=='fly'||e.ctrlKey||journal.open)return
 e.preventDefault()
 if(stationary()){
  wheelDelta=0
  setZoom(zoom*exp(-e.deltaY*(e.deltaMode?.075:.00225)))
  return
 }
 // Accumulate small trackpad deltas. One typical wheel notch is 100 px or 3 lines.
 wheelDelta-=e.deltaY/(e.deltaMode?1:32)
 const steps=Math.trunc(wheelDelta)
 if(steps){wheelDelta-=steps;setPace(pace+steps)}
}
function release(e){
 if(e.pointerId===pinch?.first.id||e.pointerId===pinch?.second.id)pinch=null
 if(e.pointerId===finger?.id){resetPad(finger);finger=null;dx=dy=0;stick.style.display='none';stick.firstElementChild.style.transform=''}
 if(e.pointerId===look?.id)look=null
}
addEventListener('pointerup',release);addEventListener('pointercancel',release)
addEventListener('lostpointercapture',release)
addEventListener('resize',()=>{if(finger||look||pinch)clear()})
$('#sound').onclick=e=>{
 e.currentTarget.blur()
 sound??=soundscape(chimneys.filter(c=>c.train),trams,points)
 sound.enabled=!sound.enabled;sound.level(mode==='fly'?speed:null)
 $('#mute').style.display=sound.enabled?'none':''
 $('#sound').setAttribute('aria-label',sound.enabled?'Desactivar el sonido':'Activar el sonido')
}
function floorAt(x,z,y,space){
 let h=max(surfaceAt(x,z,y),waterAt(x,z))
 if(abs(z)<6){
  if(y>42&&abs(x)<82)h=max(h,48.5+14.85*(x/80)**2)
  if(abs(x-ferryX)<6)h=max(h,7)
 }
 for(let i=0;i<bodies.length;i++){
  const b=bodies[i]
  const X=x-b[0],Z=z-b[1]
  if(abs(X*b[5]-Z*b[6])>=b[2]||abs(X*b[6]+Z*b[5])>=b[3])continue
  // Below an arch the body limits ascent. Above it, land on the roof.
  if(b[7]&&y+.35<=b[7]){
   if(space)space.top=min(space.top,b[7]-.4)
  }else h=max(h,b[4])
 }
 return h
}
function waterAt(x,z,t=time){
 return max(tide(t),muskizWater(x,z))
}
function boundaryDistance(x,z){
 // Join the Abra and the mining valley to the upstream flight corridor.
 const abra=((x+3100)/6550)**12+((z+2450)/5550)**12
 const estuary=((x-450)/4350)**12+((z-6230)/6290)**12
 return min(abra,estuary)
}
// Ease into a bank or climb, but level promptly on release or reversal.
function steer(current,target,response,dt){
 const rate=current*target<0||abs(target)<abs(current)?12:response
 return current+(target-current)*(1-exp(-rate*dt))
}
// Regular walking needs solid terrain. Masts, ridge lines and rails have
// their own contact points, separate from the padded flight obstacles.
function landingHeight(x,z,y){
 const surface=surfaceAt(x,z,y)
 return surface>waterAt(x,z)+.04&&floorAt(x,z,y)<=surface+.01?surface+standingHeight:null
}
function walk(dt,forward,side){
 if(perch){
  pos.set(perch.x,perch.y+standingHeight,perch.z)
  speed=0
  return
 }
 const sea=waterAt(pos.x,pos.z)
 const dry=landingHeight(pos.x,pos.z,pos.y)
 if(swimming&&dry!==null){
  swimming=false;pos.y=dry
 }else if(surfaceAt(pos.x,pos.z,pos.y)<=sea+.04)swimming=true
 if(swimming)pos.y=sea+.041+.013*sin(time*3)
 const {x,y,z}=pos
 const amount=hypot(forward,side)
 const step=dt*min(1.45,pace/3.6)/max(1,amount)
 const X=x+step*(forward*sin(yaw)+side*cos(yaw))
 const Z=z+step*(side*sin(yaw)-forward*cos(yaw))
 // Follow gentle slopes and low kerbs but stop at a drop or a wall.
 const limit=max(1,boundaryDistance(x,z))
 function stepTo(u,v){
  const sea=waterAt(u,v)
  if(boundaryDistance(u,v)>limit)return false
  if(surfaceAt(u,v,y)<=sea+.04&&floorAt(u,v,y)<=sea+.05){
   if(y>sea+.56)return false
   swimming=true;pos.set(u,sea+.041,v)
   return true
  }
  const height=landingHeight(u,v,y)
  if(height===null||abs(height-y)>(swimming?.46:.18))return false
  swimming=false;pos.x=u;pos.z=v;pos.y=height
  return true
 }
 if(amount&&!stepTo(X,Z)){
  if(X!==x)stepTo(X,z)
  if(Z!==z)stepTo(pos.x,Z)
 }
 const distance=hypot(pos.x-x,pos.z-z)
 speed=distance/dt
 if(distance){
  const angle=atan2(pos.x-x,z-pos.z)-walkYaw
  walkYaw+=clamp(atan2(sin(angle),cos(angle)),-12*dt,12*dt)
  stride+=distance/.42
 }
}
// Translate in the horizontal plane independently of the viewing angle.
// Test each axis separately to slide along walls without climbing over them.
function fly(dt){
 walkBlend=clamp(walkBlend+(grounded?4:-6)*dt,0,1)
 yaw+=(Number(!!keys.ArrowRight)-Number(!!keys.ArrowLeft))*dt*1.85/zoom
 viewPitch=clamp(viewPitch+(Number(!!keys.ArrowUp)-Number(!!keys.ArrowDown))*dt*1.5/zoom,-1.5,1.5)
 if(!pace){
  if(grounded)walk(dt,0,0)
  if(!grounded)wing=steer(wing,.54,6,dt)
  return
 }
 // Hold the pad centre for level flight. A touch on the scene must
 // first leave the dead zone so a pinch can start without moving.
 const gliding=!!finger?.pad||dx!==0||dy!==0
 yaw+=dx*dt*1.45
 const forward=Number(gliding)+Number(!!keys.KeyW)-Number(!!keys.KeyS)
 const side=Number(!!keys.KeyD)-Number(!!keys.KeyA)
 const rise=dy+Number(!!keys.Space)-Number(!!(keys.ShiftLeft||keys.ShiftRight))
 if(grounded){
  if(rise<=0)return walk(dt,forward,side)
  grounded=false;swimming=false;perch=null
  wing=.88
 }
 const flightPace=gliding?(fast?fastPace:normalPace):pace
 const length=max(1,hypot(forward,side,rise)),step=flightPace/3.6*dt/length
 const {x,y,z}=pos
 const X=x+step*(forward*sin(yaw)+side*cos(yaw))
 const Z=z+step*(side*sin(yaw)-forward*cos(yaw))
 const limit=max(1,boundaryDistance(x,z))
 // Just after takeoff keep low lateral movement available over level land.
 const gap=clamp(y-floorAt(x,z,y),standingHeight,.9)
 if(X!==x&&boundaryDistance(X,z)<=limit&&floorAt(X,z,y)+gap<=y)pos.x=X
 if(Z!==z&&boundaryDistance(pos.x,Z)<=limit&&floorAt(pos.x,Z,y)+gap<=y)pos.z=Z
 const space={top:abs(pos.x)<76&&abs(pos.z)<10&&y<=42?41:550}
 const floor=floorAt(pos.x,pos.z,y,space)
 const target=rise<0&&y<max(7,floor+2.7)?perchAt(perches,pos.x,y,pos.z):null
 if(target&&floor<=target.y+.55&&y+rise*step<=max(floor+.91,target.y+standingHeight)){
  perch=target;grounded=true;walkYaw=yaw;stride=0
  pos.set(target.x,target.y+standingHeight,target.z)
  speed=bank=pitch=wing=0
  return
 }
 const sea=waterAt(pos.x,pos.z)
 const wet=floor<=sea+.04&&surfaceAt(pos.x,pos.z,pos.y)<=sea+.04
 const land=y<floor+1.3?(wet?sea+.041:landingHeight(pos.x,pos.z,y)):null
 pos.y=clamp(y+rise*step,land??(floor+gap),space.top)
 if(land!==null&&pos.y===land&&rise<0){
  swimming=wet
  grounded=true;walkYaw=yaw;stride=0
  speed=bank=pitch=wing=0
  return
 }
 // Use actual travel so pushing against a wall still looks like hovering.
 const vx=(pos.x-x)/dt,vy=(pos.y-y)/dt,vz=(pos.z-z)/dt
 speed=hypot(vx,vy,vz)
 const ahead=vx*sin(yaw)-vz*cos(yaw),across=vx*cos(yaw)+vz*sin(yaw)
 bank=steer(bank,clamp(across*.039+dx*.8,-.8,.8),9,dt)
 pitch=steer(pitch,clamp(.13+vy*.047-ahead*.014,-.48,.6),8,dt)
 const effort=gliding&&speed>0?0:clamp(.54+.015*speed+.04*vy,.04,.92)
 wing=steer(wing,effort,6,dt)
}
function flyFor(dt){
 while(dt>.016){fly(.016);dt-=.016}
 if(dt>0)fly(dt)
}
// A complete tap can fall between frames. Split the simulation at each event,
// keeping the relative timing even when a slow frame hits the 125 ms cap.
function flyFrame(start,end,dt){
 let elapsed=0
 for(const {at,code,down} of keyChanges){
  const next=clamp((at-start)/max(1,end-start)*dt,elapsed,dt)
  flyFor(next-elapsed)
  keys[code]=down
  elapsed=next
 }
 keyChanges.length=0
 flyFor(dt-elapsed)
 if(!stationary()){
  setZoom(1)
  pinch=null
 }
}
function view(t){
 const a=yaw+(mode==='start'?sin(t*.115)*.008:0)
 const blend=walkBlend*walkBlend*(3-2*walkBlend)
 const p=viewPitch+blend*(clamp(viewPitch-.115,-1.2,.02)-viewPitch),ratio=innerWidth/innerHeight
 camera.aspect=ratio;camera.fov=clamp(55+max(0,1.32-ratio)*31,47,86)
 // Change the projection only. The chase camera keeps its unzoomed framing
 // so the detail at the centre stays put as the field of view narrows.
 camera.zoom=zoom
 camera.updateProjectionMatrix()
 const f=Math.tan(camera.fov*Math.PI/360)
 const airborne=max(mode==='fly'?5.5:4.45,2.32/(2*f*ratio*.43))
 const dist=airborne+(2.28-airborne)*blend
 const framing=mode==='fly'?.276:innerHeight<650?-.085:.225
 const tilt=p-Math.atan(f*(framing+(.13-framing)*blend))
 const h=mode==='start'?sin(t*1.2)*.09:0
 const v=dist*cos(tilt)
 camera.position.set(pos.x-sin(a)*v,pos.y-dist*sin(tilt)+h,pos.z+cos(a)*v)
 camera.rotation.set(p,-a,0,'YXZ')
 // Looking up from water level or backing against a wall can put the
 // chase camera underground. Use the bird's viewpoint until it clears.
 const behind=camera.position
 const water=waterAt(behind.x,behind.z,t)
 if(grounded)behind.y=max(behind.y,surfaceAt(behind.x,behind.z,pos.y)+.4,water+.33)
 if(!grounded&&behind.y<water+.15)behind.y=water+.15
 const close=behind.y<floorAt(behind.x,behind.z,pos.y)+(swimming?.15:.35)
 if(close)camera.position.copy(pos)
 camera.updateMatrixWorld()
 gull.model.visible=!close&&zoom===1
 if(!gull.model.visible)return
 gull.model.position.copy(pos);gull.model.position.y+=h
 const heading=a+blend*atan2(sin(walkYaw-a),cos(walkYaw-a))
 gull.model.rotation.set(pitch*.83,-heading,-bank+(mode==='start'?sin(t*.84)*.07:0),'YXZ')
 gull.update(t,mode==='start'?max(0,sin(t*1.22)-.78)*1.9:wing,-bank,pitch,blend,stride,grounded?speed:0,swimming)
}
const map=$('#chart'),ctx=map.getContext('2d')
const mapTrails=[...ridgeTrails,[4,coastRoad],[2,luceroTrail]]
const coastline=coastalChart((x,z)=>ground(x,z)-muskizWater(x,z),scene)
function chart(){
 ctx.setTransform(1,0,0,1,0,0)
 ctx.fillStyle='#1a5361';ctx.fillRect(0,0,300,300)
 const x0=Math.round(150-pos.x*.25),z0=Math.round(150-pos.z*.25)
 ctx.setTransform(.25,0,0,.25,x0,z0)
 coastline(ctx,pos)
 ctx.fillStyle='#f5e3c1';ctx.fillRect(-82,-846,6,655);ctx.fillRect(-98,-4,196,8)
 if(pos.z< -121){
  ctx.beginPath()
  for(const [x,z,u,v] of mole)ctx.lineTo((x+u)/2,(z+v)/2)
  ctx.moveTo(...portPoint(0,0));ctx.lineTo(...portPoint(0,33));ctx.lineTo(...portPoint(-34,33))
  ctx.strokeStyle='#f5e3c1';ctx.lineWidth=8;ctx.stroke()
  ctx.beginPath()
  for(const [x,z] of [...murrieta,...mayor,...climb])ctx.lineTo(x,z)
  ctx.moveTo(...virgen[0])
  for(const [x,z] of virgen)ctx.lineTo(x,z)
  ctx.strokeStyle='#dcd4a5';ctx.lineWidth=6;ctx.stroke()
 }
 if(pos.z< -1080){
  ctx.beginPath()
  for(const [,path] of mapTrails){
   ctx.moveTo(...path[0])
   for(const [x,z] of path)ctx.lineTo(x,z)
  }
  ctx.strokeStyle='#ffe3a8';ctx.lineWidth=5;ctx.stroke()
 }
 ctx.fillStyle='#637f67'
 for(const [x,z,w,d,,c,s] of bodies)if(w>4&&d>4&&abs(x)>99&&abs(pos.x-x)<650&&abs(pos.z-z)<650){
   ctx.save();ctx.transform(c,-s,s,c,x,z);ctx.fillRect(-w,-d,w*2,d*2);ctx.restore()
 }
 // Follow the passenger line beyond the town, even when it curves out of sight.
 ctx.beginPath()
 for(let z=buffers;z<=horizon;z+=12)ctx.lineTo(trackX(z),z)
 ctx.strokeStyle='#453f37';ctx.lineWidth=8;ctx.stroke()
 ctx.strokeStyle='#f5e3c1';ctx.lineWidth=4;ctx.setLineDash([12,9]);ctx.stroke()
 ctx.setLineDash([])
 ctx.setTransform(1,0,0,1,0,0)
 points.forEach(([,x,z],i)=>{
  const a=x0+x*.25,b=z0+z*.25
  ctx.fillStyle=found.has(i)?'#2d6964':'#e69a3a';ctx.strokeStyle='#fff6d9';ctx.lineWidth=3
  ctx.beginPath();ctx.arc(a,b,8,0,2*Math.PI);ctx.fill();ctx.stroke()
 })
 // Map right follows the bridge (bearing 55.5° in tools/relief.py).
 // North is 34.5° clockwise from screen up. The map never yaws with us.
 ctx.save();ctx.translate(209,64)
 ctx.fillStyle='#12383a';ctx.strokeStyle='#fff6d9';ctx.lineWidth=2
 ctx.beginPath();ctx.arc(0,0,20,0,2*Math.PI);ctx.fill();ctx.stroke()
 ctx.font='bold 26px Sans, sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff6d9';ctx.fillText('N',0,9)
 ctx.rotate((90-55.5)*Math.PI/180)
 ctx.beginPath();ctx.moveTo(0,-39);ctx.lineTo(9,-21);ctx.lineTo(-9,-21);ctx.closePath()
 ctx.fillStyle='#ffa855';ctx.fill();ctx.stroke();ctx.restore()
 ctx.save();ctx.translate(150,150);ctx.rotate(yaw);ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(13,14);ctx.lineTo(0,8);ctx.lineTo(-13,14);ctx.closePath();ctx.strokeStyle='#163842';ctx.lineWidth=4;ctx.fillStyle='white';ctx.stroke();ctx.fill();ctx.restore()
}
function discover(){
 for(let i=0;i<points.length;i++){
  let [name,x,z,r]=points[i]
  // Keep discovery on the quay separate from the uphill chapel.
  if(points[i][8]==='benedicta'&&pos.x< -79)continue
  // The long, narrow beach ends below the Abaro gardens.
  const westScale=name==='Playa del Salto'&&pos.x<x?1.95:1
  if(found.has(i)||hypot((pos.x-x)*westScale,pos.z-z)>r)continue
  found.add(i);entries();message(name+'  ·  '+(found.size===points.length?'¡Has visitado todos los lugares!':found.size+' de '+points.length))
  sound?.chime();try{localStorage.pt1900=JSON.stringify([...found])}catch{}
 }
}
const gpu=location.hash!=='#software'&&!!canvas.getContext('webgl2',{antialias:false,powerPreference:'high-performance',alpha:false})
await skyPhoto.decode()
ships(0);ferryX=ferry(0);view(0)
let drawScene
if(gpu){
 const fallback=()=>{history.replaceState(null,'','#software');location.reload()}
 canvas.addEventListener('webglcontextlost',fallback,{once:true})
 try{const draw=sky(scene,camera,canvas,skyPhoto,fallback);drawScene=(t,b)=>{try{draw(t,b)}catch(e){console.warn(e);fallback()}}}catch(e){console.warn(e);fallback()}
}else drawScene=(await import('./software.js')).software(canvas,scene,camera,gull.model,skyPhoto)
function render(t,flying){
 showPedestrians(t,camera)
 showPasture(t,camera)
 showTrainera(t,camera)
 showDistricts(t,camera)
 drawScene(t,flying)
}
// Read the canvas synchronously after rendering. WebGL may discard its
// back buffer on return to the browser. Keep the player's flight unchanged.
const openPhoto=album(points,pos,angle=>{
 const before=camera.clone(),visible=gull.model.visible
 const image=document.createElement('canvas')
 try{
  if(angle){
   const [x,y,z,a,p,fov,aspect=1.6]=angle
   camera.position.set(x,y,z);camera.rotation.set(p,-a,0,'YXZ')
   camera.aspect=aspect;camera.zoom=1;camera.fov=fov;camera.updateProjectionMatrix()
  }
  gull.model.visible=false
  camera.updateMatrixWorld()
  render(time,false)
  image.width=Math.round(1440*min(1,camera.aspect))
  image.height=Math.round(image.width/camera.aspect)
  image.getContext('2d').drawImage(canvas,0,0,image.width,image.height)
 }finally{
  camera.copy(before);gull.model.visible=visible;render(time,false)
 }
 return image
})
const moving=trackMotion(camera)
let frame=0,oldH=0,oldW=0
function loop(now){
 requestAnimationFrame(loop)
 if((journal.open||mode==='pause')&&mode===lastMode&&innerWidth===oldW&&innerHeight===oldH)return
 lastMode=mode
 oldH=innerHeight;oldW=innerWidth
 const start=last,dt=clamp((now-start)*.001,0,.125);last=now
 time+=dt
 ferryX=ferry(time);ships(time);animate(scene,time)
 if(mode==='fly'){
  flyFrame(start,now,dt);discover();findObject(pos,message)
  scene.userData.landed=grounded?pos:null;showLoader()
  document.body.classList.toggle('walking',grounded)
  $('#zoom').hidden=!stationary()
  $('#alt').textContent=Math.round(pos.y);$('#speed').textContent=Math.round(speed*3.6)
  if(sound&&frame%3===0&&!journal.open){
   sound.level(speed)
   sound.update(time,pos,yaw,speed,riverBank(pos.z,pos.x<0?-1:1))
  }
  placeTitle();chart()
 }
 view(time)
 render(time,moving(time)&&mode==='fly')
 frame++
}
loop(performance.now());$('#loading').remove();go.disabled=false;setMode('start')
