import * as T from './three.js'
import {bankLine,pavement} from './bilbao-quays.js'
import {collier} from './collier.js'
import {viewParts,movingObstacle} from './motion.js'
import {walker} from './people.js'
import {villager} from './market.js'
import {walkway} from './walkway.js'

const {sin,cos,atan2,hypot,PI}=Math,half=PI/2,sides=[-1,1]
const front=bankLine(-1)
const coal=0x272b31,iron=0x414442,oak=0x724931,plank=0xb17b4c,cream=0xffe6b9,
  grey=0x736d61,rust=0x994431,brick=0xb66243,green=0x355954,ochre=0xd69943

// Measure upstream from each joint of the modelled left bank. Positive u
// is water. Snap the yard to this quay rather than to today's river edge.
function berth(i,metres){
  const [x,z]=front[i],[X,Z]=front[i+1],a=atan2(X-x,Z-z)
  const point=(u,v)=>[x+u*cos(a)+(v+metres)*sin(a),z-u*sin(a)+(v+metres)*cos(a)]
  return {a,point}
}
const ore=berth(0,231),yard=berth(1,332),timber=berth(3,164),wharf=berth(4,247)
function stop(site,name,id,u,v,r,text,p,q,y,tilt,label,url){
  const [x,z]=site.point(u,v),[X,Z]=site.point(p,q)
  return [name,x,z,r,text,[X,y,Z,atan2(x-X,Z-z),tilt],label,url,id]
}
export const dockPoints=[
  stop(ore,'El cargadero de Olabeaga','olabeaga-cargadero',10,0,23,
    'Sigue los raíles hasta el extremo de la plataforma. Por la vertedera cae el mineral a la bodega del vapor. El ferrocarril de Bilbao a Portugalete construyó aquí un cargadero en 1894. La maniobra es una recreación.',
    48,-41,25,-.32,'Cargaderos de la ría · Itsasmuseum (PDF)','https://www.itsasmuseum.eus/descargas/maritimidades/07-Patrimonio%20material%20e%20inmaterial%20de%20la%20cuenca%20minera%20de%20hierro%202024.pdf#page=61'),
  stop(yard,'Los Diques Secos de Bilbao','diques-secos',-48,9,37,
    'Bajo el velero asoman los tacos que sostienen la quilla al sacar el agua. Los diques se inauguraron en 1868 y Euskalduna los compró en 1900. Aquí se han recreado con las puertas cerradas y menos profundidad.',
    26,-66,52,-.47,'La historia de los diques · Itsasmuseum','https://www.itsasmuseum.eus/descubre/coleccion/diques-secos/'),
  stop(wharf,'Los tinglados de Abandoibarra','abandoibarra',-4,0,25,
    'Desde la ría se ven los fardos al abrigo del tejado. Por los muelles del puerto comercial pasaban madera, vinos y bacalao. La disposición de los almacenes, los barcos y las grúas es aproximada.',
    50,37,29,-.32,'El puerto de Bilbao · Euskonews','https://www.euskonews.eus/0322zbk/gaia32201es.html')
]

