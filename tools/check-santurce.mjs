import {muskizWater} from '../dist/muskiz-plan.js'
// The plots are rotated. Check their real footprints, not world-axis boxes.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {Scene,Vector3,Raycaster,Matrix4} from '../dist/three.js'
import {ground,terrain} from '../dist/terrain.js'
import {walkingSurface} from '../dist/walking.js'
import {landmarks} from '../dist/landmarks.js'
import {launches} from '../dist/lanchas.js'
import {sardineras} from '../dist/sardineras.js'
import {animate} from '../dist/motion.js'
import {tide} from '../dist/weather.js'
import {bathers} from '../dist/bathers.js'
import {shoreline,quayLevel,villas,torre,torrePoint,isabelon,portPoint,portYaw} from '../dist/santurce-plan.js'
import {santurceStreets} from '../dist/santurce-streets.js'
import {marqueses,mac,ermita} from '../dist/mamariga.js'
import {parish} from '../dist/san-jorge.js'
import {dockBridge} from '../dist/docke.js'
import {slipHeight} from '../dist/santurce-quay.js'
import {huts,lisoHeight,pierEnd} from '../dist/lo-liso.js'
const {sin,cos,abs,hypot,atan2}=Math
const roads=[],houses=[]
function rect(x,z,d,w,a){
  return {x,z,d,w,axes:[[cos(a),-sin(a)],[sin(a),cos(a)]]}
}
function route(w,...points){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i]
    roads.push(rect((x+u)/2,(z+v)/2,w,hypot(u-x,v-z),atan2(u-x,v-z)))
  }
}
function separated(a,b){
  const radius=({axes:[[c,s]],d,w},x,z)=>(abs(c*x+s*z)*d+abs(c*z-s*x)*w)/2
  return [...a.axes,...b.axes].some(([u,v])=>
    abs(u*(a.x-b.x)+v*(a.z-b.z))>=radius(a,u,v)+radius(b,u,v)-.001)
}
const skip=()=>{}
santurceStreets({route,track:(points,w=1.74)=>route(w,...points),
  patch:skip,tile:skip,path:skip,boundary:skip,
  house(x,z,d,w,floors,style,tone,color,a=0){houses.push(rect(x,z,d,w,a))}
})
assert.ok(houses.length>=110)
const gardens=[torre,isabelon,marqueses,mac,ermita,...villas]
for(const {x,z,w,d,a} of gardens)houses.push(rect(x,z,w,d,a))
houses.push(rect(parish.x,parish.z,22.7,35.4,parish.a),rect(-690,-1250,10,15,.25))
for(const [i,a] of houses.entries()){
  for(const b of [...houses.slice(i+1),...roads])
    assert.ok(separated(a,b),'solar ocupado en '+[a.x,a.z,b.x,b.z])
  for(const s of [-1,1])for(const k of [-1,1]){
    const [[c,r]]=a.axes,x=a.x+c*a.d*.5*s-r*a.w*.5*k,z=a.z+r*a.d*.5*s+c*a.w*.5*k
    assert.ok(x<shoreline(z),'esquina sobre el agua en '+[x,z])
  }
}
const scene=new Scene(),bodies=[]
terrain(scene)
function obstacle(x,z,w,d,y,a=0,under=0){
  // Bound the three walking tests by the shore and the estate, while
  // retaining every rotated box that reaches across the boundary.
  const r=hypot(w/2+1.1,d/2+1.1)
  if(x+r>=-730&&x-r<=-499&&z+r>=-1390&&z-r<=-1200)
    bodies.push([x,z,w/2+1.1,d/2+1.1,y,cos(a),sin(a),under])
  return skip
}
landmarks(scene,ground,obstacle)
for(const {x,z,w,d,a} of gardens){
  const height=ground(x,z)
  assert.ok(scene.userData.perches.some(p=>hypot(p.x-x,p.z-z)<1&&p.y>height+8))
  for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
    assert.ok(abs(height-ground(x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v))<.23)
}
// The location is in the same frame as tools/relief.py. Compare the
// rendered door and plinth, not just two angles derived from the plan.
const east=(-3.0338076+3.01694)*111495*cos(43.3263141*Math.PI/180)
const north=(43.3296182-43.32301)*111100
const bearing=55.5*Math.PI/180
assert.ok(hypot(torre.x-east*sin(bearing)-north*cos(bearing),
  torre.z-east*cos(bearing)+north*sin(bearing))<1)
