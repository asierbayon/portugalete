// Run the real district builders, including motion and collision footprints.
// Catch broken primitives before WebGL tries to compute their bounding spheres.
import assert from 'node:assert/strict'
import {Scene} from '../dist/three.js'
import {terrain,ground} from '../dist/terrain.js'
import {landmarks} from '../dist/landmarks.js'
import {walkingSurface} from '../dist/walking.js'
import {animate} from '../dist/motion.js'
import {points} from '../dist/guide.js'
import {townAt} from '../dist/santurce-plan.js'
import {muskizWater,stream} from '../dist/muskiz-plan.js'
import {quay,slip} from '../dist/zierbena-plan.js'

const scene=new Scene(),bodies=[]
terrain(scene)
landmarks(scene,ground,(x,z,w,d,y,a=0,under=0)=>{
  const body={x,z,w,d,y,a,under}
  bodies.push(body)
  return (x,z,y,a)=>Object.assign(body,{x,z,y,a})
})
const surface=scene.children.filter(m=>m.userData.walkway)
  .reduce((fn,m)=>walkingSurface(m,fn),ground)
const visited=new Set()
for(const m of scene.children){
  if(!m.geometry||visited.has(m.geometry))continue
  visited.add(m.geometry)
  for(const attr of Object.values(m.geometry.attributes))
    assert.ok(attr.array.every(Number.isFinite),m.name)
}
const ids=new Set()
for(const [name,x,z,r,,spawn,,source,id] of points.slice(45)){
  assert.ok(!ids.has(id)&&id&&source.startsWith('https://'),name)
  ids.add(id)
  const [u,h,v,yaw]=spawn
  assert.ok(spawn.every(Number.isFinite)&&h>surface(u,v,h),name+' · altura inicial')
  assert.equal(townAt(u,v),townAt(x,z),name)
  const length=Math.hypot(u-x,v-z)
  assert.ok(length>r&&Math.hypot(u+length*Math.sin(yaw)-x,v-length*Math.cos(yaw)-z)<r,name)
  for(const b of bodies){
    if(h>b.y||h+.35<b.under)continue
    const dx=u-b.x,dz=v-b.z,c=Math.cos(b.a),s=Math.sin(b.a)
    assert.ok(Math.abs(dx*c-dz*s)>b.w/2+1.1||Math.abs(dx*s+dz*c)>b.d/2+1.1,
      name+' · obstáculo inicial '+JSON.stringify(b))
  }
}
for(const t of [0,6,40,120]){
  animate(scene,t)
  for(const m of scene.children)if(m.isInstancedMesh)
    assert.ok(m.instanceMatrix.array.every(Number.isFinite)&&(!m.instanceColor||m.instanceColor.array.every(Number.isFinite)),m.name)
}
for(let v=0;v<=20;v+=.25)assert.ok(Math.abs(surface(...quay(-19,v))-slip(v))<.002)
const x=-8899+stream(28),z=-2627+28
assert.ok(surface(x,z,32.4)<muskizWater(x,z))
assert.ok(surface(x,z,36)>muskizWater(x,z))
console.log(ids.size+' destinos nuevos, geometría, accesos, rampa y puente del Barbadún verificados.')
