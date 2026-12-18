import {Box3,Frustum,Matrix4,Sphere,Vector3} from './three.js'
import {shuttle,viewParts} from './motion.js'
import {walker} from './people.js'
import {villager} from './market.js'
import {districts} from './footpaths.js'

const {sin,cos,hypot,atan2}=Math
function resident(role,index){
  const p=villager(index,role==='woman'||role==='basket'||role==='parasol')
  p.scale=role==='child' ? .68:.9+.04*(index%4)
  p.phase=index*2.4
  p.coat=[0x564641,0x314044,0x774734,0x373343][index%4]
  if(role==='guard')Object.assign(p,{style:2,coat:0x28364a,hat:0x24334a,trim:0xa24234,trousers:0x484d58})
  if(role==='worker')Object.assign(p,{workshirt:true,style:1,coat:0xead8b9,hat:0x36353a})
  if(role==='child')Object.assign(p,{moustache:false,style:1,coat:0x43627c})
  if(role==='parasol')p.parasol=[0xad5542,0xecc98c,0x6b7680][index%3]
  if(role==='case')p.arm={reach:.08,bend:.26,hold({b},x,y,z){
    b(x,y-.08,z,.04,.15,.15,0x443329)
    b(x,y-.298,z,.23,.36,.58,0x854c32)
    for(const s of [-1,1])b(x,y-.298,z+s*.18,.24,.37,.035,0x422f25)
  }}
  if(role==='basket')p.arm={reach:.3,bend:1.52,hold({add,disk,b},x,y,z){
    for(const s of [-1,1])b(x,y-.1,z+s*.086,.027,.26,.028,0x87522e,0,0,-s*.74)
    add(disk,x,y-.28,z,.39,.22,.38,0xb57741)
    add(disk,x,y-.18,z,.42,.045,.41,0xe2ac65)
  }}
  return p
}

export function pedestrians(scene,surface){
  const frustum=new Frustum(),projection=new Matrix4(),batches=[]
  let index=0
  for(const [district,paths] of Object.entries(districts)){
    const bounds=new Box3()
    const groups=paths.map(({from:[x,z],to:[u,v],roles,talking,level,lift=0})=>{
      const length=hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length
      const yaw=atan2(dx,dz),speed=.87+.09*(index%5),offset=(index*17.31)%(2*length)
      const people=roles.map(role=>resident(role,index++))
      for(let i=0;i<=4;i++){
        const a=x+(u-x)*i/4,b=z+(v-z)*i/4
        bounds.expandByPoint(new Vector3(a,level??surface(a,b)+lift,b))
      }
      return (t,parts)=>{
        const trip=talking?null:shuttle(t+offset,length,speed,2.4,.56)
        for(const [i,p] of people.entries()){
          const side=talking?0:(i-(people.length-1)/2)*1.16
          const along=trip?trip.distance:i*length
          const X=x+along*dx+side*dz,Z=z+along*dz-side*dx
          const turn=trip?trip.turn:i*Math.PI
          const step=(trip?.travelled??0)*5.48/p.scale+p.phase,pace=trip?.pace??0
          const wave=sin(t*1.42+p.phase)
          parts.place(X,level??surface(X,Z)+lift,Z,yaw+turn,0,p.scale)
          walker(parts,p,.034*pace*cos(step)**2,.33*pace*sin(step),.114*pace*cos(step),
            .32*wave,(talking ? .34:.08)*wave,p.arm)
        }
      }
    })
    const area=bounds.expandByScalar(3).getBoundingSphere(new Sphere())
    const pose=viewParts(scene,district+' • peatones',(t,parts)=>{
      for(const group of groups)group(t,parts)
    })
    batches.push({area,pose})
  }
  return (t,camera)=>{
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    for(const {area,pose} of batches)
      pose(t,area.distanceToPoint(camera.position)<260*camera.zoom&&frustum.intersectsSphere(area))
  }
}