// One loft for both coasters. The same keel, turn of the bilge and sheer
// are visible in their entirety in the dry dock and awash at the timber yard.
function coasterHull(coat){
  const positions=[],colors=[],tint=new T.Color()
  function panel(a,b,c,d,ink){
    tint.setHex(ink)
    for(const p of [a,b,c,a,c,d]){
      positions.push(...p)
      colors.push(tint.r,tint.g,tint.b)
    }
  }
  for(const s of sides){
    let prev
    for(const [z,w,h] of [[-19,0,6.7],[-17,2.7,6.5],[-13,3.8,6.2],[-9,4.2,6],
      [9,4.2,6],[14,3.6,6.16],[18,1.9,6.48],[21,0,6.93]]){
      const x=w*s,row=[[0,0,z],[x*.69,1.08,z],[x*.92,2.98,z],[x,h-.4,z],[x,h-.16,z],[x,h,z],[0,h,z]]
      if(prev)for(const [i,c] of [0x84392f,brick,coal,cream,green,plank].entries())
        panel(prev[i],prev[i+1],row[i+1],row[i],c)
      prev=row
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  return coat(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
}

export function buildDocks(kit){
  const {scene,obstacle,place,offset,b,add,rock,wall,G,cylinder,finish,coat,cutStone,chimneys=[]}=kit
  const perches=scene.userData.perches??=[],disk=new T.CylinderGeometry(.5,.5,1,10)
  const hull=coasterHull(coat),parts={b,add,disk}
  const paving=walkway(scene,'Bilbao • Patios de los muelles',new T.MeshLambertMaterial({
    map:cutStone.map,color:0xb8a489,side:T.DoubleSide}))
  let site
  function at(s){
    site=s
    const [x,z]=s.point(0,0)
    place(x,pavement,z,s.a)
  }
  function block(u,v,w,d,h,under=0){
    obstacle(...site.point(u,v),w,d,pavement+h,site.a,under?pavement+under:0)
  }
  function apron(width,start,end){
    const vertex=(u,v)=>{
      const [x,z]=site.point(u,v)
      return [x,pavement-.025,z,u/7,v/7]
    }
    paving.quad(vertex(-width,start),vertex(-width,end),vertex(-16,end),vertex(-16,start))
  }
  function perch(u,v,h){
    const [x,z]=site.point(u,v)
    perches.push({x,y:pavement+h,z})
  }
  function worker(u,v,i,y=0){
    offset(u,y,v,half+.34*sin(i))
    walker(parts,{...villager(i,false),workshirt:true,coat:i%2?cream:0x78949b,style:1},0,.09,0,0,0)
    offset(0,0,0)
  }
  function beam(x,y,z,X,Y,Z,r,c){
    const u=X-x,v=Z-z
    b((x+X)/2,(y+Y)/2,(z+Z)/2,r,r,hypot(u,v,Y-y),c,atan2(u,v),0,atan2(y-Y,hypot(u,v)))
  }
  function steamer(u){
    const [x,z]=site.point(0,0)
    const ship=collier(kit,{x,z,a:site.a+PI,lip:u-8.3})
    scene.children.at(-1).name='Bilbao • Vapor mercante'
    chimneys.push({x:ship.x+11*sin(site.a),z:ship.z+11*cos(site.a),y:12.41,scale:.76,ship:true})
    at(site)
  }
  // 1894 railway loader at Olabeaga. A short siding and drop illustrate
  // the transfer, independently of the long-distance railway alignment.
  at(ore)
  steamer(19)
  apron(139,-25,26)
  // The head of the siding descends to the stockyard.
  const slope=atan2(5.39,96),run=hypot(96,5.39)
  b(-83.5,2.38,0,run,.61,4.81,oak,0,slope)
  for(const s of sides)b(-83.5,2.83,s*.835,run,.18,.13,iron,0,slope)
  for(let j=1;j<=12;j++){
    const x=-35.5-j*8,h=5.41-j*5.39/12
    block(x+4,0,8,4.8,h+.63)
    if(j<11)add(rock(1,h,4.3),x,h*.5-.19,0,1.31,h,4.31,grey)
  }
  const mound=new T.IcosahedronGeometry(.5,1)
  for(const s of sides)for(let i=0;i<5;i++){
    const x=-36-14*i,v=s*(11+2*sin(i)),h=2.74+.75*sin(i*7+s)
    add(mound,x,-.3,v,17,h*2,12,i%2?rust:0x71372a,i)
    block(x,v,15,11,h)
  }
  for(const x of [-35,-28,-21,-14,-7,0,7,13]){
    const low=x>=0?-7:0
    for(const s of sides){
      b(x,(low+5)/2,s*1.89,.44,5-low,.45,oak)
      beam(x,low,1.89*s,x,4.88,-1.89*s,.24,plank)
      if(x<13)beam(x,.18,1.89*s,x+(x===7?6:7),4.98,1.89*s,.25,oak)
      block(x,s*1.89,.44,.45,5)
    }
  }
  b(-11,5.13,0,49,.55,4.81,oak)
  block(-11,0,49,4.81,5.41,4.82)
  for(const s of sides){
    b(-11,5.54,s*.835,49,.17,.13,iron)
    b(-11,6.47,s*2.28,49,.11,.13,oak)
    for(let i=0;i<16;i++)b(i*3.2-35,5.92,s*2.28,.13,1.16,.13,plank)
    b(11.9,7.99,s*1.54,.34,5.23,.34,oak)
    beam(7.5,5.45,s*1.54,11.9,10.07,s*1.54,.21,plank)
    beam(11.9,10.16,s*1.54,18.5,2.55,s*1.02,.087,iron)
    beam(13,5.42,s*.92,19,2.41,s*.92,.28,iron)
    block(11.9,s*1.54,.34,.34,10.7)
  }
  b(11.9,10.54,0,.53,.42,3.96,oak)
  perch(11.9,0,10.75)
  b(16,3.78,0,6.76,.18,2,grey,0,-.466)
  b(16,3.91,0,6.76,.14,1.44,rust,0,-.466)
  for(let i=0;i<3;i++)block(14+2*i,0,2,2,5.8-i,3.9-i)
  for(const x of [-8,-2,4,10]){
    for(const s of sides)for(const k of sides)add(disk,x+s*1.5,6.06,k*.84,.93,.21,.93,coal,0,0,half)
    b(x,6.51,0,5.6,.38,2.43,iron)
    b(x,7.26,0,4.86,1.29,2.15,oak)
    b(x,7.93,0,4.56,.19,1.95,rust)
    for(const k of sides)for(const j of [-2,0,2])b(x+j,7.3,k*1.11,.12,1.43,.09,iron)
    block(x,0,5.6,2.45,8.04,5.4)
  }
  worker(5.93,1.53,1,5.41)
  finish('Bilbao • Cargadero de Olabeaga')
  const [ox,oz]=ore.point(19,0),focus=new T.Vector3(ox,7,oz)
  const pour=viewParts(scene,'Bilbao • Descarga de mineral',(t,{place,b})=>{
    place(ox,pavement+2.42,oz,ore.a)
    for(let i=0;i<43;i++){
      const dt=(i/43+t*.78)%1
      b(dt*1.85,-dt*(2+4.64*dt),sin(i*71)*(.61+dt*.25),.28,.26,.27,i%3?rust:0x703529,i+t,dt*7)
    }
  })

  function sailor(u,v,h,yaw,dry){
    offset(u,h,v,yaw)
    add(hull,0,0,0,1,1,1,0xffffff)
    b(0,6.78,-12,5.23,1.73,5.14,cream)
    b(0,7.69,-12,5.62,.26,5.48,oak)
    for(const s of sides){
      for(const j of [-1,0,1])b(s*2.63,7.12,-12+1.52*j,.1,.56,.81,green)
      b(s*4.15,6.58,0,.13,.14,17.91,oak)
      for(let j=-4;j<=4;j++)b(s*4.15,6.28,j*2.2,.09,.63,.1,iron)
    }
    for(const z of [-2,4]){
      b(0,6.34,z,5.26,.68,4.48,oak)
      for(let j=-3;j<=3;j++)b(0,6.75,z+.62*j,5.35,.17,.59,plank)
    }
    for(const z of [-7,8]){
      const high=z<0?27:24
      cylinder(0,(6+high)/2,z,.49,high-6,plank)
      cylinder(0,high-1.6,z,.54,1.77,cream)
      for(const s of sides){
        for(const j of [-1,0,1])beam(0,high-4,z,s*4.07,6.12,z+1.63*j,.061,iron)
        for(let j=1;j<=12;j++){
          const f=1-j/16
          b(4.07*s*f,high-4-f*(high-10.12),z,.057,.05,f*3.32,oak)
        }
      }
      if(!dry||z>0){
        const dz=z<0?-1:1
        beam(0,14,z,0,17,z+7*dz,.25,oak)
        beam(0,high-1,z,0,17,z+7*dz,.068,iron)
        beam(0,13.8,z,0,16.8,z+7*dz,.53,cream)
      }
      const x=u+sin(yaw)*z,d=v+cos(yaw)*z
      block(x,d,.52,.52,h+high)
      perch(x,d,h+high)
    }
    beam(0,26,-7,0,23,8,.074,iron)
    beam(0,6.36,17,0,8.64,25,.31,plank)
    beam(0,23,8,0,8.64,25,.084,iron)
    beam(0,26,-7,0,6.63,-18,.078,iron)
    offset(0,0,0)
    obstacle(...site.point(u,v),8.4,39,pavement+h+6.6,site.a+yaw)
    obstacle(...site.point(u-12*sin(yaw),v-12*cos(yaw)),5.6,5.5,pavement+h+7.82,site.a+yaw)
  }
  // Approx. 285 × 60 and 230 × 100 feet in the opening account.
  // https://www.bilbao.eus/bld/bitstream/handle/123456789/43978/pag06-07.pdf?sequence=1
  // Two closed basins on a raised rim. No later third dock or Carola.
  // Present museum 43.26615,-2.94634 projects near (1144,8451) in the
  // game. Preserve the longitudinal station and move up to the fitted bank.
  at(yard)
  apron(98,-73,102)
  for(const [v,len,wide] of [[0,79,17],[29,64,28]]){
    const center=-len/2-3
    b(center,0,v,len,.21,wide,0x6d6053)
    for(let k=0;k<4;k++){
      const h=.55+k*.57,w=2.15-k*.51
      for(const s of sides){
        const d=v+s*(wide/2+.92-w*.5)
        add(rock(len,h,w),center,h*.5,d,len,h,w,k===3?0xd4bf9e:0x998570)
      }
      add(rock(w,h,wide),-len-3+w/2,h/2,v,w,h,wide,0x998570)
    }
    b(-3,1.11,v,1.03,2.26,wide,green)
    for(let j=-3;j<=3;j++)b(-2.44,1.15,v+j*wide/7,.18,2.29,.19,iron)
    b(-3,2.26,v,1.33,.16,wide,oak)
    block(center,v,len+1.1,wide+2,2.34)
    for(const s of sides){
      for(const j of [-2,-1,0,1,2]){
        const x=center+j*len/5,d=v+s*(wide/2+.63)
        cylinder(x,2.55,d,.27,.68,iron)
        cylinder(x,2.91,d,.43,.09,iron)
      }
      const d=v+s*(wide/2-1.42)
      for(const k of sides)b(-10+k*.39,1.39,d,.075,2.72,.075,iron)
      for(let j=1;j<=8;j++)b(-10,.31*j,d,.84,.065,.084,iron)
    }
    for(let j=-6;j<=6;j++){
      const x=center+4.32*j
      b(x,.46,v,1.06,.71,2.28,oak)
      b(x,.87,v,.94,.18,1.86,plank)
      if(!v&&Math.abs(j)<3)for(const s of sides)
        beam(x,.51,s*7.37,x,4.82,s*3.95,.28,plank)
    }
  }
  sailor(-42.5,0,.96,half,true)
  worker(-23,-10.51,4,-.025)
  worker(-26,-10.7,6,-.025)

  function shed(u,v,length,open){
    const width=open?13:18,h=open?5.27:8.28
    if(!open){
      add(wall,u,h/2-.06,v,width,h+.12,length,brick)
      block(u,v,width,length,h)
    }
    add(G,u,h,v,width+1,2.75,length+.85,open?0x775241:0x9d4534)
    block(u,v,width+1,length+.85,h+2.75,h-.3)
    perch(u,v,h+2.75)
    for(let j=-4;j<=4;j++){
      const z=v+j*length/8
      b(u,h-.14,z,width+.68,.32,.24,oak)
      for(const s of sides){
        const x=u+s*width/2
        b(x,h/2-.06,z,.36,h+.12,.37,open?iron:0xd5996f)
        if(open){
          beam(x,h-1.61,z,x-s*1.89,h,z,.19,oak)
          block(x,z,.36,.37,h)
        }else if(j<4){
          b(x,h*.63,z+length/16,.15,3.94,3.12,green)
          b(x,h*.63,z+length/16,.21,4.02,.14,cream)
          b(x,h*.67,z+length/16,.21,.16,3.11,cream)
        }
      }
    }
    if(!open)for(const s of sides){
      b(u,2.46,v+s*length/2,6.72,5.04,.21,oak)
      b(u,5.09,v+s*length/2,7.66,.35,.45,cream)
    }
  }
  shed(-48,-41,46,false)
  shed(-41,73,43,false)
  shed(-78,-29,30,false)
  // Workshops face the basins across open lanes.
  const [cx,cz]=yard.point(-89,-30)
  add(new T.CylinderGeometry(.32,.5,1,12),-89,13,-30,3.36,26.2,3.36,rust)
  cylinder(-89,25.63,-30,2.68,.78,brick)
  block(-89,-30,3.36,3.36,26.1)
  chimneys.push({x:cx,y:pavement+26.1,z:cz,scale:1.04})
  finish('Bilbao • Diques Secos y talleres de ribera')

  // Open timber stores and a coaster with sails furled in port.
  at(timber)
  apron(52,-40,40)
  sailor(6,0,-2.97,PI,false)
  for(const s of sides)beam(3,-2.3,14*s,-.6,.37,19*s,.099,oak)
  shed(-25,0,66,true)
  for(const u of [-12,-23,-28,-43])for(let j=-2;j<=2;j++){
    const v=j*11.37,n=5+Math.abs((u+j)%6)
    for(let k=0;k<n;k++)b(u,.13+k*.248-.06,v,3.27,.241,8.86-.12*(k%3),k%2?plank:0xd0995b)
    for(const s of sides)b(u,n*.124-.06,v+s*2.32,3.31,n*.25,.11,iron)
    block(u,v,3.32,8.86,n*.25)
  }
  worker(-8,-13,1)
  worker(-8,-11,4)
  finish('Bilbao • Maderas de la vega de San Mamés')

  at(wharf)
  apron(59,-46,46)
  steamer(7.4)
  shed(-23.5,0,62,true)
  shed(-44,0,64,false)
  for(const s of sides){
    b(-4.18+s*1.47,.068,0,.15,.13,82,iron)
    for(let i=0;i<6;i++)for(let j=0;j<3;j++){
      const u=-20-2.28*j,v=s*(4.1+i*3.84)
      if(i%2===0){
        b(u,.83,v,1.93,1.78,2.47,plank)
        for(const k of sides)b(u,.83,v+k*.79,1.98,1.82,.095,oak)
      }else{
        cylinder(u,.78,v,1.46,1.66,oak)
        for(const h of [.19,1.33])cylinder(u,h,v,1.51,.12,iron)
      }
    }
    block(-22.28,s*13.7,6.59,21.8,1.79)
    worker(-9,s*12,4+s)
  }
  // Steam cranes on rails. Keep the jib and backstays fixed so they
  // remain visible at distance. Only the hoist and load move.
  for(const v of [0,27]){
    const x=-4.18
    offset(x,0,v)
    b(0,.63,0,3.77,.68,4.18,iron)
    cylinder(0,1.18,0,3.68,.6,rust)
    b(-1.68,2.62,0,3.13,2.33,2.95,green)
    b(-1.7,3.88,0,3.48,.21,3.42,coal)
    cylinder(-2.53,4.78,0,.49,2.07,iron)
    for(const s of sides){
      for(const k of sides)add(disk,s*1.47,.51,k*1.52,.83,.26,.83,coal,0,half)
      b(-1.16,2.96,s*1.49,1.43,.92,.11,cream)
      b(-1.16,2.96,s*1.56,1.27,.78,.08,coal)
      beam(0,1.37,s*.78,11.58,12,s*.22,.29,ochre)
      beam(-2.35,3.87,s*.98,0,8.5,s*.51,.17,iron)
      beam(.67,1.43,s*.78,0,8.5,s*.51,.25,iron)
      beam(0,8.51,s*.51,11.58,12,s*.23,.088,iron)
    }
    add(disk,11.58,12,0,.87,.61,.87,iron,0,0,half)
    for(let i=0;i<8;i++)b(1.45+i*1.39,2.7+i*1.275,0,.15,.14,1.52-.128*i,iron,0,.74)
    block(x-1,v,5.11,4.18,8.69)
    for(let j=1;j<=5;j++)block(x+j*2.25,v,2.3,1.54,8.97+j*.72,j*2-.45)
    perch(x+11.58,v,12.44)
    if(v)b(11.58,7.62,0,.068,8.8,.068,iron)
  }
  offset(0,0,0)
  paving.finish()
  finish('Bilbao • Grúas y tinglados de Abandoibarra')
  const [wx,wz]=wharf.point(7.4,0),hook=new T.Vector3(wx,8,wz)
  const load=movingObstacle(obstacle,2.1,1.7)
  const hoist=viewParts(scene,'Bilbao • Izado de un fardo',(t,{place,b})=>{
    place(wx,pavement,wz,wharf.a)
    const bottom=1.84-5.73*cos(.42*t)
    b(0,7.6+bottom*.5,0,.072,8.8-bottom,.072,iron)
    b(0,bottom+.71,0,2.06,1.42,1.57,0xd7b37a)
    for(const s of sides){
      b(s*.84,bottom+.71,0,.089,1.46,1.62,oak)
      b(s*.42,bottom+2.31,0,.068,2.01,.068,iron,0,s*.441)
    }
    load(wx,wz,pavement+bottom+1.43,wharf.a)
  })
  return (time,camera)=>{
    pour(time,camera.position.distanceToSquared(focus)<550**2)
    hoist(time,camera.position.distanceToSquared(hook)<620**2)
  }
}
