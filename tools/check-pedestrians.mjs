import assert from 'node:assert/strict'
import {Scene,PerspectiveCamera,Matrix4,Vector3} from '../dist/three.js'
import {tramway} from '../dist/tramway.js'
import {tramX} from '../dist/azeta.js'
import {ground,terrain} from '../dist/terrain.js'
import {town} from '../dist/town.js'
import {landmarks} from '../dist/landmarks.js'
import {walkingSurface} from '../dist/walking.js'
import {sardineras} from '../dist/sardineras.js'
import {districts} from '../dist/footpaths.js'
import {pedestrians} from '../dist/pedestrians.js'

const gradient=()=>({addColorStop(){}})
const brush=new Proxy({
  createLinearGradient:gradient,createRadialGradient:gradient,
  createImageData:()=>({data:new Uint8ClampedArray(0)}),
  getImageData:()=>({data:new Uint8ClampedArray(0)})
},{get:(g,key)=>g[key]??(()=>{})})
globalThis.document={createElement:()=>({getContext:()=>brush})}
const map=new Scene(),bodies=[]
function obstacle(x,z,w,d,y,a=0){
  bodies.push({x,z,w,d,y,c:Math.cos(a),s:Math.sin(a)})
}
terrain(map,obstacle)
town(map,ground,obstacle)
landmarks(map,ground,obstacle)
const surface=map.children.filter(m=>m.name==='Town paving'||m.userData.walkway)
  .reduce((height,mesh)=>walkingSurface(mesh,height),ground)
sardineras(map,surface,obstacle)
// Include the overhead line supports in the static collision check. Test
// pedestrians against both full paths rather than the initial car positions.
const {routes}=tramway(new Scene(),(x,z,w,...rest)=>{
  if(w<1)obstacle(x,z,w,...rest)
},surface)
const rails=new Map()
for(const path of routes)for(let j=1;j<path.length;j++){
  const a=path[j-1],b=path[j]
  for(let k=Math.floor(b.z-2);k<=Math.floor(a.z+2);k++){
    if(!rails.has(k))rails.set(k,[])
    rails.get(k).push([a.x,a.z,b.x-a.x,b.z-a.z])
  }
}
// The platforms and Getxo carriageways are instanced boxes. Check each
// fixed height against the actual top face, including the rotated crossings.
const slabs=[],matrix=new Matrix4(),point=new Vector3()
for(const m of map.children){
  if(!m.isInstancedMesh||!['Las Arenas streets','Bilbao–Portugalete • passenger terminus'].includes(m.name))continue
  for(let i=0;i<m.count;i++){
    m.getMatrixAt(i,matrix)
    if(Math.abs(matrix.elements[5]/2+matrix.elements[13]-3.725)<.001||m.name==='Las Arenas streets')
      slabs.push(matrix.clone().invert())
  }
}
function supported(x,y,z){
  return slabs.some(inverse=>{
    point.set(x,y,z).applyMatrix4(inverse)
    return Math.abs(point.x)<=.5001&&Math.abs(point.z)<=.5001&&Math.abs(point.y-.5)<.001
  })
}
const scene=new Scene(),camera=new PerspectiveCamera(55,1,.36,24000)
const show=pedestrians(scene,surface)
let total=0
const errors=[],tracks=[]
for(const [name,paths] of Object.entries(districts)){
  for(const {from:[x,z],to:[u,v],roles,talking,level,lift,tramRoad} of paths){
    const length=Math.hypot(u-x,v-z),n=Math.ceil(length/.35)
    for(const i of roles.keys()){
      total++
      const side=talking?0:(i-(roles.length-1)/2)*1.16
      // Compare complete paths, including both lanes of a pair. This
      // stays valid regardless of the phase of either return journey.
      const a=x+side*(v-z)/length,b=z-side*(u-x)/length
      let last
      for(let j=0;j<=n;j++){
        const X=a+(u-x)*j/n,Z=b+(v-z)*j/n
        if(tramRoad){
          const slope=(tramX(Z+1)-tramX(Z-1))/2
          const clearance=Math.abs(X-tramX(Z))/Math.hypot(1,slope)
          assert.ok(clearance>1.7&&clearance<4.2,'margen del tranvía en '+[X,Z])
        }
        for(const [x,z,u,v] of rails.get(Math.floor(Z))??[]){
          const t=Math.min(1,Math.max(0,((X-x)*u+(Z-z)*v)/(u*u+v*v)))
          assert.ok(Math.hypot(X-x-u*t,Z-z-v*t)>1.69,'peatón en la vía en '+[X,Z])
        }
        for(const p of tracks){
          const dx=X-p.a,dz=Z-p.b
          if(Math.abs(dx)>Math.abs(p.u)+1||Math.abs(dz)>Math.abs(p.v)+1)continue
          const t=Math.max(0,Math.min(1,(dx*p.u+dz*p.v)/(p.u*p.u+p.v*p.v)))
          assert.ok(Math.hypot(dx-t*p.u,dz-t*p.v)>.85,'rutas superpuestas en '+[X,Z])
        }
        const y=level??surface(X,Z)+(lift??0)
        const hit=bodies.find(b=>b.y>y+.24&&
          Math.abs((X-b.x)*b.c-(Z-b.z)*b.s)<b.w/2+.35&&
          Math.abs((X-b.x)*b.s+(Z-b.z)*b.c)<b.d/2+.35)
        if(level)assert.ok(supported(X,y,Z),name+' fuera de la plataforma en '+[X,y,Z])
        if(hit||y<1||(lift!==0&&y-ground(X,Z)<.015)||Math.abs(last-y)>.175){
          errors.push({name,from:[x,z],i,point:[X,y,Z],lift:y-ground(X,Z),step:last-y,hit})
          break
        }
        last=y
      }
      if(!talking||i===1)tracks.push({a,b,u:u-x,v:v-z})
    }
  }
  const meshes=scene.children.filter(m=>m.name===name+' • peatones')
  assert.ok(meshes.length>0)
  const [x,z]=paths[0].from
  camera.position.set(x,surface(x,z)+6,z+10)
  camera.lookAt(x,surface(x,z),z)
  camera.updateMatrixWorld()
  show(0,camera)
  const snapshot=()=>meshes.map(m=>m.instanceMatrix.array.slice())
  const start=snapshot()
  show(4,camera)
  assert.notDeepEqual(snapshot(),start)
  for(const mesh of meshes){
    assert.ok(mesh.visible&&mesh.userData.moving&&!mesh.castShadow)
    assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
  }
  const away=snapshot()
  camera.position.set(5000,100,5000)
  camera.updateMatrixWorld()
  show(50,camera)
  assert.ok(meshes.every(m=>!m.visible))
  assert.deepEqual(snapshot(),away)
  camera.position.set(x,surface(x,z)+6,z+10)
  camera.updateMatrixWorld()
  show(0,camera)
  assert.deepEqual(snapshot(),start)
}
assert.deepEqual(errors,[])
console.log(total,'peatones en',Object.keys(districts).length,'zonas')