assert.ok(abs(hypot(torre.x-parish.x,torre.z-parish.z)-99)<3)
const doors=[],plinths=[],mx=new Matrix4()
for(const m of scene.children){
  if(m.name!=='Santurce • Palacio de Casa Torre'||m.geometry.type!=='BoxGeometry')continue
  for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,mx)
    const e=mx.elements,w=hypot(e[0],e[2]),d=hypot(e[8],e[10])
    if(abs(w-2.52)<.001&&abs(e[5]-3.78)<.001)doors.push([e[12],e[14],e[8]/d,e[10]/d])
    if(abs(w-1.26)<.001&&abs(d-1.24)<.001)plinths.push([e[12],e[14]])
  }
}
assert.equal(doors.length,3)
assert.equal(plinths.length,1)
const [doorX,doorZ,ux,uz]=doors.sort((a,b)=>a[0]-b[0])[1]
assert.ok(abs(145.5-atan2(ux,uz)*180/Math.PI-126)<1,'fachada sureste de Casa Torre')
assert.ok(hypot(doorX-torre.x-11*ux,doorZ-torre.z-11*uz)<.1)
const dx=plinths[0][0]-doorX,dz=plinths[0][1]-doorZ
assert.ok(abs(dx*uz-dz*ux)<.05&&abs(dx*ux+dz*uz-6.25)<.2,'estatua frente a la puerta')
const land=scene.getObjectByName('Portugalete and the western hills')
const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
for(const {x,z} of houses){
  ray.ray.origin.set(x,200,z)
  const hit=ray.intersectObject(land)[0]
  assert.ok(hit&&abs(hit.point.y-ground(x,z))<.003,'desnivel en '+[x,z])
}
const surfaceAt=scene.children.filter(m=>m.userData.walkway)
  .reduce((height,mesh)=>walkingSurface(mesh,height),ground)
assert.ok(abs(surfaceAt(...portPoint(41.4,15))-quayLevel-.178)<.001)
assert.equal(surfaceAt(...portPoint(11,18)),0,'dársena libre')
for(let v=.25;v<=29;v+=.25)
  assert.ok(abs(surfaceAt(...portPoint(30.7,v))-Math.max(0,slipHeight(v)))<.001,'cota de la rampa en '+v)

// Include the grounded launches and the fish sellers in the walking test.
launches(scene,obstacle)
sardineras(scene,surfaceAt,obstacle)
// Run the shipped walk logic down the full slip and back onto dry land.
const source=readFileSync(new URL('../dist/flight.js',import.meta.url),'utf8')
const section=(from,to)=>source.slice(source.indexOf(from),source.indexOf(to))
const pos=new Vector3()
const advance=runInNewContext(section('const {sin,cos','const skyPhoto')+
 section('function floorAt','function fly(dt)')+`
 let time,speed,stride=0,walkYaw=0,swimming=false
 let yaw
 const standingHeight=.32,pace=36,perch=null
 ;(t,forward,angle=atan2(-.45,-1),steps=2950)=>{
   time=t;yaw=angle
   for(let i=0;i<steps;i++)walk(.016,forward,0)
   return swimming
 }`,{pos,bodies,ground,surfaceAt,muskizWater,tide})
// Walk up between the lions, round the sculpture and back down.
function follow(u,v,U,V){
  const [x,z]=torrePoint(U,V),length=hypot(U-u,V-v)
  const a=atan2(x-pos.x,pos.z-z)
  assert.equal(advance(120,1,a,Math.round(length/(.016*1.45))),false)
  assert.ok(hypot(pos.x-x,pos.z-z)<.04,'escalinata interrumpida en '+[u,v,U,V])
}
const [tx,tz]=torrePoint(0,34.3)
pos.set(tx,surfaceAt(tx,tz)+.32,tz)
const approach=[[0,34.3],[0,29],[4.9,23],[4.3,17],[0,13.39]]
for(const route of [approach,[...approach].reverse()]){
  for(let j=1;j<route.length;j++)follow(...route[j-1],...route[j])
  if(route===approach)assert.ok(abs(pos.y-5.2)<.01)
}
console.log('Posición, orientación sureste, estatua central y acceso a pie de Casa Torre verificados.')
for(const t of [0,120]){
  const [x,z]=portPoint(30.7,0)
  pos.set(x,slipHeight(0)+.32,z)
  assert.equal(advance(t,1,Math.PI-portYaw,1400),true,'entrada al agua')
  assert.ok(hypot(pos.x-x,pos.z-z)>31)
  assert.equal(advance(t,-1,Math.PI-portYaw,1400),false,'salida del agua')
  assert.ok(hypot(pos.x-x,pos.z-z)<.01)
}
console.log('Calles, solares, desniveles y acceso a la rampa de Santurce en ambas mareas verificados.')

