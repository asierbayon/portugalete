import * as T from './three.js'
import {createGull} from './gull.js'
import {bridge} from './bridge.js'
import {town} from './town.js'
import {harbour} from './harbour.js'
import {landmarks} from './landmarks.js'
import {terrain,ground,bank as riverBank} from './terrain.js'
import {pier} from './pier.js'
import {fishing} from './fishing.js'
import {sky} from './sky.js'
const $=s=>document.querySelector(s), canvas=$('#world'), go=$('#go'), journal=$('#journal')
const {sin,cos,min,max,abs,atan2,hypot,exp}=Math, clamp=(n,a,b)=>min(b,max(a,n))
const skyPhoto=new Image()
skyPhoto.src=new URL('./evening.jpg',import.meta.url)
// A 36 cm near plane gives three times the previous depth precision over the quays.
const scene=new T.Scene(), camera=new T.PerspectiveCamera(56,1,.36,24000)
const gull=createGull(), bodies=[]
function obstacle(x,z,w,d,y,a=0){bodies.push([x,z,w/2+1.1,d/2+1.1,y,cos(a),sin(a)])}
terrain(scene,obstacle)
const chimneys=town(scene,ground,obstacle)
landmarks(scene,ground,obstacle)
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
 ['Puente Bizkaia',-23,0,66,'A steam engine pulled the gondola across the river. The high span left room for ships’ masts when the bridge opened in 1893.',[55,38,193,-.433],
  'Bridge photograph, 1896',shorePhotos],
 ['Muelle Nuevo',-105,32,52,'Follow the five waterfront blocks from the square towards the beach. Just before the bridge, look for the projecting windows and roof terrace of the Urigüen houses, remodelled in 1899.',[8,28,106,-1.06],
  'Promenade photographs, 1893 and 1902','https://mareometro.blogspot.com/2015/07/portugalete-en-los-ultimos-anos-del.html'],
 ['Plaza del Solar',-108,126,46,'The square opens to the river in front of the town hall. The iron bandstand shown here was a predecessor of today’s kiosk. Its roof may have been added around 1890.',[-39,31,105,-1.89],
  'Photographs of the old bandstand','https://mareometro.blogspot.com/2013/03/el-segundo-kiosko-de-la-plaza-antecesor.html'],
 ['Santa María',-184,306,45,'The church stands above the medieval streets. Nearby, the Salazar tower had already been remodelled as a residence by 1900.',[-73,54,225,-2.15],
  'Church precinct on the harbour chart',harbourChart],
 ['Playa del Salto',-142,-321,81,'Skim over the swimmers towards the striped cabins. Above them, El Salto has an octagonal lantern and an arched porch. Look to the right for the three-sided bay of El Saltillo.',[-89,8,-357,-2.04],
  'Beach photograph, 1900 · AL0014/0130',shorePhotos],
 ['Muelle de Hierro',-80,-655,105,'Evaristo de Churruca’s long pier helped ships cross the shifting sandbar at the mouth of the Nervión. Follow it out to the beacon.',[-16,38,-500,-.38],
  'Pier photograph, 1900 · AL0014/0131',shorePhotos],
 ['Estación de Portugalete',-86,198,45,'Look for the clock above the station roof. In 1900 the line from Bilbao ended beside the square. Follow the tracks upriver along Muelle Viejo.',[-52,20,144,-2.57],
  'Gustavo Gillman’s photograph, 1902','https://mareometro.blogspot.com/2013/11/ria-y-estacion-del-ferrocarril-1902-de.html'],
 ['Palacio de Epalza',-108,-84,49,'The chapel sits between two wings of the palace in the fourth waterfront block. Fly over the roof to see the footbridge to the garden across the lane.',[-19,24,-69,-1.41],
  'Photographs of the five blocks','https://mareometro.blogspot.com/2014/01/el-primer-ensanche-del-muelle-nuevo.html'],
 ['Casco Viejo',-197,195,39,'Three narrow streets climb inland at an angle to the quays. Look down between the tiled roofs to spot the short passages linking them.',[-135,36,160,-2.073],
  'Harbour chart, late 19th century',harbourChart],
 ['Las Arenas',133,-94,55,'Amado de Lázaro’s 1863 plan divided most blocks into two or four lots. Follow the tree-lined avenues past the villas and orchards, then turn towards the beach for Villa ABCD and the former baths.',[48,51,-150,2.12],
  'Getxo’s historic villas · illustrated guide (PDF)','https://turismo.euskadi.eus/contenidos/d_destinos_turisticos/0000208826_d6_rec_turismo/es_208826/adjuntos/GrandesvillasdesdeMonumentoaChurruca3.pdf#page=6'],
 ['Torre de Salazar',-186,241,31,'Find the arches and glazed galleries beside Santa María. By 1900 a mansion enclosed the medieval tower. The Caminillo wound down from the arch beneath the house to Muelle Viejo.',[-122,39,219,-1.93],
  'The arch photographed by Luis Burgos, 1930','https://mareometro.blogspot.com/2024/12/portugalete-anos-30-fotos-de-luis-burgos.html','salazar'],
 ['Convento de Santa Clara',-266,53,44,'Look for the double bell gable and cloister above the gardens of Muelle Nuevo. The Poor Clares lived here from 1614. Orchard trees and vegetable beds fill the walled grounds.',[-196,37,48,-1.8],
  'Municipal heritage guide, page 26 (PDF)','https://portugalete700.eus/wp-content/uploads/2021/03/PATRIMONIO-DE-PORTUGALETE-ayuntamiento.pdf#page=26','santa-clara'],
 ['Plazuela del Cristo',-310,256,34,'The chapel is on the left and Palacio de Mier on the right. Beyond the square, look for El Cuartelón on the road to Santurce and Casa Vicuña up the Ojillo. The chapel façade is conjectural.',[-326,57,309,.36],
  'Four buildings on the 1891 municipal plan','https://mareometro.blogspot.com/2013/07/la-plaza-del-cristo-en-la-entrada-del_9.html','cristo'],
 ['Torre del Piloto Mayor',-90,-188,24,'The round pilot station and its wooden gallery stand beside the green Mareómetro at the start of the iron pier. The dial showed the tide. Look out to La Punta for the later signal mast.',[-60,13,-159,-.806],
  'Pilot tower photographed in 1882','https://mareometro.blogspot.com/2013/03/la-torre-del-piloto-mayor-de-la-barra.html','piloto'],
 ['Faro de la Punta',-80,-838,26,'At the seaward end of the pier, four lamps and a disc signalled conditions at the sandbar. The game shortens the pier and shows the signals in a fixed position.',[-46,15,-815,-.98],
  'Beacon and signal diagrams, 1900','https://mareometro.blogspot.com/2011/05/el-faro-de-la-punta-y-las-senales-del.html','punta'],
 ['Los Hoyos',-1055,-561,54,'Eight caseríos made up this cattle farming district. Look for three farmhouses at the head of the meadow and milk churns by the gate. The farm locations are approximate.',[-1022,107,-484,-.404],'Farms of Los Hoyos · photographs and 1897 record','https://mareometro.blogspot.com/2013/07/el-barrio-de-los-hoyos-hace-un-siglo.html','hoyos'],
 ['Azeta',-246,868,95,'Follow the tram road past the workers’ houses, school and washhouse. Downhill, look for John Browne’s villa above the Galdames ore railway.',[-75,72,952,-1.12],'Azeta in 1891 · Hauser and Menet','https://mareometro.blogspot.com/2015/05/portugalete-en-los-ultimos-anos-del_13.html','azeta'],
 ['Lexarza · Palacio de los Perros',-244,-332,38,'Fly past the chapel and the hexagonal tea house. Two stone dogs guard the uphill entrance to the Martínez de las Rivas estate.',[-186,43,-298,-1.04],'Lexarza · palace photographs and history','https://mareometro.blogspot.com/2013/12/el-palacio-de-los-perros-de-martinez.html','lexarza'],
 ['Miraflores · Peñota',-399,-556,33,'Look for the mansard roof and two projecting bays of Juan Bailey’s estate, later called Mugakoa. The design dates to about 1895. Its completion by 1900 is uncertain.',[-351,54,-537,-1.18],'Miraflores · later photographs and estate history','https://mareometro.blogspot.com/2026/09/el-desaparecido-palacio-de-mugakoa-en.html','miraflores'],
 ['Chalet de Mazas',-302,-667,27,'The red tower stands just across the Peñota boundary in Santurtzi. Follow the old cliff walk back towards El Saltillo and the beach.',[-262,32,-642,-1.04],'Shoreline plan and photographs · El Salto','https://mareometro.blogspot.com/2010/02/la-playa-del-salto-en-1900.html','mazas']
]
let found=new Set()
try{found=new Set(JSON.parse(localStorage.pt1900||'[]').filter(i=>points[i]))}catch{}
function entries(){
 $('#count').textContent=found.size+'/'+points.length
 $('#progress').textContent=found.size===points.length?'You’ve visited all the landmarks. Return to any of them for another flight.':found.size+' of '+points.length+' landmarks visited. Fly near each one to record it here, or choose a starting point below.'
 $('#entries').innerHTML=points.map(([name,x,z,r,text,,label,url],i)=>'<section class="entry '+(found.has(i)?'seen':'')+'"><div><svg aria-label="'+(found.has(i)?'Visited':'Unvisited')+'"><use href="#pin"/></svg><h3>'+name+'</h3><button data-id="'+i+'" class="visit">Fly here</button></div><p>'+text+'</p><a target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+' <span aria-hidden="true">↗</span></a></section>').join('')
}
entries()
let eye=false,mode='start', keys={}, finger=null, flapId=null, dx=0,dy=0
let time=0, last=0, yaw=0, bank=0,pitch=0, speed=14, wing=0, ferryX=0, turnHome=false,  viewPitch=0, sound=null,toastTimer
const pos=new T.Vector3(), stick=$('#stick')
function setCamera(on){
 eye=on;$('#eye').setAttribute('aria-pressed',String(on))
 $('#eye').setAttribute('aria-label',on?'Switch to chase camera':'Switch to first person')
}
$('#eye').onclick=e=>{e.currentTarget.blur();setCamera(!eye)}
function spawn([x,y,z,a]){
 setCamera(false)
 pos.set(x,y,z);yaw=a;pitch=bank=wing=0;speed=14;turnHome=false;viewPitch=y<9?.015:-.165
}
// Start at the requested landmark while preserving the normal restart point.
const requested=new URLSearchParams(location.search).get('view')
const destination=requested&&points.find(p=>p[8]===requested)
spawn(destination?destination[5]:preview)
if(destination)$('#placeName').textContent=destination[0]
function restart(){
 $('#placeName').textContent=''
 spawn(preview)
 setMode('start')
}
function message(str){
 $('#toast').textContent=str;$('#toast').classList.add('show');clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3100)
}
function clear(){
 keys={};dx=dy=0;finger=flapId=null;stick.style.display='none'
}
function setMode(m){
 mode=m;document.body.dataset.mode=m;clear();document.activeElement?.blur()
 $('#go span').textContent=m==='pause'?'Resume flight':'Take flight'
 $('#toast').classList.remove('show');if(sound)sound.level(m==='fly'?speed:0)
 last=performance.now()
}
go.onclick=()=>{go.blur();setMode('fly')}
$('#home').onclick=restart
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
 if(journal.open)return
 if((e.key==='Enter'||e.key===' ')&&document.activeElement?.tagName==='BUTTON')return
 if(e.code==='KeyC'&&mode==='fly'&&!e.repeat){setCamera(!eye);return}
 if(e.code==='Escape'||e.code==='KeyP'){if(mode!=='start'&&!e.repeat)setMode(mode==='fly'?'pause':'fly');return}
 if(e.code==='KeyR'){restart();return}
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS','Space','Enter'].includes(e.code)){
  e.preventDefault();if(mode!=='fly'&&!go.disabled)setMode('fly')
  keys[e.code]=true
 }
})
addEventListener('keyup',e=>delete keys[e.code])
addEventListener('blur',()=>{clear();if(mode==='fly'&&!journal.open)setMode('pause')})
canvas.onpointerdown=e=>{
 if(mode!=='fly'||finger)return
 finger={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)
 stick.style.cssText='display:flex;left:'+e.clientX+'px;top:'+e.clientY+'px'
}
canvas.onpointermove=e=>{
 if(e.pointerId!==finger?.id)return
 dx=clamp((e.clientX-finger.x)/65,-1,1);dy=clamp((finger.y-e.clientY)/65,-1,1)
 stick.firstElementChild.style.transform='translate('+dx*34+'px,'+(-dy*34)+'px)'
}
$('#flap').onpointerdown=e=>{flapId=e.pointerId;e.currentTarget.setPointerCapture(flapId)}
function release(e){
 if(e.pointerId===finger?.id){finger=null;dx=dy=0;stick.style.display='none';stick.firstElementChild.style.transform=''}
 if(e.pointerId===flapId)flapId=null
}
addEventListener('pointerup',release);addEventListener('pointercancel',release)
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
 $('#sound').setAttribute('aria-label',sound.enabled?'Turn sound off':'Turn sound on')
}
function floorAt(x,z,y){
 let h=max(ground(x,z),0)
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
function flightLimit(x,z){
 const u=Math.abs((x+268)/870),v=Math.abs((z-100)/1023)
 return Math.pow(u**12+v**12,1/12)
}
function fly(dt){
 let turn=clamp(dx+Number(!!(keys.ArrowRight||keys.KeyD))-Number(!!(keys.ArrowLeft||keys.KeyA)),-1,1)
 const rise=clamp(dy+Number(!!(keys.ArrowUp||keys.KeyW))-Number(!!(keys.ArrowDown||keys.KeyS)),-1,1)
 const boost=keys.Space||flapId!==null
 // Include the entire approach to Los Hoyos and the Burceña road to Azeta.
 // The rounded corners turn the gull back before it leaves detailed terrain.
 const dist=flightLimit(pos.x,pos.z)
 if(!turnHome && dist>1){turnHome=true;message('Turning back towards the estuary')}
 if(turnHome){
  const angle=atan2(-pos.x,pos.z+112)-yaw
  turn=clamp(atan2(sin(angle),cos(angle))*2,-1,1)
  if(dist<.91)turnHome=false
 }
 bank+=(turn*.93-bank)*(1-exp(-5.6*dt))
 yaw+=bank*dt*(1.11-speed*.011)
 speed+=((boost?23:14)-pitch*9-speed)*(1-exp(-1.4*dt))
 const vx=sin(yaw),vz=-cos(yaw)
 let needed=-20
 for(let k=1;k<=8;k++){
  const x=pos.x+vx*k*2.5,z=pos.z+vz*k*2.5
  needed=max(needed,(floorAt(x,z,pos.y)+2.6-pos.y)/(2.5*k))
 }
 const climb=max(rise*.77,min(1.55,needed))
 pitch+=(clamp(climb,-.8,.88)-pitch)*(1-exp(-4*dt))
 const step=dt*speed*cos(pitch)
 pos.x+=vx*step;pos.z+=vz*step
 let top=165
 if(abs(pos.x)<76&&abs(pos.z)<10&&pos.y<=42)top=41
 pos.y=max(floorAt(pos.x,pos.z,pos.y)+1.65,min(top,pos.y+dt*speed*max(sin(pitch),min(1.9,needed))))
 wing+=((boost?.95:climb>.1?.74:0)-wing)*(1-exp(-5*dt))
 viewPitch+=(.015-.18*clamp((pos.y-3)/28,0,1)+pitch*.57-viewPitch)*(1-exp(-3.8*dt))
}
function view(t){
 const a=yaw+(mode==='start'?sin(t*.115)*.008:0)
 const p=viewPitch, ratio=innerWidth/innerHeight
 camera.aspect=ratio;camera.fov=clamp(55+max(0,1.32-ratio)*31+(speed-14)*.43,47,86)
 camera.updateProjectionMatrix()
 const f=Math.tan(camera.fov*Math.PI/360)
 const dist=max(4.45,2.32/(2*f*ratio*.43))
 const tilt=p-Math.atan(f*(mode==='start'?.292:.276))
 const h=mode==='start'?sin(t*1.2)*.09:0
 const v=dist*cos(tilt)
 camera.position.set(pos.x-sin(a)*v,pos.y-dist*sin(tilt)+h,pos.z+cos(a)*v)
 camera.rotation.set(p,-a,-bank*.19,'YXZ')
 if(eye){
  camera.position.copy(pos);camera.position.y+=.12+sin(t*15.9)*wing*.025
  camera.rotation.set(p+pitch*.26,-a,-bank*.53,'YXZ')
 }
 camera.updateMatrixWorld()
 gull.model.traverse(o=>{if(o.isMesh)o.visible=!eye})
 gull.model.position.copy(pos);gull.model.position.y+=h
 gull.model.rotation.set(pitch*.83,-a,-bank+(mode==='start'?sin(t*.84)*.07:0),'YXZ')
 gull.update(t,mode==='start'?max(0,sin(t*1.22)-.78)*1.9:wing,-bank,pitch)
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
  // The long, narrow beach ends below the Abaro gardens.
  const westScale=name==='Playa del Salto'&&pos.x<x?1.95:1
  if(found.has(i)||hypot((pos.x-x)*westScale,pos.z-z)>r)continue
  found.add(i);entries();message(name+'  ·  '+(found.size===points.length?'All landmarks visited':found.size+' of '+points.length+' visited'))
  sound?.chime();try{localStorage.pt1900=JSON.stringify([...found])}catch{}
 }
}
const gpu=location.hash!=='#software'&&!!canvas.getContext('webgl2',{antialias:true,powerPreference:'high-performance',alpha:false})
await skyPhoto.decode()
ships(0);ferryX=ferry(0);view(0)
let render
if(gpu){
 const fallback=()=>{history.replaceState(null,'','#software');location.reload()}
 canvas.addEventListener('webglcontextlost',fallback,{once:true})
 try{const draw=sky(scene,camera,canvas,skyPhoto,fallback);render=(t,b)=>{try{draw(t,b)}catch(e){console.warn(e);fallback()}}}catch(e){console.warn(e);fallback()}
}else render=(await import('./software.js')).software(canvas,scene,camera,gull.model,skyPhoto)
let frame=0,oldH=0,oldW=0,lastMode
function loop(now){
 requestAnimationFrame(loop)
 if((journal.open||mode==='pause')&&mode===lastMode&&innerWidth===oldW&&innerHeight===oldH)return
 lastMode=mode
 oldH=innerHeight;oldW=innerWidth
 let dt=clamp((now-last)*.001,0,.125);last=now
 time+=dt
 ferryX=ferry(time);ships(time)
 if(mode==='fly'){
  while(dt>.016){fly(.016);dt-=.016}
  fly(dt);discover()
  $('#alt').textContent=Math.round(pos.y);$('#speed').textContent=Math.round(speed*3.6)
  if(frame%5===0)sound?.level(speed)
  chart()
 }
 view(time);render(time,mode==='fly');frame++
}
loop(performance.now());$('#loading').remove();go.disabled=false;setMode('start')
