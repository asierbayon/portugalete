import assert from 'node:assert/strict'
import {Matrix4,Scene,Vector3} from '../dist/three.js'
import {tramSpec} from '../dist/traffic.js'
import {tramway} from '../dist/tramway.js'
import {animate} from '../dist/motion.js'
import {ground,terrain} from '../dist/terrain.js'
import {landmarks} from '../dist/landmarks.js'
import {town} from '../dist/town.js'
import {walkingSurface} from '../dist/walking.js'
import {sardineras} from '../dist/sardineras.js'

// Match the street triangles, including private drives across the tracks.
const gradient=()=>({addColorStop(){}})
const brush=new Proxy({createLinearGradient:gradient,createRadialGradient:gradient,
  createImageData:()=>({data:new Uint8ClampedArray(0)}),
  getImageData:()=>({data:new Uint8ClampedArray(0)})
},{get:(g,key)=>g[key]??(()=>{})})
globalThis.document={createElement:()=>({getContext:()=>brush})}
const map=new Scene(),solids=[]
function obstacle(x,z,w,d,y,a=0){
  solids.push({x,z,w,d,y,c:Math.cos(a),s:Math.sin(a)})
}
terrain(map,obstacle)
town(map,ground,obstacle)
landmarks(map,ground,obstacle)
const floor=map.children.filter(m=>m.name==='Town paving'||m.userData.walkway)
  .reduce((height,mesh)=>walkingSurface(mesh,height),ground)
sardineras(map,floor,obstacle)
const scene=new Scene()
const {trams,routes,half}=tramway(scene,(x,z,w,...rest)=>{
  if(w<1)obstacle(x,z,w,...rest)
},floor)
const {abs,hypot}=Math
// Vines, shrubs and tree crowns use instanced icosahedra. They aren't
// registered as solid obstacles, so check their horizontal extent too.
const matrix=new Matrix4(),scale=new Vector3()
for(const mesh of map.children){
  if(!mesh.isInstancedMesh||mesh.geometry.type!=='IcosahedronGeometry')continue
  mesh.geometry.computeBoundingSphere()
  for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,matrix)
    const x=matrix.elements[12],z=matrix.elements[14]
    scale.setFromMatrixScale(matrix)
    const margin=1.65+mesh.geometry.boundingSphere.radius*Math.max(scale.x,scale.z)
    for(const track of routes)for(const p of track){
      if(abs(p.z-z)>margin)continue
      assert.ok(hypot(p.x-x,p.z-z)>margin,'vegetación en la vía en '+[x,z])
    }
  }
}
// Previously a seam in the two long streets under the tram dropped
// straight to the terrain between the two halves of the pavement.
for(const [x,z] of [[-404.381526,-770.465864],[-618.51,-1095.3925]])
  assert.ok(floor(x,z)>ground(x,z)+.15)
for(const track of routes){
  let previous
  for(const p of track){
    const {x,y,z,c,s,left:[a,h,b],right:[u,v,w]}=p
    assert.ok(abs(hypot(u-a,w-b)-tramSpec.gauge)<.0001)
    assert.ok(h>ground(a,b)&&v>ground(u,w))
    if(previous){
      const step=p.d-previous.d
      assert.ok(step>0&&step<1.15)
      assert.ok(abs(y-previous.y)<.23*step,'desnivel del tranvía en '+[x,z])
    }
    previous=p
    for(const offset of [-1.36,0,1.36]){
      const X=x+c*offset,Z=z-s*offset
      const hit=solids.find(b=>b.y>y+.23&&
        abs((X-b.x)*b.c-(Z-b.z)*b.s)<b.w/2+.1&&
        abs((X-b.x)*b.s+(Z-b.z)*b.c)<b.d/2+.1)
      assert.ok(!hit,'gálibo en '+[X,Z])
    }
  }
}
// A full out-and-back movement. When the cars meet, project one
// footprint onto the other's axes to check body clearance.
const meets=new Set(),endpoints=trams.map(()=>new Set())
for(let j=0;j<=8400;j++){
  animate(scene,j*2*half/8400)
  const [a,b]=trams,dx=a.x-b.x,dz=a.z-b.z
  for(const [i,car] of trams.entries()){
    assert.ok(Number.isFinite(car.x+car.y+car.z+car.yaw))
    if(!car.pace)endpoints[i].add(car.z<0?'Santurce':'Azeta')
  }
  if(hypot(dx,dz)<8){
    const c=Math.cos(a.yaw),s=Math.sin(a.yaw)
    assert.ok(abs(dx*c-dz*s)>2.5,'separación en el cambio')
    meets.add(a.z<0?'Santurce':'Azeta')
  }
}
for(const visited of [meets,...endpoints])assert.equal(visited.size,2)
console.log('Continuidad de los carriles, cruce de los dos tranvías y paradas en ambos extremos verificados.')
