// Node geometry regression. Stub only the canvas used to paint materials.
import assert from 'node:assert/strict'
import {landmarks} from '../dist/landmarks.js'
import {Scene,Color,Box3,Matrix4,Raycaster,Vector3} from '../dist/three.js'
import {ground,terrain} from '../dist/terrain.js'
import {town} from '../dist/town.js'
const gradient=()=>({addColorStop(){}})
const brush=new Proxy({
  createLinearGradient:gradient,createRadialGradient:gradient,
  createImageData:()=>({data:new Uint8ClampedArray(0)}),
  getImageData:()=>({data:new Uint8ClampedArray(0)})
},{get:(g,key)=>g[key]??(()=>{})})
globalThis.document={createElement:()=>({getContext:()=>brush})}
const scene=new Scene()
terrain(scene)
town(scene,ground,()=>{})
const mesh=scene.getObjectByName('Town paving')
assert.ok(mesh)
const pos=mesh.geometry.attributes.position.array
const kerbRed=Math.fround(new Color(0x9a8268).r)
const colors=mesh.geometry.attributes.color.array
const triangles=[]
let below=0,bad=0,area=0
for(let i=0;i<pos.length;i+=9){
  const a=Array.from(pos.subarray(i,i+9))
  if(!a.every(Number.isFinite))throw Error("NaN")
  let [x,y,z,u,v,w,r,s,t]=a
  let d=((w-z)*(r-x)-(u-x)*(t-z))/2
  area+=d
  if(d<=0)bad++
  if((y+v+s)/3<=ground((x+u+r)/3,(z+w+t)/3))below++
  triangles.push({i,kerb:colors[i]===kerbRed,a:[[x,z],[u,w],[r,t]],lo:Math.min(x,u,r),hi:Math.max(x,u,r),min:Math.min(z,w,t),max:Math.max(z,w,t)})
}
triangles.sort((a,b)=>a.lo-b.lo)
let overlaps=0,maxOverlap=0,total=0,location
for(let i=0;i<triangles.length;i++){
  const A=triangles[i]
  for(let j=i+1;j<triangles.length;j++){
    const B=triangles[j]
    if(B.lo>=A.hi)break
    if(B.max<=A.min||B.min>=A.max)continue
    let face=A.a
    for(let k=0;k<3;k++){
      const [x,z]=B.a[k], [u,w]=B.a[(k+1)%3], piece=[]
      const dist=([a,b])=>(w-z)*(a-x)-(u-x)*(b-z)
      for(let m=0;m<face.length;m++){
        const p=face[m],q=face[(m+1)%face.length],d=dist(p),e=dist(q)
        if(d>=0)piece.push(p)
        if(d*e<0){const t=d/(d-e);piece.push([p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1])])}
      }
      face=piece
      if(face.length<3)break
    }
    if(face.length>=3){
      let d=0
      for(let k=0;k<face.length;k++){
        const [x,z]=face[k],[u,w]=face[(k+1)%face.length];d+=(z*u-w*x)/2
      }
      if(d>.0001){
        overlaps++;total+=d
        if(d>maxOverlap){maxOverlap=d;location=face[0]}
      }
    }
  }
}
console.log({triángulos:triangles.length,solapamientos:overlaps,total,máximo:maxOverlap,
  posición:location??null,bajoTerreno:below,carasInválidas:bad,área:area})
assert.ok(triangles.length>0 && Number.isFinite(area))
assert.equal(bad,0,'caras invertidas o degeneradas')
assert.equal(below,0,'centros de los triángulos del pavimento bajo el terreno')
assert.equal(overlaps,0,'solapamientos de pavimento de más de un centímetro cuadrado')

// Read the bottom edge of each opening from the rendered façade atlas.
// Sample both jambs and the centre against the terrain and actual paving.
const facade=scene.children.find(m=>m.material?.specularMap)
const ray=new Raycaster(new Vector3(),new Vector3(0,-1,0)).ray
const a=new Vector3(),b=new Vector3(),c=new Vector3(),hit=new Vector3()
function pavingHeight(x,z){
  ray.origin.set(x,100,z)
  for(const t of triangles){
    if(t.lo>x)break
    if(t.hi<x||t.min>z||t.max<z)continue
    if(ray.intersectTriangle(a.fromArray(pos,t.i),b.fromArray(pos,t.i+3),c.fromArray(pos,t.i+6),true,hit))return hit.y
  }
  return 0
}
let doors=0,shops=0
for(const mesh of scene.children.filter(m=>m.material?.specularMap)){
  const {position:wall,uv}=mesh.geometry.attributes
  for(let i=0;i<wall.count;i+=6){
    const row=7-Math.floor(uv.getY(i)*8)
    if((row!==0&&row!==6)||Math.abs(uv.getY(i)%.125-.001)>1e-5)continue
    const half=row===0?.3:.44
    if(row===0)doors++
    else shops++
    const y=wall.getY(i)
    for(const t of [.5-half,.5,.5+half]){
      const x=wall.getX(i)*(1-t)+wall.getX(i+1)*t,z=wall.getZ(i)*(1-t)+wall.getZ(i+1)*t
      assert.ok(y>Math.max(ground(x,z),pavingHeight(x,z)),`umbral enterrado en (${x}, ${z})`)
    }
  }
}
assert.ok(doors>750&&shops>150)
console.log(`Comprobados ${doors} portales y ${shops} escaparates.`)

