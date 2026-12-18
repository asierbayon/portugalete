import {wind} from './weather.js'
import {onFrame} from './motion.js'
import * as T from './three.js'

// Reuse the same painted leaves across the valley. A solid shaded heart
// keeps crowns full once the individual sprays fall below a pixel.
let heart, sprays
function paintLeaves(){
  let seed=1743
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function texture(dense){
    const c=document.createElement('canvas')
    c.width=c.height=256
    const g=c.getContext('2d')
    if(dense){g.fillStyle='#797c75';g.fillRect(0,0,256,256)}
    for(let j=0;j<(dense?480:114);j++){
      const a=rand()*6.28,r=101*Math.sqrt(rand())
      const x=dense?rand()*276-10:128+Math.cos(a)*r
      const y=dense?rand()*276-10:128+Math.sin(a)*r
      const tone=rand()*100+123
      for(let i=0;i<27;i++){
        const angle=a+rand()*4-2,dist=rand()*21
        const k=Math.floor(tone+rand()*68-28)
        g.fillStyle='rgb('+k+','+k+','+(k-14)+')'
        g.beginPath()
        g.ellipse(x+dist*Math.cos(angle),y+dist*Math.sin(angle),3+rand()*5,1.5+rand()*2,angle,0,Math.PI*2)
        g.fill()
      }
    }
    const t=new T.CanvasTexture(c)
    t.colorSpace=T.SRGBColorSpace
    t.wrapS=t.wrapT=T.RepeatWrapping
    return t
  }
  heart=new T.MeshLambertMaterial({vertexColors:true,map:texture(true)})
  sprays=new T.MeshLambertMaterial({map:texture(false),vertexColors:true,side:T.DoubleSide,alphaTest:.38})
}

// One batch of overlapping, outward-facing leaf clusters for each grove.
// Share the existing transforms, so rotated gardens and slim cypresses
// keep exactly the same placement as their cores.
export function leafClusters(scene,mesh,radius=1){
  if(typeof document==='undefined'||!mesh.count)return
  if(!heart)paintLeaves()
  mesh.material=heart
  const positions=[],normals=[],uv=[],colors=[],indices=[]
  for(let i=0;i<22;i++){
    const y=(i+.5)/11-1,r=Math.sqrt(1-y*y),a=i*2.39996
    const axis=new T.Vector3(r*Math.cos(a),y,r*Math.sin(a))
    const across=new T.Vector3(-Math.sin(a),0,Math.cos(a))
    const up=axis.clone().cross(across)
    across.addScaledVector(axis,.36*Math.cos(i*8))
    up.addScaledVector(axis,.41*Math.sin(i*7))
    const size=radius*(.435+.065*Math.sin(i*3.7))
    for(const [x,z] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const p=axis.clone().multiplyScalar(.84*radius).addScaledVector(across,x*size).addScaledVector(up,z*size)
      positions.push(...p)
      const normal=p.normalize()
      const k=1.03+.61*normal.y
      colors.push(k,k,.88*k+.14)
      normals.push(...normal.setY(normal.y+.36).normalize())
      uv.push((1+x)*.5,(1+z)*.5)
    }
    const j=i*4
    indices.push(j,j+1,j+2,j,j+2,j+3)
  }
  const geo=new T.BufferGeometry()
  for(const [name,v] of Object.entries({position:positions,normal:normals,uv,color:colors})){
    geo.setAttribute(name,new T.Float32BufferAttribute(v,name==='uv'?2:3))
  }
  geo.setIndex(indices)
  const fringe=new T.InstancedMesh(geo,sprays,mesh.count)
  fringe.name='Leaf clusters'
  fringe.userData.leafRadius=radius
  onFrame(scene,t=>{fringe.position.set(.085*wind(t),.013*Math.sin(t*2),.026*wind(t))})
  fringe.instanceMatrix=mesh.instanceMatrix
  fringe.instanceColor=mesh.instanceColor
  fringe.userData.gpu=true
  fringe.receiveShadow=true
  scene.add(fringe)
}

export function canopy(radius=1,detail=0){
  const geo=new T.IcosahedronGeometry(radius,detail)
  const {position:p,normal,uv}=geo.attributes,colors=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i)/radius,y=p.getY(i)/radius,z=p.getZ(i)/radius
    const d=Math.sin(11*x+7*y-17*z),size=radius*(.92+.12*d)
    p.setXYZ(i,x*size,y*size,z*size)
    const k=.79+.53*y+.16*d
    colors.push(k,k,.87*k+.09)
    normal.setXYZ(i,x,y+.38,z)
    uv.setXY(i,uv.getX(i)*3,uv.getY(i)*2)
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  return geo
}

// Model in metres before normalizing the fork to a unit trunk for instancing.
export function trunk(){
  const positions=[],colors=[]
  function limb(start,end,r0,r1){
    const dir=end.clone().sub(start)
    const shape=new T.CylinderGeometry(r1,r0,dir.length(),6,1,true).toNonIndexed()
    shape.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()))
    shape.translate(...start.clone().lerp(end,.5))
    const p=shape.attributes.position
    for(let i=0;i<p.count;i++){
      positions.push(p.getX(i)/.34,p.getY(i)/4-.5,p.getZ(i)/.34)
      const s=.78+.2*Math.sin(Math.floor(i/6)*8)+.12*p.getY(i)
      colors.push(s,s,s)
    }
  }
  limb(new T.Vector3(),new T.Vector3(.07,4,.02),.23,.072)
  for(let i=0;i<4;i++){
    const a=i*2.4
    limb(new T.Vector3(.04,1.8+i*.28,0),new T.Vector3(1.08*Math.cos(a),3.53+i*.21,1.08*Math.sin(a)),.108,.026)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  return geo
}
