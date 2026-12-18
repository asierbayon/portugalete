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
import {shoreline,quayLevel,villas} from '../dist/santurce-plan.js'
import {santurceStreets} from '../dist/santurce-streets.js'
import {torre,marqueses,mac,ermita} from '../dist/mamariga.js'
import {slipHeight} from '../dist/santurce-quay.js'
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
const gardens=[torre,marqueses,mac,ermita,...villas]
for(const {x,z,w,d,a} of gardens)houses.push(rect(x,z,w,d,a))
houses.push(rect(-663,-1293,22.7,35.4,.69),rect(-690,-1250,10,15,.25))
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
function obstacle(x,z,w,d,y,a=0){
  bodies.push([x,z,w/2+1.1,d/2+1.1,y,cos(a),sin(a)])
  return skip
}
landmarks(scene,ground,obstacle)
for(const {x,z,w,d,a} of gardens){
  const height=ground(x,z)
  assert.ok(scene.userData.perches.some(p=>hypot(p.x-x,p.z-z)<1&&p.y>height+8))
  for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
    assert.ok(abs(height-ground(x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v))<.23)
}
const land=scene.getObjectByName('Portugalete and the western hills')
const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
for(const {x,z} of houses){
  ray.ray.origin.set(x,200,z)
  const hit=ray.intersectObject(land)[0]
  assert.ok(hit&&abs(hit.point.y-ground(x,z))<.003,'desnivel en '+[x,z])
}
const surfaceAt=scene.children.filter(m=>m.userData.walkway)
  .reduce((height,mesh)=>walkingSurface(mesh,height),ground)
assert.ok(abs(surfaceAt(-568,-1236)-quayLevel-.178)<.001)
assert.equal(surfaceAt(-592,-1241),0,'dársena libre')
for(let z=-1273;z<=-1216;z++)
  assert.ok(abs(surfaceAt(-611-.45*(z+1274),z)-slipHeight(z))<.001,'cota de la rampa en '+z)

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
 const yaw=atan2(-.45,-1),standingHeight=.32,pace=36,perch=null
 ;(t,forward)=>{
   time=t
   for(let i=0;i<2950;i++)walk(.016,forward,0)
   return swimming
 }`,{pos,bodies,ground,surfaceAt,tide})
for(const t of [0,120]){
  pos.set(-609.5,slipHeight(-1274)+.32,-1274)
  assert.equal(advance(t,1),true,'entrada al agua')
  assert.ok(pos.z> -1212)
  assert.equal(advance(t,-1),false,'salida del agua')
  assert.ok(abs(pos.z+1274)<.01)
}
console.log('Calles, solares, desniveles y acceso a la rampa de Santurce en ambas mareas verificados.')

// Check the full rowing circuit and both extremes of the tide. Even the
// blades outside the hull should clear the moorings and the curve of the mole.
const boats=scene.children.filter(m=>m.name==='Santurce • Lanchas amarradas')
const crew=scene.getObjectByName('Santurce • Bogadores')
const oars=scene.children.find(m=>m.name==='Santurce • Tripulación y remos'&&m.geometry.type==='BoxGeometry')
assert.equal(boats.length,10)
const matrix=new Matrix4(),tip=new Vector3()
let wet=false,dry=false
for(let k=0;k<=480;k++){
  const t=k/4
  animate(scene,t)
  for(const boat of [crew,...boats])for(const end of [-1,0,1]){
    tip.set(0,0,end*4.35).applyMatrix4(boat.matrix)
    assert.equal(surfaceAt(tip.x,tip.z),0,'lancha sobre tierra')
  }
  let count=0
  for(let i=0;i<oars.count;i++){
    oars.getMatrixAt(i,matrix)
    const e=matrix.elements
    if(abs(hypot(e[0],e[1],e[2])-.196*1.04)>.001)continue
    count++
    tip.set(0,0,.5).applyMatrix4(matrix)
    assert.equal(surfaceAt(tip.x,tip.z),0,'remo sobre el muelle')
    if(tip.y<tide(t)-.06)wet=true
    if(tip.y>tide(t)+.16)dry=true
    for(const boat of boats){
      const dx=tip.x-boat.position.x,dz=tip.z-boat.position.z,a=boat.rotation.y
      assert.ok(abs(dx*cos(a)-dz*sin(a))>1.18||abs(dx*sin(a)+dz*cos(a))>4.5,
        'remo en una lancha amarrada')
    }
  }
  assert.equal(count,6)
}
assert.ok(wet&&dry)
console.log('Calado de las lanchas, recorrido de los bogadores e inmersión de los remos verificados.')
