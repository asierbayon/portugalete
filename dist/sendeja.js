import * as T from './three.js'
import {swingPoint as at,swingYaw as yaw,swingCycle} from './perro-chico.js'
import {onFrame,viewParts} from './motion.js'
import {circuit,vessel} from './vessels.js'
import {planking,fittings} from './lanchas.js'
import {tide} from './weather.js'
import {pavement} from './bilbao-quays.js'
import {walker} from './people.js'
import {villager} from './market.js'

const {sin,cos,hypot,atan2,PI}=Math
const sides=[-1,1],tar=0x232e2e,brass=0xc19d62,linen=0xffefcd,oak=0x8e5732,iron=0x383c39
const [a,b]=at(43.2,116),[x,z]=at(7,164)
export const sendejaPoints=[
  ['Muelle de la Sendeja',a,b,18,
   'Los fardos esperan junto a las lanchas. Mira entre los dos muelles hacia el Ayuntamiento para ver cómo se abre el Perro Chico. Una fotografía de hacia 1893 sitúa aquí el trasiego de mercancías. El viaje del pequeño vapor es una recreación.',
   [x,13,z,atan2(a-x,z-b),-.123],'La Sendeja con el puente abierto · Museo Vasco de Bilbao',
   'https://www.ondarea.eus/s/1874-MVB/item/8035','sendeja']
]