// Look through each arch from the square in the town hall's rotated axes.
const cos=Math.cos(.237),sin=Math.sin(.237)
function hallPoint(depth,across,y){
  return new Vector3(-137+cos*(8.4-depth)+sin*across,y,130-sin*(8.4-depth)+cos*across)
}
const inward=new Vector3(-cos,0,sin)
for(let i=0;i<8;i++){
  const origin=hallPoint(-1,(i-3.5)*4.75,6.4)
  const [back]=new Raycaster(origin,inward,0,6).intersectObjects(scene.children)
  if(i===0||i===7)assert.ok(!back,'paso cerrado en la esquina del ayuntamiento')
  else assert.ok(back?.object===facade&&Math.abs(back.distance-5.2)<.01,`fondo del soportal frontal ${i+1}`)
}
// Both corner openings must see all the way along the gallery. Further
// uphill the side arches open onto landings in front of recessed doors.
for(const sign of [-1,1]){
  const along=new Vector3(-sin*sign,0,-cos*sign)
  const bays=sign>0?4:2
  for(let i=0;i<bays;i++){
    const origin=hallPoint((i+.5)*4.2,20*sign,7.1)
    const [back]=new Raycaster(origin,along,0,i?6:40).intersectObjects(scene.children)
    const [crown]=new Raycaster(hallPoint((i+.5)*4.2,20*sign,8.65),along,0,1).intersectObjects(scene.children)
    assert.ok(crown,'falta la clave del arco lateral')
    if(!i)assert.ok(!back,'galería frontal interrumpida')
    else assert.ok(back?.object===facade&&Math.abs(back.distance-5.2)<.01,`soportal lateral ${sign}, tramo ${i+1}`)
  }
}

console.log('Comprobados los ocho arcos frontales y los seis laterales del ayuntamiento.')

// Probe the actual mesh across junctions, including the outside of turns.
// A continuous kerb across the mouth of a side street is also a break.
function contains(a,x,z){
  return a.every(([u,v],i)=>{
    const [r,t]=a[(i+1)%3]
    return (t-v)*(x-u)-(r-u)*(z-v)>=-1e-6
  })
}
function openStreet(x,z){
  return triangles.some(t=>!t.kerb&&t.lo<=x&&t.hi>=x&&t.min<=z&&t.max>=z&&contains(t.a,x,z))
}
function connected(...points){
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[u,v]=points[i],n=Math.ceil(Math.hypot(u-x,v-z)*5)
    for(let j=0;j<=n;j++){
      const X=x+(u-x)*j/n,Z=z+(v-z)*j/n
      assert.ok(openStreet(X,Z),`hueco o bordillo en (${X}, ${Z})`)
    }
  }
}
connected([-132,-5],[-132,5])
connected([-301,191],[-301,199])
connected([-301,178],[-302.4,178.2])
connected([-223,110.4],[-227,111],[-231,113.67])
connected([-322,117],[-273,109],[-227,111])
connected([-241,121],[-241,141],[-238.87,166.92])
connected([-303,231],[-271,232],[-259.77,228.58])
connected([-246.78,252.25],[-242.45,260.14],[-218,282],[-224,301],[-208,323],
          [-190,345],[-168,348],[-158,339],[-130.31,316],[-105,316])
connected([-282.7,348],[-248,336],[-208,323])
connected([-218,282],[-208,273],[-182,260],[-163.5,259],[-170,282])

