import * as T from './three.js'
import {viewParts} from './motion.js'
import {walker} from './people.js'
import {villager} from './market.js'
import {pavement} from './bilbao-quays.js'

const {PI,sin,cos,hypot,atan2}=Math
const center=[2390.4,9667],yaw=-atan2(95,215),radius=33,tail=9.8
const sides=[-1,1],iron=0x323d39,light=0x627673,oak=0x8e5c37,stone=0xaf9072
function point(u,v){
  return [center[0]+u*cos(yaw)+v*sin(yaw),center[1]-u*sin(yaw)+v*cos(yaw)]
}
export {point as swingPoint,yaw as swingYaw}
export const swingCycle=146
const [eyeX,eyeZ]=point(-9,142)
export const swingPoints=[
  ['Puente de San Agustín · El Perro Chico',...center,22,
   'En 1892 una pasarela de peaje unió la calle de la Sierra con el Ayuntamiento. Espera a que se abran los dos brazos de hierro. Cada uno lo maniobraba un hombre. Cuatro lámparas de arco iluminaban el paso por la noche.',
   [eyeX,19,eyeZ,atan2(center[0]-eyeX,eyeZ-center[1]),-.095],
   'La inauguración · 5 de diciembre de 1892 (PDF)','https://liburutegibiltegi.bizkaia.eus/bitstream/id/111109/b11266740_1892_12_05.pdf#page=1','perro-chico']
]

// The report gives a minute for opening and closing together. The wait
// between manoeuvres is illustrative. Both noses swing downstream as in
// the view from La Sendeja, c. 1893, https://www.ondarea.eus/s/1874-MVB/item/8035
export function swingAngle(time){
  const t=time%swingCycle
  const k=Math.max(0,Math.min(1,(t-19)/30,(121-t)/30))
  return PI*.5*k*k*(3-2*k)
}
export function armFrame(side,time){
  const [x,z]=point(radius*side,0),a=yaw+(side>0?PI:0)-side*swingAngle(time)
  return [x,z,a]
}
const deck=u=>pavement+.046+.102*(u+tail)-.00115*(u+tail)**2
const girder=u=>.59+2.55*(1-Math.max(0,u)/radius)**2
export function buildSwing({scene,obstacle,place,b,add,rock,cylinder,H,finish}){
  const lantern=new T.SphereGeometry(.5,8,6)
  const ring=new T.CylinderGeometry(.5,.5,1,16)
  const leaves=[]
  for(const s of sides){
    const [x,z,a]=armFrame(s,0)
    place(x,0,z,a)
    cylinder(0,1.3,0,4.85,5.74,stone)
    cylinder(0,4.04,0,5.27,.45,0xc0ad8e)
    for(let i=0;i<4;i++)cylinder(0,4.28+i*.27,0,4.06-.22*(i%2),.27,i%2?light:iron)
    obstacle(x,z,4.56,4.56,5.22,a)
    // A small booth and two arc lamps clear the sweep of the counterweight.
    const building=point(s*(radius+14),s*2.9)
    b(-14,7.04,-2.9,2.4,2.95,2.12,0x535f49)
    for(let j=0;j<4;j++)b(-14.86+j*.564,7.56,-1.81,.49,1.07,.08,0xb7d2ca)
    for(const k of sides)b(-14+k*1.204,7.56,-2.9,.09,1.08,1.62,0x9eb7b2)
    b(-14,6.93,-1.74,2.71,.13,.43,oak)
    b(-14,8.48,-2.9,2.84,.19,2.45,0xcbac73)
    add(H,-14,8.56,-2.9,2.66,1.16,2.98,iron,PI/2)
    obstacle(...building,2.4,2.12,9.78,a)
    for(const k of sides){
      const p=point(s*(radius+11.12),-s*k*2.12)
      cylinder(-11.12,5.96,k*2.12,.4,.82,iron)
      cylinder(-11.12,8.21,k*2.12,.113,5.25,iron)
      cylinder(-11.12,10.73,k*2.12,.69,.15,iron)
      add(lantern,-11.12,10.39,k*2.12,.47,.65,.47,0xffecc8)
      cylinder(-11.12,10.94,k*2.12,.14,.42,light)
      obstacle(...p,.19,.19,11.02,a)
      scene.userData.perches.push({x:p[0],y:11.13,z:p[1]})
    }
    const strips=[]
    for(let i=-9;i<radius;i+=2){
      const u=i+1
      // Top and soffit follow their own strip as the leaf turns. A swimmer
      // can pass under a closed arm and land in the gap after it swings.
      strips.push({u,move:obstacle(x+u*cos(a),z-u*sin(a),2,3.52,deck(u),a,deck(u)-girder(u))})
    }
    leaves.push({s,strips,keeper:villager(s+3,false)})
  }
  finish('Bilbao • Pivotes y peaje de San Agustín')
  const draw=viewParts(scene,'Bilbao • Pasarela giratoria de San Agustín',(t,parts)=>{
    const {b,place,add}=parts
    for(const {s,strips,keeper} of leaves){
      const [x,z,a]=armFrame(s,t)
      place(x,0,z,a)
      for(const {u,move} of strips){
        if(typeof move==='function')move(x+u*cos(a),z-u*sin(a),deck(u),a)
      }
      const step=(radius+tail)/22
      for(let j=0;j<22;j++){
        const l=j*step-tail,r=l+step,u=(l+r)/2,y=deck(u)
        const slope=atan2(deck(r)-deck(l),step)
        const low=deck(l)-girder(l),high=deck(r)-girder(r),angle=atan2(high-low,step)
        b(u,y-.14,0,step+.03,.28,3.54,oak,0,slope)
        b(u,y-.29,0,.18,.27,3.68,iron)
        for(const k of sides){
          const v=k*1.72,d=y-(low+high)/2-.24
          b(u,y-.16,v,step+.03,.36,.15,iron,0,slope)
          b(u,(low+high)/2,v,hypot(step,high-low)+.025,.22,.21,iron,0,angle)
          b(u,y-.24-d/2,v,.153,d,.14,iron)
          b(u,y-.24-d/2,v,hypot(step,d),.092,.1,light,0,(j%2?1:-1)*atan2(d,step))
          b(u,y+.45,v,.092,1.12,.08,iron)
          b(u,y+1.01,v,step+.024,.092,.11,oak,0,slope)
          b(u,y+.4,v,step+.024,.061,.071,light,0,slope)
          for(const d of [-.6,.6])b(u+d,y+.51,v,.041,1,.04,iron)
        }
      }
      b(-5.3,4.76,0,7,1.45,3.06,iron)
      add(ring,0,deck(0)+.53,1.03,.22,1.06,.22,iron)
      add(ring,0,deck(0)+1.08,1.03,.72,.07,.72,light)
      const phase=t%swingCycle,push=(phase>19&&phase<49||phase>91&&phase<121)?sin(4*t):0
      b(.27*push,deck(0)+1.15,1.03,.08,.19,.083,oak)
      place(x+.47*sin(a),deck(0),z+.47*cos(a),a)
      walker(parts,keeper,0,.015,0,.28*push,.06)
    }
  })
  return (time,camera)=>{
    const p=camera.position
    draw(time,hypot(p.x-center[0],p.z-center[1])<1200)
  }
}
