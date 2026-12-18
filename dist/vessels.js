import {tide} from './weather.js'
import {movable,movingObstacle} from './motion.js'
import * as T from './three.js'

const {sin,cos,PI}=Math

// Straight reaches with semicircular turns. The bow points down local -Z.
// Every lane stays on its own side of the transporter crossing.
export function circuit([cx,north,south,radius,speed,offset]){
  const reach=south-north,half=reach+PI*radius
  return (mesh,t)=>{
    const d=((t+offset)*speed)%(2*half),side=d<half?1:-1,u=d%half
    const angle=Math.max(0,u-reach)/radius
    const x=cx+side*radius*cos(angle)
    const z=(side>0?south:north)-side*(Math.min(reach,u)+radius*sin(angle))
    mesh.position.set(x,tide(t)+.045*sin(t*1.73+offset),z)
    mesh.rotation.set(.004*sin(1.25*t+offset),angle+(side<0?PI:0),.014*sin(t*1.54+offset),'YXZ')
  }
}

// Local offsets keep masts, funnels and collision footprints attached even
// when a vessel changes heading. The renderer updates matrixWorld later.
export function vessel(mesh,register,width,length,height){
  movable(mesh)
  const hull=movingObstacle(register,width,length),point=new T.Vector3()
  const fittings=[]
  function attach(y,z,update){fittings.push({y,z,update})}
  function mast(z,width,depth,height){
    attach(height,z,movingObstacle(register,width,depth))
  }
  function sync(){
    const {x,y,z}=mesh.position,yaw=mesh.rotation.y
    hull(x,z,y+height,yaw)
    mesh.updateMatrix()
    for(const part of fittings){
      point.set(0,part.y,part.z).applyMatrix4(mesh.matrix)
      part.update(point.x,point.z,point.y,yaw)
    }
  }
  return {mast,attach,sync}
}