// Rasterise the walkable surface at 50 cm, finer than the narrowest
// garden path. Ignore kerbs so two touching edges cannot bridge a gap.
const scale=2
const x0=Math.floor(triangles[0].lo*scale)-1
const z0=Math.floor(Math.min(...triangles.map(t=>t.min))*scale)-1
const stride=Math.ceil(Math.max(...triangles.map(t=>t.hi))*scale)-x0+2
const rows=Math.ceil(Math.max(...triangles.map(t=>t.max))*scale)-z0+2
const cells=new Uint8Array(stride*rows)
const index=(x,z)=>(z-z0)*stride+x-x0
for(const {a,lo,hi,min,max,kerb} of triangles){
  if(kerb)continue
  for(let z=Math.ceil(min*scale);z<=max*scale;z++)for(let x=Math.ceil(lo*scale);x<=hi*scale;x++){
    if(contains(a,x/scale,z/scale))cells[index(x,z)]=1
  }
}
const start=index(-132*scale,0)
assert.equal(cells[start],1,'falta el acceso al puente')
const pending=[start]
while(pending.length){
  const i=pending.pop()
  if(cells[i]!==1)continue
  cells[i]=2
  for(const j of [i+1,i-1,i+stride,i-stride])if(cells[j]===1)pending.push(j)
}
const isolated=cells.indexOf(1)
assert.equal(isolated,-1,`pavimento aislado en (${(isolated%stride+x0)/scale}, ${(Math.floor(isolated/stride)+z0)/scale})`)

// The other bank uses instanced slabs. Check the visible spans from the
// transporter landing and along every avenue, including the outer slope.
landmarks(scene,ground,()=>{})
const slabs=[],matrix=new Matrix4()
for(const mesh of scene.children){
  if(mesh.name!=='Las Arenas streets')continue
  mesh.geometry.computeBoundingBox()
  for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,matrix)
    const box=new Box3().copy(mesh.geometry.boundingBox).applyMatrix4(matrix)
    slabs.push(box)
    for(const x of [box.min.x,box.max.x])for(const z of [box.min.z,box.max.z]){
      assert.ok(box.max.y>ground(x,z),`calzada enterrada en (${x}, ${z})`)
    }
  }
}
function paved(x,z){
  assert.ok(slabs.some(({min,max})=>x>=min.x&&x<=max.x&&z>=min.z&&z<=max.z&&max.y>ground(x,z)),
    `calle cortada en Las Arenas en (${x}, ${z})`)
}
for(let x=86;x<=314;x+=.5)paved(x,0)
for(const [x,lo,hi] of [[104,-281,283],[158,-276,283],[213,-276,266],[268,-276,266],[314,-174,179]]){
  for(let z=lo;z<=hi;z+=.5)paved(x,z)
}

// Probe the exposed paving on both sides of Santa María, including the
// uphill corner. The foundation and hillside must both clear the surface.
for(const [u,v] of [[16,0],[-20,-28],[-20,-18],[0,-28]]){
  const x=-184+(u+v)*Math.SQRT1_2,z=306+(v-u)*Math.SQRT1_2
  const ray=new Raycaster(new Vector3(x,90,z),new Vector3(0,-1,0))
  const [floor,below]=ray.intersectObjects(scene.children)
  assert.ok(floor && floor.point.y>ground(x,z)+.1,'terreno sobre el atrio de Santa María')
  assert.ok(!below || floor.point.y>below.point.y+.1,'superficies superpuestas en el atrio de Santa María')
}

// Farm doors and shed doors use individual boxes instead of atlas panels.
// Transform the bottom corners of the actual leaves, including the boards
// of the eight Los Hoyos doors. The distant farm fronts face local ±X.
const point=new Vector3()
let boards=0,farms=0,sheds=0,miraflores=0
for(const mesh of scene.children){
  if(!mesh.isInstancedMesh||mesh.geometry.type!=='BoxGeometry')continue
  for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,matrix)
    const m=matrix.elements
    const w=Math.hypot(m[0],m[2]),d=Math.hypot(m[8],m[10])
    const matches=(width,depth)=>Math.abs(w-width)<.001&&Math.abs(d-depth)<.001
    if(mesh.name==='farms'&&matches(.18,2.38))farms++
    else if(m[12]<-900&&matches(.25,.12)&&Math.abs(m[5]-2.58)<.001)boards++
    else if(matches(2.04,.12)&&Math.abs(m[12]+405.53)<.01&&Math.abs(m[14]+556)<.01)miraflores++
    else if((matches(1.67,.13)&&Math.abs(m[5]-2.32)<.001)||
            (matches(1.49,.18)&&Math.abs(m[5]-3)<.001))sheds++
    else continue
    for(const u of [-.5,.5])for(const v of [-.5,.5]){
      const {x,y,z}=point.set(u,-.5,v).applyMatrix4(matrix)
      assert.ok(y>ground(x,z),`puerta enterrada en (${x}, ${z})`)
    }
  }
}
assert.equal(miraflores,1)
assert.equal(boards,8*8)
assert.ok(farms>0&&sheds>=3)
console.log(`Comprobados ${farms+boards/8} caseríos y ${sheds} puertas de cobertizo.`)
