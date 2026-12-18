import * as T from './three.js'
import {movingParts,movingObstacle,shuttle} from './motion.js'
import {trackX,grade} from './railway.js'

const {PI,atan2,hypot}=Math
const black=0x262d2e,iron=0x3b3733,slate=0x464e53,brass=0xd4a558,glass=0x303d42

// Measure along the actual rail rather than along a map axis. Each car
// follows its two axles, so the couplings bend and the body follows grades.
function railwayRun(scene,name,register,points,cars,speed,stop,ramp,offset,draw){
  const lengths=[0]
  const path=points.map(p=>new T.Vector3(...p))
  for(let i=1;i<path.length;i++)lengths.push(lengths[i-1]+path[i].distanceTo(path[i-1]))
  function sample(distance,out){
    let i=1
    while(i<path.length-1&&lengths[i]<distance)i++
    return out.lerpVectors(path[i-1],path[i],(distance-lengths[i-1])/(lengths[i]-lengths[i-1]))
  }
  const front=new T.Vector3(),rear=new T.Vector3()
  const bodies=cars.map(car=>movingObstacle(register,car.width,car.length))
  const last=cars.at(-1),start=4+cars[0].length/2
  const run=lengths.at(-1)-start-last.at-last.length/2-4
  movingParts(scene,name,(t,parts)=>{
    const {distance,turn}=shuttle(t+offset,run,speed,stop,ramp)
    cars.forEach(({at,axle,height,facing=1},i)=>{
      sample(start+distance+at+axle*facing,front)
      sample(start+distance+at-axle*facing,rear)
      const dx=front.x-rear.x,dz=front.z-rear.z
      const yaw=atan2(dx,dz),pitch=-atan2(front.y-rear.y,hypot(dx,dz))
      const {x,y,z}=rear.lerp(front,.5)
      parts.place(x,y,z,yaw,pitch)
      bodies[i](x,z,y+height,yaw)
      draw(parts,i,distance*facing,x,y,z,yaw,pitch,turn)
    })
  })
}

function wheels({add,disk},gauge,axles,r,distance){
  for(const s of [-1,1])for(const z of axles)
    add(disk,gauge*s,r,z,2*r,.18,2*r,black,0,PI/2,distance/r)
}

export function passengerTrain(scene,register,chimneys){
  const points=[]
  for(let z=166;z<=1260;z+=2)points.push([trackX(z),grade(z)+.555,z])
  // Outward-facing engines keep the coaches coupled through both stops.
  const engine=(at,facing)=>{
    const stack={train:true,scale:1.2,phase:3}
    chimneys.push(stack)
    return {at,facing,stack,axle:3,width:3,length:9.6,height:4.3}
  }
  const coaches=Array.from({length:4},(_,i)=>({at:11.7+i*13.8,axle:4.29,width:3,length:13.12,height:3.82}))
  const cars=[engine(0,-1),...coaches,engine(coaches.at(-1).at+11.7,1)]
  railwayRun(scene,'Bilbao–Portugalete • tren',register,points,cars,13,10,9,4,
    (parts,i,distance,x,y,z,yaw,pitch,turn)=>{
      const {b,add,disk}=parts
      const {stack,facing}=cars[i]
      if(!stack){
        b(0,.81,0,2.82,.51,13.12,black)
        b(0,2.32,0,2.68,2.54,12.65,0x623626)
        b(0,3.67,0,2.98,.34,13.05,slate)
        wheels(parts,.824,[-4.29,-3.05,3.05,4.29],.455,distance)
        for(const s of [-1,1])for(let j=-4;j<=4;j++){
          b(s*1.354,2.52,j*1.35,.06,1.22,1.08,0xbf9556)
          b(s*1.4,2.52,j*1.35,.052,1.09,.93,glass)
        }
        if(i===1)b(0,.79,-6.84,.37,.24,.64,iron)
        b(0,.79,6.84,.37,.24,.64,iron)
        return
      }
      const green=0x25433c
      b(0,1.04,0,2.78,.41,9.54,black)
      wheels(parts,.824,[-3,-1.5,0,1.5,3],.66,distance)
      b(0,2.23,-3,2.73,2.48,3.34,green)
      b(0,3.56,-3,2.96,.22,3.54,black)
      for(const s of [-1,1]){
        b(s*1.38,2.75,-3,.048,1.04,1.58,glass)
        b(s*1.02,1.69,.71,.63,.87,4,green)
        b(s*1.08,.66-.29*Math.cos(distance/.66),.29*Math.sin(distance/.66),.14,.14,6.27,0xb48763)
        b(0,.98,s*4.73,2.88,.45,.18,0x993f30)
      }
      add(disk,0,2.1,1.35,1.85,5.68,1.85,black,0,0,PI/2)
      for(const f of [-.7,1.34,3.1])add(disk,0,2.1,f,1.88,.084,1.88,brass,0,0,PI/2)
      add(disk,0,3.08,.42,.75,.75,.75,brass)
      add(disk,0,3.45,3.5,.55,1.31,.55,black)
      add(disk,0,4.08,3.5,.76,.25,.76,black)
      // The shuttle turns during the dwell. Transfer steam to the new leader.
      stack.strength=(1+facing*Math.cos(turn))/2
      const reach=3.5*Math.cos(pitch)+4.2*Math.sin(pitch)
      stack.x=x+reach*Math.sin(yaw);stack.z=z+reach*Math.cos(yaw)
      stack.y=y+4.2*Math.cos(pitch)-3.5*Math.sin(pitch)
    })
}

export function oreTrain(scene,register,points){
  const ore=new T.IcosahedronGeometry(.5)
  const cars=Array.from({length:9},(_,i)=>({at:i*4.52,axle:1.24,width:2.2,length:4.41,height:2.4}))
  railwayRun(scene,'La Benedicta • vagonetas',register,points,cars,4.3,5,4,53,(parts,i,distance)=>{
    const {b,add}=parts
    b(0,.59,0,2.11,.36,4.41,iron)
    b(0,1.34,0,2.05,1.22,3.84,i%2?0x8b513a:0x664531)
    add(ore,0,1.9,0,2.06,.94,3.52,0x692e1e)
    for(const s of [-1,1])for(const k of [-1,1])b(s*1.05,1.35,k*1.56,.065,1.26,.13,iron)
    wheels(parts,.68,[-1.24,1.24],.375,distance)
  })
}

export function tram(scene,register,points){
  const cars=[{at:0,axle:1.54,width:2.2,length:7.3,height:6.8}]
  railwayRun(scene,'Azeta • tranvía',register,points,cars,6.1,6,4,78,(parts,i,distance)=>{
    const {b,add,disk}=parts,cream=0xf1d7a3,red=0x953328
    wheels(parts,.55,[-1.54,1.54],.36,distance)
    b(0,.64,0,2.04,.34,7.26,black)
    b(0,1.32,0,2.09,1.11,7.18,red)
    b(0,2.42,0,2.02,1.16,7.07,cream)
    b(0,3.09,0,2.24,.21,7.49,slate)
    b(0,3.28,0,1.45,.23,4.93,cream)
    for(const s of [-1,1]){
      for(let j=-3;j<=3;j++)b(s*1.02,2.4,j*.97,.05,.94,.81,glass)
      for(const j of [-1,0,1])b(j*.63,2.4,s*3.55,.52,.94,.06,glass)
      add(disk,0,1.4,s*3.62,.39,.15,.39,brass,0,0,PI/2)
      b(0,4.93,s*.92,.06,3.77,.06,iron,0,0,-s*.51)
    }
  })
}
