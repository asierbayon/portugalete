// Node geometry regression. Stub only the canvas used to paint materials.
import assert from 'node:assert/strict'
import {Scene} from '../dist/three.js'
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
  triangles.push({a:[[x,z],[u,w],[r,t]],lo:Math.min(x,u,r),hi:Math.max(x,u,r),min:Math.min(z,w,t),max:Math.max(z,w,t)})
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

// Probe the actual mesh across junctions, including the outside of turns.
// A continuous kerb across the mouth of a side street is also a break.
const colors=mesh.geometry.attributes.color.array
function openStreet(x,z){
  for(let i=0;i<pos.length;i+=9){
    if(colors[i]<.4)continue // dark edging
    let inside=true
    for(let j=0;j<9;j+=3){
      const a=i+j,b=i+(j+3)%9
      if((pos[b+2]-pos[a+2])*(x-pos[a])-(pos[b]-pos[a])*(z-pos[a+2]) < -1e-6){
        inside=false
        break
      }
    }
    if(inside)return true
  }
  return false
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