// Walk down from the square, across the opening and up the other steps.
// The very same crossing must also be open to a swimming bird underneath.
const {start,end,y:deckY}=dockBridge,mid=(start+end)*.5
for(const t of [0,120]){
  const [x,z]=portPoint(0,-1.45)
  pos.set(x,surfaceAt(x,z)+.32,z)
  advance(t,1,Math.PI-portYaw,1490)
  assert.ok(hypot(pos.x-x,pos.z-z)>34,'paso del Docke interrumpido en '+[pos.x,pos.z])
  advance(t,-1,Math.PI-portYaw,1490)
  assert.ok(hypot(pos.x-x,pos.z-z)<.01)
  const [a,b]=portPoint(-7,mid),[u,v]=portPoint(0,mid)
  assert.ok(abs(surfaceAt(u,v)-deckY)<.001)
  assert.equal(surfaceAt(u,v,tide(t)+.05),0)
  pos.set(a,tide(t)+.041,b)
  assert.ok(advance(t,1,portYaw,610))
  assert.ok(hypot(pos.x-a,pos.z-b)>14,'bocana del Docke cerrada')
}
console.log('El Docke a pie sobre la pasarela y a nado bajo el tablero, con ambas mareas.')

// From the cabin square out over the bathing rocks, then ashore again.
assert.equal(huts.length,6)
for(const [x,z] of huts){
  assert.ok(x<shoreline(z))
  assert.ok(scene.userData.perches.some(p=>hypot(p.x-x,p.z-z)<.02&&p.y>6.7))
}
const [X,Z]=pierEnd
assert.ok(abs(hypot(X+566.8,Z+1342)-50)<.01)
for(let i=0;i<=50;i++){
  const x=-566.8+(X+566.8)*i/50-1,z=-1342+(Z+1342)*i/50
  assert.ok(abs(surfaceAt(x,z)-3.544)<.002,'paso del muelle en '+i)
}
for(let x=-559;x<=-524;x+=.5)
  assert.ok(abs(surfaceAt(x,-1330)-lisoHeight(x))<.002,'acceso a Lo Liso en '+x)
for(const t of [0,120]){
  pos.set(-579,surfaceAt(-579,-1330)+.32,-1330)
  const steps=Math.round(67/(.016*1.45))
  assert.equal(advance(t,1,Math.PI/2,steps),true,'baño en Lo Liso')
  assert.ok(abs(pos.x+512)<.02)
  assert.equal(advance(t,-1,Math.PI/2,steps),false,'regreso a las casetas')
  assert.ok(abs(pos.x+579)<.02)
}
// Follow each swimmer through a tide cycle against the actual rock mesh.
const cove=new Scene(),swim=bathers(cove,ground,surfaceAt)
const spray=cove.children.find(m=>m.name.startsWith('Lo Liso')&&m.geometry.type==='OctahedronGeometry')
for(let t=0;t<=240;t+=.5){
  swim(t)
  const p=spray.instanceMatrix.array
  for(let i=12;i<p.length;i+=16)
    assert.ok(surfaceAt(p[i],p[i+2])<tide(t)+.01,'nadador en un escollo')
}
console.log('Casetas, acceso por el brazo de muelle y baños de Lo Liso en ambas mareas verificados.')

// Check the full rowing circuit and both extremes of the tide. Even the
// blades outside the hull should clear the moorings and the curve of the mole.
const boats=scene.children.filter(m=>m.name==='Santurce • Lanchas amarradas')
const crew=scene.getObjectByName('Santurce • Bogadores')
const oars=scene.children.find(m=>m.name==='Santurce • Tripulación y remos'&&m.geometry.type==='BoxGeometry')
assert.equal(boats.length,20)
assert.equal(scene.children.filter(m=>m.name==='Santurce • Lanchas varadas').length,7)
const matrix=new Matrix4(),tip=new Vector3()
let wet=false,dry=false
for(let k=0;k<=480;k++){
  const t=k/4
  animate(scene,t)
  for(const boat of [crew,...boats])for(const end of [-1,0,1]){
    tip.set(0,0,end*4.35).applyMatrix4(boat.matrix)
    assert.equal(surfaceAt(tip.x,tip.z),0,'lancha sobre tierra en '+[t,boat.name,boats.indexOf(boat),tip.x,tip.z])
  }
  let count=0
  for(let i=0;i<oars.count;i++){
    oars.getMatrixAt(i,matrix)
    const e=matrix.elements
    if(abs(hypot(e[0],e[1],e[2])-.196*1.04)>.001)continue
    count++
    tip.set(0,0,.5).applyMatrix4(matrix)
    assert.equal(surfaceAt(tip.x,tip.z),0,'remo sobre el muelle en '+[t,tip.x,tip.z])
    if(tip.y<tide(t)-.06)wet=true
    if(tip.y>tide(t)+.16)dry=true
    for(const boat of boats){
      const dx=tip.x-boat.position.x,dz=tip.z-boat.position.z,a=boat.rotation.y
      assert.ok(abs(dx*cos(a)-dz*sin(a))>1.18||abs(dx*sin(a)+dz*cos(a))>4.5,
        'remo en una lancha amarrada en '+[t,boats.indexOf(boat),tip.x,tip.z])
    }
  }
  assert.equal(count,6)
}
assert.ok(wet&&dry)
console.log('Calado de las lanchas, recorrido de los bogadores e inmersión de los remos verificados.')