// A tug turns short of the Arenal. Half a circuit takes one bridge cycle.
// The two passages through the turning leaves are centred on the open pause.
const speed=(210+12*PI)/swingCycle
const course=circuit([0,-105,105,12,speed,2*swingCycle+105/speed-70])
export function passage(boat,t){
  course(boat,t)
  const p=boat.position,[X,Z]=at(p.x,p.z)
  p.x=X;p.z=Z
  boat.rotation.y+=yaw
}
function hull(){
  const p=[],colors=[],tint=new T.Color()
  function panel(a,b,c,d,ink){
    tint.setHex(ink)
    for(const point of [a,b,c,a,c,d]){
      p.push(...point);colors.push(tint.r,tint.g,tint.b)
    }
  }
  // Slim iron tug with a rubbing strake and raised stem. The chimney
  // and open steering platform follow the small steamers in the photograph.
  const stations=[[-9,.05,2.4],[-7.6,1.38,1.94],[-5,1.99,1.66],[-2,2.18,1.47],
    [3,2.18,1.43],[6,1.98,1.56],[8.1,1.38,1.73],[8.8,.51,1.83]]
  for(let i=1;i<stations.length;i++)for(const s of sides){
    const row=([v,w,h])=>[[s*w*.49,-.91,v],[s*w*.86,.31,v],[s*w,h-.39,v],
      [s*w*1.04,h-.26,v],[s*w,h-.12,v],[s*w,h,v],[0,h,v]]
    const left=row(stations[i-1]),right=row(stations[i])
    const inks=[0x8b3d2c,tar,0x714338,tar,linen,0x966d47]
    for(let j=0;j<6;j++)panel(left[j],right[j],right[j+1],left[j+1],inks[j])
    if(i===stations.length-1||i===1){
      const q=i===1?left:right
      panel(q[0],q[5],q[6],[0,-.91,q[0][2]],tar)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  return geo
}
export function buildSendeja({scene,chimneys,obstacle,place,b,add,cylinder,finish}){
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  function craft(shape,name,w,d,h){
    const mesh=new T.Mesh(shape,mat)
    mesh.name='Bilbao • '+name
    scene.add(mesh)
    return {mesh,ship:vessel(mesh,obstacle,w,d,h)}
  }
  const {mesh:tug,ship}=craft(hull(),'Remolcador a vapor',4.4,17.9,1.98)
  ship.mast(-5.3,.22,.22,10.45)
  ship.mast(-1.6,2.4,2.7,4.59)
  ship.mast(1.54,1.01,1.06,7.88)
  const smoke={scale:.59,ship:true,phase:.47}
  chimneys.push(smoke)
  ship.attach(7.84,1.54,(x,z,y)=>Object.assign(smoke,{x,y,z}))
  onFrame(scene,t=>{passage(tug,t);ship.sync()})
  const launches=[[38.55,109,0x684431],[39.18,123,0x46584e],[37.25,141,0x914632],
    [-38.4,70,0x2d524d],[-38.8,87,0x9b5633]].map(([u,v,c],i)=>{
    const {mesh,ship}=craft(planking(c),'Botes de la Sendeja y Ripa',2.24,8.94,1.36)
    const [x,z]=at(u,v)
    if(i===2||i===3)ship.mast(-.91,.12,.12,7.8)
    onFrame(scene,t=>{
      mesh.position.set(x,tide(t)+.031*sin(1.68*t+v),z)
      mesh.rotation.set(.017*sin(.78*t+v),yaw+.08*cos(i)+.03*sin(t*.4+v),
        .021*cos(1.31*t+v),'YXZ')
      ship.sync()
    })
    return mesh
  })
  const driver=villager(5,false)
  const draw=viewParts(scene,'Bilbao • Timón, jarcia y tripulación',(t,parts)=>{
    const {place,b,add,disk}=parts
    function rod(x,y,z,X,Y,Z,w,color){
      const u=X-x,v=Z-z
      b((x+X)/2,(y+Y)/2,(z+Z)/2,w,w,hypot(u,Y-y,v),color,atan2(u,v),0,atan2(y-Y,hypot(u,v)))
    }
    function post(x,y,z,w,h,color){add(disk,x,y,z,w,h,w,color)}
    for(const [i,boat] of launches.entries()){
      fittings(parts,boat)
      if(i===2||i===3){
        post(0,4.02,-.91,.105,7.57,oak)
        rod(0,7.55,-.91,0,1.17,-4.21,.026,tar)
        rod(0,7.55,-.91,0,1.17,4.21,.026,tar)
        b(0,1.76,1.18,.13,.12,4.41,oak,0,0,.097)
        for(let l=0;l<4;l++)b(.023*l,1.9+.064*l,1.15,.22,.122,4.14-l*.61,linen,0,0,.097)
      }
    }
    place(0,0,0,0,0,1,tug)
    b(0,1.94,.76,2.86,1.08,7.16,0x344b4d)
    b(0,2.54,.8,2.94,.14,7.27,0xd1a66d)
    b(0,3.01,-1.62,2.46,.92,2.26,oak)
    for(const s of sides){
      for(let j=0;j<4;j++)post(s*.97,3.53,-2.61+j*.66,.081,1.88,oak)
      for(let j=0;j<5;j++)add(disk,1.45*s,1.99,-1.77+j*1.24,.32,.067,.32,brass,0,PI/2)
      for(let j=0;j<7;j++)post(s*1.93,1.87,-4.14+j*1.44,.059,.87,iron)
      b(s*1.93,2.29,.17,.047,.069,8.69,linen)
      rod(0,9.76,-5.3,1.94*s,1.77,-2.83,.023,tar)
      for(const v of [-4.3,5.63])post(s*1.37,1.9,v,.25,.68,iron)
    }
    b(0,4.47,-1.61,2.73,.18,2.58,linen)
    post(0,5.99,-5.3,.135,8.91,oak)
    rod(0,9.97,-5.3,0,2.41,-8.92,.025,tar)
    rod(0,9.97,-5.3,0,7.34,1.54,.018,tar)
    post(0,5.12,1.54,.94,5.49,tar)
    post(0,6.69,1.54,.96,1.02,0xd8933c)
    post(0,7.8,1.54,1.06,.146,iron)
    post(0,7.87,1.54,.91,.032,0x130f10)
    post(-.56,3.65,3,.32,2.31,linen)
    add(disk,-.56,4.84,3,.51,.51,.51,linen,0,0,PI/2)
    post(0,1.94,5.64,.42,.71,tar)
    b(0,2.29,5.64,1.23,.14,.13,tar)
    place(.29,2.61,-1.4,PI,0,1,tug)
    walker(parts,driver,0,0,0,-.26,.031*sin(t))
  })
  // Double tiers of tied bales and casks leave a continuous towpath
  // beside the rail. They follow the quay as it runs towards the Arenal.
  const disk=new T.CylinderGeometry(.5,.5,1,12),parts={b,add,disk}
  const [X,Z]=at(0,0)
  place(X,pavement,Z,yaw)
  const work=[[-1,72],[-1,96],[1,62],[1,101],[1,133]]
  for(const [side,v] of work){
    const u=side*46
    for(let i=0;i<8;i++)for(let j=0;j<3;j++){
      const d=v-3.85+1.1*i,l=u+.71*(j-1),n=(i*17+j*11+v)%4
      for(let k=0;k<(n?1:2);k++){
        const y=.32+.645*k
        b(l,y,d,.682,.635,1.05,[0xad956b,0x948063,0x967446,0xc3ac78][n])
        for(const s of sides)b(l,y,d+.327*s,.695,.65,.052,0x544035)
      }
    }
    obstacle(...at(u,v),2.13,8.81,pavement+1.29,yaw)
    for(let i=0;i<4;i++){
      const q=u+side*(.83*(i%2)-.45),w=v+6.32+.811*(i>>1)
      cylinder(q,.48,w,.739,.96,oak)
      for(const h of [.11,.75,.9])cylinder(q,h,w,.765,.068,iron)
    }
    obstacle(...at(u,v+6.72),1.63,1.59,pavement+.98,yaw)
  }
  for(const [i,[side,v]] of work.entries())for(let j=0;j<3;j++){
    const [x,z]=at((j===0?43.4:49.17+.77*j)*side,v+j*2)
    place(x,pavement,z,yaw+side*(j===0?1.31:-1.64))
    walker(parts,{...villager(i+j,false),workshirt:true,coat:j%2?linen:0x756a5b},0,.09,.04,-.31,.04)
  }
  finish('Bilbao • Fardos de la Sendeja y Ripa')
  return (time,camera)=>draw(time,hypot(camera.position.x-X,camera.position.z-Z)<850)
}
