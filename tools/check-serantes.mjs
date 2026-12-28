import {muskizWater} from '../dist/muskiz-plan.js'
// Verify the terrain that actually gets rendered, independently of ground().
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {tracks,nearTrail} from '../dist/serantes-paths.js'
import {llanoPoint,fortPoint,magazinePoint,towerPoint} from '../dist/serantes-plan.js'
import {walkingSurface} from '../dist/walking.js'
import {Raycaster,Scene,Vector3} from '../dist/three.js'
import {terrain,ground} from '../dist/terrain.js'
import {landmarks} from '../dist/landmarks.js'
const scene=new Scene(),bodies=[]
terrain(scene)
const patches=scene.children.filter(m=>m.name.startsWith('Serantes'))
const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0))
function check(x,z){
  ray.ray.origin.set(x,600,z)
  const hit=ray.intersectObjects(patches)[0]
  assert.ok(hit&&Math.abs(hit.point.y-ground(x,z))<.001,'desnivel en '+[x,z])
}
for(const [x,z,y] of [[-2335,-3121,451],[-2143,-2850,358],[-1509,-2071,245],[-1624,-2282,218]]){
  assert.equal(ground(x,z),y)
  for(let a=0;a<6.28;a+=.42)for(const r of y===218?[4,11,28,41]:[4,11,28,52,72,85])
    check(x+r*Math.cos(a),z+r*Math.sin(a))
}
// Spot checks in bridge metres, independent of the local rotations.
for(const [[x,z],u,v] of [[towerPoint(0,4.2),-2333.72,-3117],
  [magazinePoint(31,9),-1480,-2085],[fortPoint(-31.7,12.6),-2172,-2868],
  [fortPoint(42,-46),-2080,-2844]]){
  assert.ok(Math.hypot(x-u,z-v)<2,'alineación en '+[x,z])
}
assert.ok(ground(...fortPoint(1,61))<355,'foso excavado en la ladera')
assert.ok(Math.abs(ground(...fortPoint(1,50))-358)<.001)
assert.ok(Math.abs(ground(...fortPoint(1,67))-358)<.001)
const {showPasture}=landmarks(scene,ground,(...box)=>{bodies.push(box);return ()=>{}})
const perches=scene.userData.perches
for(const [x,z,y] of [[-2335,-3121,459],[-2143,-2850,364],[-1509,-2071,250.9],[-1624,-2282,218.2]]){
  const nearby=perches.filter(p=>Math.hypot(p.x-x,p.z-z)<37&&p.y>=y)
  assert.ok(nearby.length>=3,'posaderos en '+[x,z])
  for(const p of nearby){
    assert.ok(bodies.some(([x,z,w,d,y,a=0])=>{
      const dx=p.x-x,dz=p.z-z
      return Math.abs(p.y-y)<.3&&Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<w/2&&
        Math.abs(dx*Math.sin(a)+dz*Math.cos(a))<d/2
    }),'la cubierta debe impedir atravesar el edificio')
  }
}
console.log('Cotas, foso, colisiones y posaderos del Serantes verificados.')
// Walk over the ditch, under the gatehouse and into the courtyard.
const surfaceAt=scene.children.filter(m=>m.userData.walkway)
  .reduce((height,m)=>walkingSurface(m,height),ground)
