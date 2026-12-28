import * as T from './three.js'
import {planking} from './lanchas.js'
import {onFrame,viewParts} from './motion.js'
import {vessel} from './vessels.js'
import {passenger} from './people.js'
import {villager} from './market.js'
import {tide} from './weather.js'

const {sin,cos,hypot,PI,atan2}=Math
const oak=0xa5703f,tar=0x42322b,cream=0xffe6be,green=0x285e55

// Six paired benches and one forward seat. The crew faces the stern.
// Scale just the hull so the rowers and the height of the oarlocks stay
// in the same units as on the smaller boats in the fishing harbour.
export function trainera({scene,obstacle}){
  const hull=planking(green)
  hull.scale(.94,1,1.39)
  const boat=new T.Mesh(hull,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  boat.name='Zierbena • Trainera de pesca'
  scene.add(boat)
  const ship=vessel(boat,obstacle,2.1,12.4,1.86)
  const crew=Array.from({length:14},(_,i)=>({...villager(i,false),workshirt:true,
    style:1,coat:[cream,0xe3d2a4,0x628397][i%3],hat:i%2?tar:green}))
  const loop=new T.CatmullRomCurve3([
    [-2326,-5623],[-2250,-5623],[-2224,-5643],[-2244,-5663],[-2328,-5663],
    [-2415,-5663],[-2433,-5643],[-2414,-5623]
  ].map(([x,z])=>new T.Vector3(x,0,z)),true)
  const length=loop.getLength(),heading=new T.Vector3()
  onFrame(scene,t=>{
    const f=t*3.82%length/length
    loop.getPointAt(f,boat.position)
    loop.getTangentAt(f,heading)
    boat.position.y=tide(t)+.046*sin(t*3.16)
    boat.rotation.set(.009*sin(t*3.16),atan2(-heading.x,-heading.z),.021*cos(t*3.16),'YXZ')
    ship.sync()
  })
  const draw=viewParts(scene,'Zierbena • La boga de la trainera',(t,parts)=>{
    const {b,place,add,disk}=parts
    place(0,0,0,0,0,1,boat)
    for(let i=0;i<8;i++){
      const z=1.27*i-4.43,w=1.97-.031*z*z
      b(0,.565,z,w,.082,.29,oak)
      for(const s of [-1,1]){
        b(s*w*.42,.43,z,.064,.856,.086,oak,0,-s*.28)
        add(disk,s*w*.5,.837+.008*z*z,z+.32,.065,.28,.065,tar)
      }
    }
    for(const s of [-1,1])b(0,.55,s*5.96,.14,1.64,.18,oak,0,0,s*.19)
    for(let i=0;i<13;i++){
      const side=i%2?1:-1,z=1.27*Math.ceil(i/2)-4.43
      const phase=t*3.16+.017*i,lean=.073*sin(phase)
      const seat=i?side*(.4-.009*z*z):0
      // Resolve one sweep from the hands through the fixed pin on the gunwale.
      function arms(hand){
        return {reach:.59+.63*sin(phase),bend:2.08+.54*cos(phase),
          hold({b},x,y,d){
            if(hand!==side)return
            const pin=side*(.985-.0155*z*z)-seat
            const h=.837+.008*z*z-.702
            const dx=pin-x,dy=h*cos(lean)+.32*sin(lean)-y,dz=.32*cos(lean)-h*sin(lean)-d
            const span=hypot(dx,dy,dz),a=atan2(dx,dz),p=-atan2(dy,hypot(dx,dz))
            const shaft=(r,w,h,l,c)=>b(x+r*dx/span,y+r*dy/span,d+r*dz/span,w,h,l,c,a,0,p)
            shaft(1.11,.062,.066,2.89,oak)
            shaft(2.77,.16,.054,.81,0xd28a40)
            shaft(3.12,.166,.061,.118,green)
          }}
      }
      passenger(parts,crew[i],seat,.607,z,0,phase,boat,arms)
    }
    passenger(parts,crew[13],0,.63,4.46,PI,t*.82,boat)
  })
  return (t,camera)=>draw(t,camera.position.distanceToSquared(boat.position)<850**2)
}
