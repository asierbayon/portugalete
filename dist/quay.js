import * as T from './three.js'
import {fixedParts} from './motion.js'

// Alfredo Lirón's view across the river shows a continuous stone cap over
// narrow openings in the parapet, with the mooring posts on the land side.
const edge=-79.92, top=3.76
export const bollardX=-80.69, quayEnd=163

function renderTexture(){
  if(typeof document==='undefined')return null
  const c=document.createElement('canvas')
  c.width=1024;c.height=128
  const ctx=c.getContext('2d'),pixels=ctx.createImageData(c.width,c.height)
  let seed=1893
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  // Seamless mottling on the render, salt staining along the foot and a
  // darker strip beneath the overhang. Keep the grain independent of town.js.
  const grain=Float32Array.from({length:1024*65},()=>random()-.5)
  function noise(x,y,size){
    const u=x/size,v=y/size,i=Math.floor(u),j=Math.floor(v)
    const row=k=>grain[k*1024+i]*(1-u+i)+grain[k*1024+(i+1)%(1024/size)]*(u-i)
    return row(j)*(1-v+j)+row(j+1)*(v-j)
  }
  for(let y=0;y<128;y++)for(let x=0;x<1024;x++){
    const a=32*noise(x,y,32)+34*noise(x,y,8)+30*noise(x,y,2)+29*(random()-.5)
    const l=167+a-48*Math.exp(-y/13)-41*Math.exp((y-128)/23)
    pixels.data.set([l+12,l,l-21,255],4*(y*1024+x))
  }
  ctx.putImageData(pixels,0,0)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.anisotropy=4
  return map
}

export function parapet(scene,obstacle,moorings){
  const perches=scene.userData.perches??=[]
  const parts=[],uv=[],indices=[]
  const walls=new T.BoxGeometry(.422,.55,1)
  const {position,uv:tex}=walls.attributes
  // World-space UVs keep the render at the same scale between all openings.
  function panel(start,end){
    const offset=parts.length/3
    for(let j=0;j<position.count;j++){
      const x=edge+position.getX(j),z=start+(position.getZ(j)+.5)*(end-start)
      parts.push(x,3.375+position.getY(j),z)
      uv.push((z+x)/4.4,tex.getY(j))
    }
    for(const k of walls.index.array)indices.push(offset+k)
  }
  const slab=new T.ExtrudeGeometry(new T.Shape([
    [-.268,0],[.268,0],[.268,.088],[.245,.11],[-.245,.11],[-.268,.088]
  ].map(([x,y])=>new T.Vector2(x,y))),{depth:1,bevelEnabled:false})
  const stones=[0xaba18d,0xb5ab99,0xaca28d,0xbeb19b,0xa9a08f]
  const name='Muelle Nuevo • pretil'
  fixedParts(scene,name,({add,b,disk})=>{
    function span(lo,hi,posts){
      obstacle(edge,(lo+hi)/2,.536,hi-lo,top)
      let start=lo
      for(const z of [...posts,hi]){
        const end=z===hi?hi:z-.175
        panel(start,end)
        if(z!==hi){
          add(disk,bollardX,3.115,z,.34,.105,.34,0x343331)
          add(disk,bollardX,3.36,z,.205,.5,.205,0x393936)
          add(disk,bollardX,3.61,z,.26,.098,.26,0x514940)
          obstacle(bollardX,z,.34,.34,3.66)
        }
        start=z+.175
      }
      // Mortar beneath individual coping stones stays visible in the joints.
      b(edge,3.697,(lo+hi)/2,.48,.092,hi-lo,0x665f54)
      const n=Math.round((hi-lo)/1.54),step=(hi-lo)/n
      for(let j=0;j<n;j++){
        const z=lo+step*j
        add(slab,edge,top-.11,z,1,1,step-.014,stones[(j*7+Math.floor(j/4))%stones.length])
        perches.push({x:edge,y:top,z:z+step/2})
      }
    }
    // Leave the landing open and stop against the two cable anchor blocks.
    span(-191.998,-61.85,[-172,-146,-118,-93,-69])
    span(-58.15,-10.15,[-44,-21])
    span(10.15,58.15,[26,45])
    span(61.85,quayEnd,moorings)
    for(const z of [-60,60])obstacle(-80,z,2.1,3.7,4.1)

    // The quay widens at the entrance to the pier. Turn the parapet out
    // towards the river to keep the full width of the timber deck clear.
    b(-78.415,1.2,-193.24,2.33,3.2,3.52,0x998876)
    b(-78.415,2.95,-193.24,2.33,.32,3.52,0xdac7a4)
    b(-78.458,3.375,-191.73,2.502,.55,.422,0xb4a591)
    for(let j=0;j<2;j++)add(slab,edge+.268+j*1.21,top-.11,-191.73,1,1,1.196,stones[j],Math.PI/2)
    b(-77.42,3.375,-193.37,.422,.55,2.858,0xb4a591)
    for(let j=0;j<2;j++)add(slab,-77.42,top-.11,-194.82+j*1.41,1,1,1.4,stones[j+2])
    // A short return beside the matching casting on the beach side.
    b(-83.71,3.34,-194.72,1.9,.62,.422,0xb4a591)
    add(slab,-84.67,top-.11,-194.72,1,1,1.92,stones[1],Math.PI/2)
    obstacle(-83.71,-194.72,1.9,.536,top)
    obstacle(-78.53,-191.73,2.5,.536,top)
    obstacle(-77.42,-193.47,.536,3.06,top)
  })
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(parts,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(indices);g.computeVertexNormals()
  const wall=new T.Mesh(g,new T.MeshLambertMaterial({map:renderTexture()}))
  wall.name=name;wall.castShadow=wall.receiveShadow=true
  scene.add(wall)
}
