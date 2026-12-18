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
import {trackX,buffers} from './railway.js'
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
function obstacle(x,z,w,d,y,a=0){
 const body=[x,z,w/2+1.1,d/2+1.1,y,cos(a),sin(a)]
 bodies.push(body)
 return (x,z,y,a)=>{
  body[0]=x;body[1]=z;body[4]=y;body[5]=cos(a);body[6]=sin(a)
 }
}
terrain(scene,obstacle)
const chimneys=town(scene,ground,obstacle)
const surfaceAt=walkingSurface(scene.getObjectByName('Town paving'),ground)
const {oreLoader}=landmarks(scene,ground,obstacle)
market(scene,surfaceAt,obstacle)
const ships=harbour(scene,ground,obstacle,chimneys), ferry=bridge(scene)
fishing(scene,ground,obstacle);pier(scene,ground,obstacle)
scene.add(gull.model)
for(const s of [-1,1]){
 obstacle(s*80,0,13,21,3.1)
 for(const j of [-1,1])obstacle(s*80,4*j,4.7,5.5,64)
}
obstacle(84,0,8,8,35)
const preview=[-64,2.4,-177,Math.PI-.255]
// The index is a saved discovery ID. Append new stops to preserve earlier flights.
const shorePhotos='https://aureliogutierrez.blogspot.com/2024/04/imagenes-de-portugalete-y-santurtzi.html'
const harbourChart='https://monografiashistoricasdeportugalete.blogspot.com/2010/12/plano-de-portugalete-del-ultimo-cuarto.html'
const points=[
 ['Puente Bizkaia',-23,0,66,'Una máquina de vapor movía la barquilla de una orilla a otra. Cuando se inauguró el puente en 1893, el tablero quedaba por encima de los mástiles de los barcos.',[55,38,193,-.433],
  'Fotografía del puente, 1896',shorePhotos],
 ['Muelle Nuevo',-105,32,52,'Sigue las cinco manzanas del paseo desde la plaza hacia la playa. Justo antes del puente, fíjate en los miradores y la terraza de las casas de Urigüen, reformadas en 1899.',[8,28,106,-1.06],
  'Fotografías del paseo, 1893 y 1902','https://mareometro.blogspot.com/2015/07/portugalete-en-los-ultimos-anos-del.html'],
 ['Plaza del Solar',-108,126,46,'Frente al ayuntamiento, la plaza se abre a la ría. El quiosco de hierro que ves aquí precedió al actual quiosco de música. Es posible que se le añadiera la cubierta hacia 1890.',[-39,31,105,-1.89],
  'El mercado de las aldeanas · Archivo de Bizkaia, R.170','https://mareometro.blogspot.com/2010/05/portugalete-hace-un-siglo.html','solar'],
 ['Santa María',-184,306,45,'La iglesia se alza sobre las calles medievales. A su lado está la torre de Salazar, que en 1900 ya se había transformado en vivienda.',[-73,54,225,-2.15],
  'El entorno de la iglesia en el plano del puerto',harbourChart],
 ['Playa del Salto',-142,-321,81,'Vuela a ras del agua entre los bañistas hacia las casetas de rayas. Por encima de ellas verás la linterna octogonal y el pórtico de arcos de El Salto. A la derecha se distingue el mirador de tres caras de El Saltillo.',[-89,8,-357,-2.04],
  'Fotografía de la playa, 1900 · AL0014/0130',shorePhotos],
 ['Muelle de Hierro',-80,-655,105,'El largo muelle de Evaristo de Churruca facilitó a los barcos el paso por la cambiante barra de arena de la desembocadura del Nervión. Síguelo hasta el faro.',[-16,38,-500,-.38],
  'Fotografía del muelle, 1900 · AL0014/0131',shorePhotos],
 ['Estación de Portugalete',-86,198,45,'En 1900 el tren terminaba junto a la plaza, bajo el reloj de la estación. Sigue las vías del Muelle Viejo ría arriba. Pasados los andenes se unen en una sola vía hacia Sestao y Bilbao.',[-104,20,124,3.04],
  'Fotografía de Gustavo Gillman, 1902','https://mareometro.blogspot.com/2013/11/ria-y-estacion-del-ferrocarril-1902-de.html','estacion'],
 ['Palacio de Epalza',-108,-84,49,'En la cuarta manzana del Muelle Nuevo, la capilla ocupa el espacio entre las dos alas del palacio. Sobrevuela el tejado para ver la pasarela que lleva al jardín al otro lado de la calleja.',[-19,24,-69,-1.41],
  'Fotografías de las cinco manzanas','https://mareometro.blogspot.com/2014/01/el-primer-ensanche-del-muelle-nuevo.html'],
 ['Casco Viejo',-197,195,39,'Tres calles estrechas suben en diagonal desde los muelles hacia el interior. Mira entre los tejados para descubrir los cantones que las comunican.',[-135,36,160,-2.073],
  'Plano del puerto de finales del siglo XIX',harbourChart],
 ['Las Arenas',133,-94,55,'El plan de Amado de Lázaro de 1863 dividía la mayoría de las manzanas en dos o cuatro solares. Sigue las avenidas arboladas entre villas y huertas. Gira hacia la playa para ver Villa ABCD y el antiguo balneario.',[48,51,-150,2.12],
  'Grandes villas de Getxo · Guía ilustrada (PDF)','https://turismo.euskadi.eus/contenidos/d_destinos_turisticos/0000208826_d6_rec_turismo/es_208826/adjuntos/GrandesvillasdesdeMonumentoaChurruca3.pdf#page=6'],
 ['Torre de Salazar',-186,241,31,'Busca los arcos y las galerías acristaladas junto a Santa María. En 1900, una casa señorial ya envolvía la torre medieval. Desde el arco bajo la casa, el Caminillo bajaba serpenteando hasta el Muelle Viejo.',[-122,39,219,-1.93],
  'El arco en una fotografía de Luis Burgos, 1930','https://mareometro.blogspot.com/2024/12/portugalete-anos-30-fotos-de-luis-burgos.html','salazar'],
 ['Convento de Santa Clara',-266,53,44,'Sobre los jardines del Muelle Nuevo, busca la espadaña de dos vanos y el claustro. Las clarisas vivían aquí desde 1614. Dentro de la cerca se extienden las huertas y los frutales.',[-196,37,48,-1.8],
  'Guía municipal del patrimonio, pág. 26 (PDF)','https://portugalete700.eus/wp-content/uploads/2021/03/PATRIMONIO-DE-PORTUGALETE-ayuntamiento.pdf#page=26','santa-clara'],
 ['Plazuela del Cristo',-310,256,34,'A la izquierda está la ermita y a la derecha, el palacio de Mier. Pasada la plazuela, busca El Cuartelón en el camino de Santurce y la Casa Vicuña subiendo por El Ojillo. La fachada de la ermita es una recreación hipotética.',[-326,57,309,.36],
  'Cuatro edificios en el plano municipal de 1891','https://mareometro.blogspot.com/2013/07/la-plaza-del-cristo-en-la-entrada-del_9.html','cristo'],
 ['Torre del Piloto Mayor',-90,-188,24,'Al principio del Muelle de Hierro, junto al Mareómetro verde, se alza la torre circular del piloto con su galería de madera. La esfera del Mareómetro indicaba la altura de la marea. Mira hacia La Punta para ver el mástil de señales que se instaló más tarde.',[-60,13,-159,-.806],
  'Fotografía de la torre del piloto, 1882','https://mareometro.blogspot.com/2013/03/la-torre-del-piloto-mayor-de-la-barra.html','piloto'],
 ['Faro de la Punta',-80,-838,26,'En el extremo del muelle, cuatro luces y un disco indicaban las condiciones de paso por la barra. En el juego, el muelle es más corto y las señales permanecen fijas.',[-46,15,-815,-.98],
  'El faro y los esquemas de señales, 1900','https://mareometro.blogspot.com/2011/05/el-faro-de-la-punta-y-las-senales-del.html','punta'],
 ['Los Hoyos',-1055,-561,54,'Ocho caseríos formaban este barrio ganadero. Busca el grupo de tres al fondo del prado y las lecheras junto a la cancela. La ubicación de los caseríos es aproximada.',[-1022,107,-484,-.404],'Caseríos de Los Hoyos · Fotografías y nomenclátor de 1897','https://mareometro.blogspot.com/2013/07/el-barrio-de-los-hoyos-hace-un-siglo.html','hoyos'],
 ['Azeta',-246,868,95,'Sigue la carretera del tranvía junto a las casas obreras, la escuela y el lavadero. Ladera abajo, busca la villa de John Browne sobre las vías del ferrocarril minero de Galdames.',[-75,72,952,-1.12],'Azeta en 1891 · Hauser y Menet','https://mareometro.blogspot.com/2015/05/portugalete-en-los-ultimos-anos-del_13.html','azeta'],
 ['Lexarza · Palacio de los Perros',-244,-332,38,'Pasa junto a la capilla y el pabellón hexagonal del té. Dos perros de piedra guardan la entrada de la parte alta de la finca de los Martínez de las Rivas.',[-186,43,-298,-1.04],'Lexarza · Fotografías e historia del palacio','https://mareometro.blogspot.com/2013/12/el-palacio-de-los-perros-de-martinez.html','lexarza'],
 ['Miraflores · Peñota',-399,-556,33,'Fíjate en la cubierta abuhardillada y los dos miradores de la casa de Juan Bailey, conocida más tarde como Mugakoa. El proyecto se remonta a 1895 aproximadamente. Se desconoce si las obras habían terminado en 1900.',[-351,54,-537,-1.18],'Miraflores · Historia de la finca y fotografías posteriores','https://mareometro.blogspot.com/2026/09/el-desaparecido-palacio-de-mugakoa-en.html','miraflores'],
 ['Chalet de Mazas',-302,-667,27,'La torre roja se alza en Santurtzi, al otro lado del límite de Peñota. Vuelve por el antiguo paseo del acantilado hacia El Saltillo y la playa.',[-262,32,-642,-1.04],'El Salto · Plano de la costa y fotografías','https://mareometro.blogspot.com/2010/02/la-playa-del-salto-en-1900.html','mazas'],
 ['La Benedicta',-57,920,57,'Aquí se cruzan dos ferrocarriles. Por abajo circulaban los trenes de viajeros hacia Bilbao. Por arriba llegaban las vagonetas de Galdames. Sigue la vía elevada desde el túnel hasta los cargaderos de mineral de la ría.',[-87,35,806,2.89],
  'La formación de la dársena y el plano de 1873','https://mareometro.blogspot.com/2014/11/el-origen-del-actual-paseo-de-la.html','benedicta'],
 ['Capilla anglicana',-97,898,16,'En 1878 se construyó esta capilla de madera en los terrenos de la compañía del ferrocarril de Galdames. Sigue el sendero cuesta arriba hasta la casa de su director, John Browne.',[-75,22,863,-2.58],
  'British Church Portugalete · Félix Velasco','https://mareometro.blogspot.com/2023/05/british-church-portugalete.html','capilla'],
 ['Vapor de La Benedicta',-14,746,23,'El ferrocarril de Galdames traía el mineral de hierro hasta la ría. Acércate al vapor y pulsa «Cargar mineral» o la tecla E. Sigue la bandera del operario y mira cómo se llena la bodega.',[12,19,756,-1.2,-.46],
  'Rialia · La Benedicta','https://rialia.eus/museo/exposicion-permanente/hierro/la-benedicta/','vapor']
]
let found=new Set()
try{found=new Set(JSON.parse(localStorage.pt1900||'[]').filter(i=>points[i]))}catch{}
function entries(){
 $('#count').textContent=found.size+'/'+points.length
 $('#progress').textContent=found.size===points.length?'Ya has visitado todos los lugares. Elige uno para volver a volar desde allí.':'Has visitado '+found.size+' de '+points.length+' lugares. Vuela cerca de cada uno para marcarlo en la guía o elige dónde empezar el vuelo.'
 $('#entries').innerHTML=points.map(([name,x,z,r,text,,label,url],i)=>'<section class="entry '+(found.has(i)?'seen':'')+'"><div><svg aria-label="'+(found.has(i)?'Visitado':'Sin visitar')+'"><use href="#pin"/></svg><h3>'+name+'</h3><button data-id="'+i+'" class="visit">Volar desde aquí</button></div><p>'+text+'</p><a target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+' <span aria-hidden="true">↗</span></a></section>').join('')
}
entries()
let mode='start', keys={}, finger=null, dx=0,dy=0
let zoom=1,pinch=null,panX=0,panY=0
// Keep the settings in the same units as the controls. Zero holds position
// without overwriting the last moving speed of either flight mode.
const cruising={free:36,glide:50}
let freeFlight=true,look=null,pace=cruising.free,lastMode,wheelDelta=0
let time=0, last=0, yaw=0, bank=0,pitch=0, speed=0, wing=0, ferryX=0, turnHome=0,  viewPitch=0, sound=null,toastTimer
let swimming=false,perch=null
const standingHeight=.32
let grounded=false,walkBlend=0,walkYaw=0,stride=0
const perches=scene.userData.perches
for(let z=-197;z>=-684;z--)perches.push({x:-77.42,y:4.19,z})
const pos=new T.Vector3(), stick=$('#stick')
flock(scene,()=>({pos,walking:grounded&&!swimming&&!perch,stride,yaw:walkYaw,swimming}),surfaceAt)
function spawn([x,y,z,a,tilt]){
 swimming=false;perch=null
 grounded=false;walkBlend=stride=0;walkYaw=a
 setZoom(1)
 pos.set(x,y,z);yaw=a;pitch=bank=wing=0;speed=freeFlight?0:pace/3.6;turnHome=0;viewPitch=tilt??(y<9?.015:-.165)
}
// Start at the requested landmark while preserving the normal restart point.
const requested=new URLSearchParams(location.search).get('view')
const destination=requested&&points.find(p=>p[8]===requested)
if(requested==='mercado'){
 spawn([-111,5.1,118,-1.57])
 $('#placeName').textContent='Mercado de las aldeanas'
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
 return flightKeys.has(code)||freeFlight&&(code==='ShiftLeft'||code==='ShiftRight')
}
const keyChanges=[],heldButtons=new Map()
function resetPad(point){
 if(point?.pad)point.pad.lastElementChild.style.transform=''
}
function clear(){
 resetPad(finger);resetPad(look)
 panX=panY=0
 pinch=null
 keyChanges.length=0;keys={};dx=dy=wheelDelta=0;finger=look=null;heldButtons.clear();stick.style.display='none';stick.firstElementChild.style.transform=''
}
function setMode(m){
 showThrottle(false)
 mode=m;document.body.dataset.mode=m;clear();document.activeElement?.blur()
 $('#go span').textContent=m==='pause'?'Reanudar el vuelo':'Alzar el vuelo'
 $('#toast').classList.remove('show');if(sound)sound.level(m==='fly'?speed:0)
 last=performance.now()
}
go.onclick=()=>{go.blur();setMode('fly')}
function setFreeFlight(free){
 if(freeFlight===free)return
 grounded=false;swimming=false;perch=null
 freeFlight=free
 document.body.dataset.flight=free?'free':'glide'
 $('#free').setAttribute('aria-pressed',String(free))
 $('#glide').setAttribute('aria-pressed',String(!free))
 clear()
 pitch=bank=turnHome=0
 resumePace()
 speed=free?0:pace/3.6
 if(!free)viewPitch=pos.y<9?.015:-.165
 lastMode=null
}
function stationary(){
 return speed===0&&(freeFlight||!pace)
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
 setPace(freeFlight?cruising.free:cruising.glide)
}
function setPace(value,remember=true){
 const next=clamp(value,0,86)
 if((next===0)!==(pace===0)){
  clear()
  speed=bank=pitch=turnHome=0
  document.body.classList.toggle('hovering',next===0)
 }
 if(!freeFlight&&next<pace)speed=min(speed,next/3.6)
 pace=next
 if(remember&&pace)cruising[freeFlight?'free':'glide']=pace
 $('#pace').value=pace
 $('#pace').setAttribute('aria-valuetext',pace+' km/h')
 $('#target').textContent=pace
}
$('#free').onclick=()=>setFreeFlight(true)
$('#glide').onclick=()=>setFreeFlight(false)
$('#switchFlight').onclick=e=>{e.currentTarget.blur();setFreeFlight(!freeFlight)}
$('#resume').onclick=resumePace
$('#slower').onclick=e=>{e.currentTarget.blur();setPace(pace-1)}
$('#faster').onclick=e=>{e.currentTarget.blur();setPace(pace+1)}
// Preview a drag continuously, but restore its starting speed if it ends at zero.
$('#pace').oninput=e=>setPace(e.currentTarget.valueAsNumber,false)
$('#pace').onchange=e=>setPace(e.currentTarget.valueAsNumber)
$('#pace').onpointerup=e=>e.currentTarget.blur()
function showThrottle(open){
 $('.instruments').classList.toggle('open',open)
 $('#adjust').setAttribute('aria-expanded',String(open))
}
$('#adjust').onclick=()=>showThrottle(!$('.instruments').classList.contains('open'))
$('#stop').onclick=()=>{setPace(0);showThrottle(false)}
addEventListener('pointerdown',e=>{
 if($('.instruments.open')&&!e.target.closest('.throttle,#adjust'))showThrottle(false)
})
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
$('#guide').onclick=()=>{clear();journal.showModal();if(sound)sound.level(0)}
$('#close').onclick=()=>journal.close()
journal.onclose=()=>{document.activeElement?.blur();last=performance.now();clear()}
journal.addEventListener('click',e=>{
 if(e.clientX<journal.getBoundingClientRect().left)journal.close()
 let b=e.target.closest('.visit');if(!b)return
 journal.close();spawn(points[+b.dataset.id][5]);setMode('fly')
})
addEventListener('keydown',e=>{
 if(tips.open||journal.open||e.ctrlKey||e.metaKey||e.altKey)return
 if(mode==='fly'&&(e.code==='KeyZ'||e.code==='KeyX')){
  stepZoom(e.code==='KeyZ'?1:-1)
  return
 }
 if(e.code==='KeyE'&&!e.repeat){loadOre();return}
 if(e.code==='KeyF'&&mode==='fly'&&!e.repeat){setFreeFlight(!freeFlight);return}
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
// The fixed pads accept a press anywhere on their rim. Pointer capture
// keeps each thumb in its original role even if it drifts over another control.
function movePad(e){
 const point=e.pointerId===finger?.id?finger:e.pointerId===look?.id?look:null
 if(!point?.pad)return
 const x=e.clientX-point.x,y=e.clientY-point.y
 const scale=point.range/max(point.range,hypot(x,y))
 const a=stickAxis(x*scale,point.range),b=stickAxis(-y*scale,point.range)
 if(point===finger){dx=a;dy=b}
 else{panX=a;panY=b}
 const travel=point.range*.72
 point.pad.lastElementChild.style.transform='translate('+a*travel+'px,'+(-b*travel)+'px)'
}
function startPad(e){
 const pad=e.currentTarget,move=pad.id==='movePad'
 if(mode!=='fly'||pinch||(move?finger:look))return
 const rect=pad.getBoundingClientRect()
 const point={id:e.pointerId,pad,x:rect.left+rect.width/2,y:rect.top+rect.height/2,range:rect.width*.38}
 if(move)finger=point
 else look=point
 pad.setPointerCapture(e.pointerId)
 movePad(e)
}
for(const pad of [$('#movePad'),$('#lookPad')]){
 pad.onpointerdown=startPad
 pad.onpointermove=movePad
}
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
 if(!pace||freeFlight&&(e.pointerType==='mouse'||e.clientX>=innerWidth/2)){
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
// Share the keyboard timeline so a short tap between frames still counts.
for(const code of ['flap','rise','sink']){
 $('#'+code).onpointerdown=e=>{
  if(heldButtons.has(code))return
  heldButtons.set(code,e.pointerId)
  e.currentTarget.setPointerCapture(e.pointerId)
  keyChanges.push({at:e.timeStamp,code,down:true})
 }
}
function release(e){
 if(e.pointerId===pinch?.first.id||e.pointerId===pinch?.second.id)pinch=null
 if(e.pointerId===finger?.id){resetPad(finger);finger=null;dx=dy=0;stick.style.display='none';stick.firstElementChild.style.transform=''}
 if(e.pointerId===look?.id){resetPad(look);look=null;panX=panY=0}
 for(const [code,id] of heldButtons){
  if(e.pointerId!==id)continue
  heldButtons.delete(code)
  keyChanges.push({at:e.timeStamp,code,down:false})
 }
}
addEventListener('pointerup',release);addEventListener('pointercancel',release)
addEventListener('lostpointercapture',release)
addEventListener('resize',()=>{if(finger?.pad||look?.pad)clear()})
$('#sound').onclick=e=>{
 e.currentTarget.blur()
 if(!sound){
  const ac=new AudioContext(),gain=ac.createGain(),filter=ac.createBiquadFilter(),wind=ac.createBufferSource(),buf=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),a=buf.getChannelData(0)
  for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
  wind.buffer=buf;wind.loop=true;filter.type='lowpass';filter.frequency.value=520
  gain.gain.value=0;wind.connect(filter).connect(gain).connect(ac.destination);wind.start()
  sound={enabled:false,level(v){
   gain.gain.setTargetAtTime(this.enabled?(v?.039+v*.003:.022):0,ac.currentTime,.175)
   filter.frequency.setTargetAtTime(310+v*26,ac.currentTime,.25)
  },chime(){
   if(!this.enabled)return
   for(let i=0;i<3;i++){
    const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.14
    o.frequency.value=[523,659,784][i];g.gain.value=.0001;g.gain.setTargetAtTime(.05,t,.015);g.gain.setTargetAtTime(.0001,t+.09,.19)
    o.connect(g).connect(ac.destination);o.start(t);o.stop(t+1.5)
   }
  }}
 }
 sound.enabled=!sound.enabled;sound.level(mode==='fly'?speed:0)
 $('#mute').style.display=sound.enabled?'none':''
 $('#sound').setAttribute('aria-label',sound.enabled?'Desactivar el sonido':'Activar el sonido')
}
function floorAt(x,z,y){
 let h=max(ground(x,z),tide(time))
 if(abs(z)<6){
  if(y>42&&abs(x)<82)h=max(h,48.5+14.85*(x/80)**2)
  if(abs(x-ferryX)<6)h=max(h,7)
 }
 for(let i=0;i<bodies.length;i++){
  const b=bodies[i]
  const X=x-b[0],Z=z-b[1]
  if(abs(X*b[5]-Z*b[6])<b[2]&&abs(X*b[6]+Z*b[5])<b[3])h=max(h,b[4])
 }
 return h
}
function boundaryDistance(x,z){
 return ((x+268)/870)**12+((z-100)/1023)**12
}
// The gradient of the rounded map boundary points outwards, even at the corners.
function boundaryTurn(turn){
 const u=(pos.x+268)/870,v=(pos.z-100)/1023
 if(boundaryDistance(pos.x,pos.z)<=1){turnHome=0;return turn}
 const inward=atan2(-(u**11)/870,v**11/1023)-yaw
 const alignment=cos(inward)
 // Give control back on an inward heading, without waiting to fly inland.
 if(alignment>.65)turnHome=0
 if(!turnHome&&alignment<=0){
  // On a head-on approach, continue the pilot's turn in either direction.
  const side=sin(inward)
  const preference=abs(side)<.2 ? turn||bank||side : side
  turnHome=preference<0?-1:1
  message('De vuelta a la ría')
 }
 return turnHome||turn
}
// Ease into a bank or climb, but level promptly on release or reversal.
function steer(current,target,response,dt){
 const rate=current*target<0||abs(target)<abs(current)?12:response
 return current+(target-current)*(1-exp(-rate*dt))
}
// A flight obstacle gives clearance over a roof or a ship. Only actual land
// and street paving support the gull's feet.
function landingHeight(x,z,y){
 const surface=surfaceAt(x,z)
 return surface>tide(time)+.04&&floorAt(x,z,y)<=surface+.01?surface+standingHeight:null
}
function walk(dt,forward,side){
 if(perch){
  pos.set(perch.x,perch.y+standingHeight,perch.z)
  speed=0
  return
 }
 const sea=tide(time)
 if(surfaceAt(pos.x,pos.z)<=sea+.04)swimming=true
 if(swimming)pos.y=sea+.041+.013*sin(time*3)
 const {x,y,z}=pos
 const amount=hypot(forward,side)
 const step=dt*min(1.45,pace/3.6)/max(1,amount)
 const X=x+step*(forward*sin(yaw)+side*cos(yaw))
 const Z=z+step*(side*sin(yaw)-forward*cos(yaw))
 // Follow gentle slopes and low kerbs but stop at a drop or a wall.
 const limit=max(1,boundaryDistance(x,z))
 function stepTo(u,v){
  if(boundaryDistance(u,v)>limit)return false
  if(surfaceAt(u,v)<=sea+.04&&floorAt(u,v,y)<=sea+.05){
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
function explore(dt){
 yaw+=(panX+Number(!!keys.ArrowRight)-Number(!!keys.ArrowLeft))*dt*1.85/zoom
 viewPitch=clamp(viewPitch+(panY+Number(!!keys.ArrowUp)-Number(!!keys.ArrowDown))*dt*1.5/zoom,-1.5,1.5)
 if(!pace){
  if(grounded)walk(dt,0,0)
  if(!grounded)wing=steer(wing,.54,6,dt)
  return
 }
 const forward=dy+Number(!!keys.KeyW)-Number(!!keys.KeyS)
 const side=dx+Number(!!keys.KeyD)-Number(!!keys.KeyA)
 const rise=Number(!!(keys.Space||keys.rise))-Number(!!(keys.ShiftLeft||keys.ShiftRight||keys.sink))
 if(grounded){
  if(rise<=0)return walk(dt,forward,side)
  grounded=false;swimming=false;perch=null
  wing=.88
 }
 const length=max(1,hypot(forward,side,rise)),step=pace/3.6*dt/length
 const {x,y,z}=pos
 const X=x+step*(forward*sin(yaw)+side*cos(yaw))
 const Z=z+step*(side*sin(yaw)-forward*cos(yaw))
 // A gull may already be banking just outside the map when switching.
 const limit=max(1,boundaryDistance(x,z))
 // Just after takeoff keep low lateral movement available over level land.
 const gap=clamp(y-floorAt(x,z,y),standingHeight,.9)
 if(X!==x&&boundaryDistance(X,z)<=limit&&floorAt(X,z,y)+gap<=y)pos.x=X
 if(Z!==z&&boundaryDistance(pos.x,Z)<=limit&&floorAt(pos.x,Z,y)+gap<=y)pos.z=Z
 const top=abs(pos.x)<76&&abs(pos.z)<10&&y<=42?41:165
 const floor=floorAt(pos.x,pos.z,y)
 const target=rise<0&&y<max(7,floor+2.7)?perchAt(perches,pos.x,y,pos.z):null
 if(target&&y+rise*step<=max(floor+.91,target.y+standingHeight)){
  perch=target;grounded=true;walkYaw=yaw;stride=0
  pos.set(target.x,target.y+standingHeight,target.z)
  speed=bank=pitch=wing=0
  return
 }
 const wet=floor<=tide(time)+.04&&surfaceAt(pos.x,pos.z)<=tide(time)+.04
 const land=y<floor+1.3?(wet?tide(time)+.041:landingHeight(pos.x,pos.z,y)):null
 pos.y=clamp(y+rise*step,land??(floor+gap),top)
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
 bank=steer(bank,clamp(across*.039,-.48,.48),9,dt)
 pitch=steer(pitch,clamp(.13+vy*.047-ahead*.014,-.48,.6),8,dt)
 const effort=clamp(.54+.015*speed+.04*vy,.04,.92)
 wing=steer(wing,effort,6,dt)
}
function fly(dt){
 walkBlend=clamp(walkBlend+(grounded?4:-6)*dt,0,1)
 if(freeFlight||!pace)return explore(dt)
 const turn=clamp(dx+Number(!!(keys.ArrowRight||keys.KeyD))-Number(!!(keys.ArrowLeft||keys.KeyA)),-1,1)
 const rise=clamp(dy+Number(!!(keys.ArrowUp||keys.KeyW))-Number(!!(keys.ArrowDown||keys.KeyS)),-1,1)
 const boost=keys.Space||keys.flap
 bank=steer(bank,boundaryTurn(turn)*.93,7.5,dt)
 yaw+=bank*dt*(1.11-speed*.011)
 // Scale the climb penalty at low speeds so a steep ascent can't reverse flight.
 const cruise=pace/3.6
 const target=cruise+(boost?9:0)-pitch*min(9,cruise*.65)
 speed+=(target-speed)*(1-exp(-1.4*dt))
 const vx=sin(yaw),vz=-cos(yaw)
 let needed=-20
 for(let k=1;k<=8;k++){
  const x=pos.x+vx*k*2.5,z=pos.z+vz*k*2.5
  needed=max(needed,(floorAt(x,z,pos.y)+2.6-pos.y)/(2.5*k))
 }
 const climb=max(rise*.77,min(1.55,needed))
 pitch=steer(pitch,clamp(climb,-.8,.88),6,dt)
 const step=dt*speed*cos(pitch)
 pos.x+=vx*step;pos.z+=vz*step
 let top=165
 if(abs(pos.x)<76&&abs(pos.z)<10&&pos.y<=42)top=41
 pos.y=max(floorAt(pos.x,pos.z,pos.y)+1.65,min(top,pos.y+dt*speed*max(sin(pitch),min(1.9,needed))))
 // A few strokes between level glides, without applying the manual speed boost.
 const cruiseBeat=climb<0?0:max(0,sin(time*1.6)-.5)*1.2
 const effort=boost?.95:climb>.1?.74:cruiseBeat
 wing+=(effort-wing)*(1-exp(-5*dt))
 viewPitch+=(.015-.18*clamp((pos.y-3)/28,0,1)+pitch*.57-viewPitch)*(1-exp(-3.8*dt))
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
 const hovering=freeFlight||!pace
 camera.aspect=ratio;camera.fov=clamp(55+max(0,1.32-ratio)*31+(hovering?0:(speed-14)*.43),47,86)
 // Change the projection only. The chase camera keeps its unzoomed framing
 // so the detail at the centre stays put as the field of view narrows.
 camera.zoom=zoom
 camera.updateProjectionMatrix()
 const f=Math.tan(camera.fov*Math.PI/360)
 const airborne=max(freeFlight&&mode==='fly'?5.5:4.45,2.32/(2*f*ratio*.43))
 const dist=airborne+(2.28-airborne)*blend
 const framing=mode==='fly'?.276:innerHeight<650?-.085:.225
 const tilt=p-Math.atan(f*(framing+(.13-framing)*blend))
 const h=mode==='start'?sin(t*1.2)*.09:0
 const v=dist*cos(tilt)
 camera.position.set(pos.x-sin(a)*v,pos.y-dist*sin(tilt)+h,pos.z+cos(a)*v)
 camera.rotation.set(p,-a,freeFlight?0:-bank*.19,'YXZ')
 // Looking up from water level or backing against a wall can put the
 // chase camera underground. Use the bird's viewpoint until it clears.
 const behind=camera.position
 if(grounded)behind.y=max(behind.y,surfaceAt(behind.x,behind.z)+.4,tide(t)+.33)
 const close=hovering&&behind.y<floorAt(behind.x,behind.z,pos.y)+.35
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
function chart(){
 ctx.setTransform(1,0,0,1,0,0)
 ctx.fillStyle='#1a5361';ctx.fillRect(0,0,300,300)
 const x0=150-pos.x*.245,z0=150-pos.z*.245
 ctx.setTransform(.245,0,0,.245,x0,z0)
 ctx.fillStyle='#9da983'
 for(const side of [-1,1]){
  ctx.beginPath();ctx.moveTo(side*1900,-1650)
  for(let z=-1650;z<=1800;z+=10)ctx.lineTo(riverBank(z,side),z)
  ctx.lineTo(side*1900,1800);ctx.fill()
 }
 ctx.fillStyle='#f5e3c1';ctx.fillRect(-82,-846,6,655);ctx.fillRect(-98,-4,196,8)
 ctx.fillStyle='#637f67'
 for(const [x,z,w,d,,c,s] of bodies)if(w>4&&d>4&&abs(x)>99&&abs(pos.x-x)<650&&abs(pos.z-z)<650){
   ctx.save();ctx.transform(c,-s,s,c,x,z);ctx.fillRect(-w,-d,w*2,d*2);ctx.restore()
 }
 // Follow the passenger line beyond the town, even when it curves out of sight.
 ctx.beginPath()
 for(let z=buffers;z<=1740;z+=12)ctx.lineTo(trackX(z),z)
 ctx.strokeStyle='#453f37';ctx.lineWidth=8;ctx.stroke()
 ctx.strokeStyle='#f5e3c1';ctx.lineWidth=4;ctx.setLineDash([12,9]);ctx.stroke()
 ctx.setLineDash([])
 ctx.setTransform(1,0,0,1,0,0)
 points.forEach(([,x,z],i)=>{
  const a=x0+x*.245,b=z0+z*.245
  ctx.fillStyle=found.has(i)?'#2d6964':'#e69a3a';ctx.strokeStyle='#fff6d9';ctx.lineWidth=3
  ctx.beginPath();ctx.arc(a,b,8,0,2*Math.PI);ctx.fill();ctx.stroke()
 })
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
let render
if(gpu){
 const fallback=()=>{history.replaceState(null,'','#software');location.reload()}
 canvas.addEventListener('webglcontextlost',fallback,{once:true})
 try{const draw=sky(scene,camera,canvas,skyPhoto,fallback);render=(t,b)=>{try{draw(t,b)}catch(e){console.warn(e);fallback()}}}catch(e){console.warn(e);fallback()}
}else render=(await import('./software.js')).software(canvas,scene,camera,gull.model,skyPhoto)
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
  flyFrame(start,now,dt);discover()
  scene.userData.landed=grounded?pos:null;showLoader()
  document.body.classList.toggle('walking',grounded)
  $('#zoom').hidden=!stationary()
  $('#alt').textContent=Math.round(pos.y);$('#speed').textContent=Math.round(speed*3.6)
  if(frame%5===0)sound?.level(speed)
  chart()
 }
 view(time)
 render(time,moving(time)&&mode==='fly')
 frame++
}
loop(performance.now());$('#loading').remove();go.disabled=false;setMode('start')