// Walk down the middle of every switchback and every branch, using the
// same 1.1 m of wing clearance and 18 cm step as the flight controller.
const obstacles=bodies.filter(([x,z])=>x< -900&&z< -1670)
let distance=0
for(const {points} of tracks){
  let previous=surfaceAt(points[0].x,points[0].z)
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i]
    distance+=a.distanceTo(b)
    for(let j=1;j<=7;j++){
      const x=a.x+(b.x-a.x)*j/7,z=a.z+(b.z-a.z)*j/7
      const top=surfaceAt(x,z)
      assert.ok(Math.abs(top-previous)<.18,'escalón en '+[x,z])
      assert.ok(top>40&&top-ground(x,z)<.17,'apoyo del sendero en '+[x,z])
      previous=top
    }
    assert.ok(!obstacles.some(([x,z,w,d,y,a=0])=>{
      const dx=b.x-x,dz=b.z-z
      return y>previous+.01&&Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<w/2+1.1&&
        Math.abs(dx*Math.sin(a)+dz*Math.cos(a))<d/2+1.1
    }),'camino obstruido en '+[b.x,b.z])
  }
}
assert.ok(distance>3400)
for(const [x,z] of [magazinePoint(0,7),llanoPoint(-9,7.5),fortPoint(-46,12.6),towerPoint(0,8)]){
  assert.ok(surfaceAt(x,z)>ground(x,z)+.01,'ramal sin conectar en '+[x,z])
}
console.log(Math.round(distance),'metros de camino sin obstáculos entre Mamariga y la cumbre.')
// One box per hoof. Check the actual instance transforms against the
// rendered slope and keep a wing's clearance from the edges of the trails.
for(const [name,count] of [
  ['El Mazo • Caballos en el pasto',5],['El Llano • Vacas',6],
  ['Nueve Cruces • Ovejas',12],['Nueve Cruces • Caballos',4]
]){
  const herd=scene.children.filter(m=>m.name===name)
  const feet=herd.find(m=>m.geometry.type==='BoxGeometry')
  assert.equal(feet.count,4*count,name)
  const pose=()=>herd.map(m=>m.instanceMatrix.array.slice())
  const first=pose()
  const a=feet.instanceMatrix.array
  for(let i=0;i<a.length;i+=16){
    const x=a[i+12],y=a[i+13],z=a[i+14]
    assert.ok(Math.abs(y-a[i+5]/2-ground(x,z))<.025,'pezuña sin apoyo en '+[x,z])
    assert.ok(!nearTrail(x,z,1.1),'ganado en el sendero en '+[x,z])
  }
  const planted=a.slice()
  const camera={position:new Vector3(),zoom:1}
  showPasture(9,camera)
  assert.ok(herd.every(m=>!m.visible))
  assert.deepEqual(pose(),first)
  camera.position.fromArray(a,12)
  showPasture(9,camera)
  assert.ok(herd.every(m=>m.visible))
  assert.notDeepEqual(pose(),first)
  assert.deepEqual(a,planted)
  showPasture(0,camera)
  assert.deepEqual(pose(),first)
}
const source=readFileSync(new URL('../dist/flight.js',import.meta.url),'utf8')
const section=(from,to)=>source.slice(source.indexOf(from),source.indexOf(to))
const pos=new Vector3(),origin=fortPoint(-46,12.6),target=fortPoint(4,12.6)
pos.set(origin[0],surfaceAt(...origin)+.32,origin[1])
const {advance,floorAt}=runInNewContext(section('const {sin,cos','const skyPhoto')+
  section('function floorAt','function flyFor')+`
 let keys,time=0,speed=0,stride=0,walkYaw=0,swimming=false,grounded=true,perch=null
 let walkBlend=1,wing=0,pitch=0,bank=0,viewPitch=0
 const standingHeight=.32,pace=36,zoom=1,finger=null,dx=0,dy=0
 let yaw=atan2(target[0]-origin[0],origin[1]-target[1])
 ;({advance(input,n){
   keys=input
   for(let i=0;i<n;i++)fly(.01)
 },floorAt})`,{pos,origin,target,bodies:bodies.map(([x,z,w,d,h,a=0,b])=>
    [x,z,w/2+1.1,d/2+1.1,h,Math.cos(a),Math.sin(a),b]),surfaceAt,muskizWater,tide:()=>0})
advance({KeyW:true},Math.round(50/.0145))
assert.ok(Math.hypot(pos.x-target[0],pos.z-target[1])<.04,'paso bajo el cuerpo de guardia')
const door=fortPoint(-31.7,12.6)
pos.set(door[0],surfaceAt(...door)+.32,door[1])
advance({Space:true},80)
assert.ok(pos.y>360&&pos.y<360.3,'el arco debe limitar el ascenso')
assert.ok(floorAt(...door,370)>364,'cubierta del cuerpo de guardia')
advance({KeyW:true},86)
assert.ok(Math.hypot(pos.x-door[0],pos.z-door[1])>8,'salida en vuelo bajo')
advance({Space:true},65)
assert.ok(pos.y>366,'ascenso en el patio')
console.log('Pasarela, paso a pie bajo el arco y límites de vuelo del cuerpo de guardia verificados.')
