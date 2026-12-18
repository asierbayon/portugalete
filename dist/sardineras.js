// The catch comes up the slip in shallow wicker trays. Keep the hands,
// head pads and baskets in the same local coordinates as each carrier.
import * as T from './three.js'
import {fixedParts,movingParts,shuttle,movingObstacle} from './motion.js'
import {torrePoint,portPoint as at,portYaw,shoreline} from './santurce-plan.js'
import {walker} from './people.js'
import {round,villager} from './market.js'
import {lamp} from './santurce-quay.js'
const {sin,cos,PI,atan2,hypot}=Math
const oak=0x73452d,linen=0xf8ebce,wicker=0xc69052,reed=0xe3bc78,rope=0xb58e59
const tray=new T.CylinderGeometry(.5,.37,1,14),silver=0xb7c5c3,slate=0x405a69
const eye=0x243239
function seller(i){
  return {...villager(i,true),headscarf:[linen,0x843e30,0x3c4d5a,0xb88b69][i%4],
    blouse:true,frock:[0x434450,0x3d5655,0x6a473a,0x984838,0x755970][i%5]}
}
function sailor(i){
  return {...villager(i,false),style:1,workshirt:true,hat:i%2?0x3b424c:0x6e3026,
    coat:[0x748d96,linen,0xc6af98][i%3]}
}
function catchTray({add,b,disk},x,y,z,r=1,full=true){
  add(tray,x,y+.118*r,z,.763*r,.24*r,.73*r,wicker)
  add(disk,x,y+.24*r,z,.727*r,.008,.707*r,oak)
  for(let j=0;j<4;j++){
    const w=(.62+j*.055)*r
    add(disk,x,y+r*(j*.06+.063),z,w,.031*r,w*.96,j%2?reed:0x9e6339)
  }
  for(let j=0;j<12;j++){
    const a=j*PI/6
    b(x+.336*r*sin(a),y+.136*r,z+.32*r*cos(a),.025*r,.25*r,.029*r,reed,a,0,.34)
  }
  if(!full)return
  for(let j=-2;j<=2;j++){
    const u=x+j*.105*r,v=z+.03*r*sin(j*32),h=y+r*(.31-.007*j*j),s=j%2?1:-1
    add(round,u,h,v,.103*r,.088*r,.348*r,silver)
    add(round,u,h+.022*r,v,.089*r,.065*r,.33*r,j%2?slate:0x608084)
    for(const k of [-1,1])b(u+k*r*.026,h,v-s*.18*r,.039*r,.025*r,.091*r,slate,-s*k*.66)
    add(round,u+.014*r,h+.04*r,v+s*.123*r,.026*r,.019*r,.026*r,eye)
  }
}
function line({b},a,c,w,color){
  const [x,y,z]=a,dx=c[0]-x,dy=c[1]-y,dz=c[2]-z
  b(x+dx/2,y+dy/2,z+dz/2,w,w,hypot(dx,dy,dz)+w*.15,color,atan2(dx,dz),0,-atan2(dy,hypot(dx,dz)))
}
// Dark, corked nets hang in loops against the tide wall in the contemporary
// photographs. Their mesh and floats share the same sagging head rope.
function dryingNet(parts,x,z,u,v,y,h){
  const {place,add}=parts,d=hypot(u-x,v-z)
  place((x+u)/2,y,(z+v)/2,atan2(u-x,v-z))
  const node=(i,j)=>{
    const t=i/26,loop=sin(t*PI)
    return [-.51-.27*loop-.046*j+.05*sin(i*2+j),-h*j/7-.64*loop+.082*cos(t*PI*6),d*(t-.5)]
  }
  for(let i=0;i<26;i++){
    const a=node(i,0)
    line(parts,a,node(i+1,0),.047,rope)
    if(i%2===0)add(round,...a,.14,.15,.189,wicker)
    for(let j=0;j<7;j++)for(const s of [0,1])
      line(parts,node(i,j+s),node(i+1,j+1-s),.016,j%2?0x3e4032:0x513e26)
  }
}
export function sardineras(scene,surface,obstacle){
  const lamps=scene.userData.quayLights=[new T.Vector3(lamp[0],9.638,lamp[1])]
  fixedParts(scene,'Santurce • Faroles',({place,b,add,disk})=>{
    for(const [x,z] of [[-645,-1198],[-661,-1214],[-652,-1270],[-612.8,-1295],[-596,-1322],
      [-661.77,-1176],[-650.3,-1145],[-675,-1246],[-686,-1283],[-694,-1320],at(30.61,43.17),
      torrePoint(19.4,17),torrePoint(19.6,-9),[-724.4,-1452],[-753,-1532],[-777,-1590],
      [-791,-1644],[-799,-1690],[-815,-1713],[-800,-1759],[-836,-1741]]){
      const y=surface(x,z),iron=0x29423e
      place(x,y,z)
      for(const [h,w,l] of [[.21,.47,.42],[.63,.278,.81],[2.25,.13,3.09],
        [3.67,.295,.17],[3.82,.54,.111],[4.47,.634,.089],[4.64,.262,.13]])
        add(disk,0,h,0,w,l,w,iron)
      add(disk,0,4.144,0,.42,.56,.42,0xffe8b7)
      for(const s of [-1,1])for(const k of [-1,1])b(s*.205,4.14,k*.205,.047,.61,.047,iron)
      add(round,0,4.55,0,.62,.26,.62,iron)
      lamps.push(new T.Vector3(x,y+4.13,z))
      obstacle(x,z,.39,.39,y+4.71)
      scene.userData.perches.push({x,z,y:y+4.7})
    }
  })
  const stalls=[[24.38,20.75,-.14],[27.19,20.95,.27],[25.91,23.72,-1.01],
    [34.25,23.31,-.23],[37.25,21.79,1.32]]
  const groups=stalls.map(([u,v,angle],i)=>{
    const [x,z]=at(u,v),a=angle+portYaw
    return {x,z,a,y:surface(x,z),i,vendor:seller(i),customer:i%2?seller(i+7):sailor(i+2)}
  })
  fixedParts(scene,'Santurce • Cestos y redes',parts=>{
    const {place,b,add,disk}=parts
    for(const {x,z,y,a,i} of groups){
      place(x,y,z,a)
      obstacle(x,z,1.57,1.09,y+.83,a)
      b(0,.152,0,1.55,.29,.742,oak)
      for(const s of [-1,1])for(let k=0;k<3;k++)
        b(0,.065+k*.105,.38*s,1.65,.093,.047,k===1?0x905c35:wicker)
      catchTray(parts,-.411,.304,0,1)
      catchTray(parts,.387,.304,0,.93)
      catchTray(parts,.94,.015,.23,1.18,false)
      if(i%2===0){
        add(disk,.976,.37,.23,.9,.025,.9,reed)
        add(disk,.976,.386,.23,.83,.019,.83,oak)
      }
    }
    // Mooring rings, rolled cordage and the casks by the lamp.
    for(const [x,z] of [at(43.38,12),at(43.13,13.28),at(17.12,41.29),at(13.65,41.31),
      at(-15.31,32.11),at(-16.15,32.22),at(-20,32.03),at(35.26,-1.28),at(33.93,-1.17)]){
      const y=surface(x,z)
      place(x,y,z)
      add(disk,0,.482,0,.734,.957,.734,0x8a592f)
      for(const h of [.1,.33,.73,.91])add(disk,0,h,0,.77,.055,.77,0x393937)
      add(disk,0,.971,0,.699,.046,.699,wicker)
      obstacle(x,z,.73,.73,y+.99)
    }
    for(const [x,z] of [at(43.05,7.8),at(-12,32.47),at(26.19,-1.54)]){
      place(x,surface(x,z),z)
      for(let i=0;i<6;i++)add(disk,0,.049+i*.076,0,.72-.045*i,.077,.72-.045*i,rope)
      add(disk,0,.49,0,.22,.012,.22,oak)
    }
    for(const [z,Z] of [[-1156,-1166],[-1167,-1177],[-1180,-1196],[-1198,-1210]])
      dryingNet(parts,shoreline(z),z,shoreline(Z),Z,3.51,2.05)
  })
  // Shoppers haggle, and the fishermen pass sardines across the baskets.
  movingParts(scene,'Santurce • Venta de la sardina',(t,parts)=>{
    for(const {x,z,a,i,vendor,customer} of groups){
      for(const side of [-1,1]){
        const phase=t*1.56+i*4.2+side*.62
        const u=x+side*.79*sin(a),v=z+side*.79*cos(a)
        parts.place(u,surface(u,v),v,a+(side>0?PI:0))
        walker(parts,side<0?vendor:customer,0,0,0,.34*cos(phase*.77),.13*sin(phase),{
          reach:.62+.19*cos(phase),bend:1.43+.76*sin(phase),
          hold({add},x,y,z){
            if(side<0)add(round,x,y+.057,z+.046,.204,.06,.063,silver,.16)
          }
        })
      }
    }
  })
  const journeys=[
    [...at(29.12,22),...at(29.12,.34)],[...at(32.2,21),...at(32.18,-1.4)],
    [-660,-1264,-674,-1261.28],[-659,-1210,-660,-1188],
    [...at(-21.3,33.1),...at(-31.43,33.1)],[-678,-1240,-687,-1279]
  ].map(([x,z,u,v],i)=>({x,z,dx:u-x,dz:v-z,length:hypot(u-x,v-z),
    actor:i<4?seller(6+i):sailor(i),move:movingObstacle(obstacle,.53,.53)}))
  movingParts(scene,'Santurce • De la rampa a la villa',(t,parts)=>{
    for(const [i,{x,z,dx,dz,length,actor,move}] of journeys.entries()){
      const {distance,pace,turn,travelled}=shuttle(t+i*7,length,1.15+.033*i,2.4,.85)
      const u=x+dx*distance/length,v=z+dz*distance/length,h=surface(u,v)
      const a=atan2(dx,dz)+turn,step=travelled*5.1,bounce=pace*.037*(1-cos(2*step))
      parts.place(u,h,v,a)
      walker(parts,actor,bounce,.33*pace*sin(step),.143*pace*cos(step),.24*sin(i+t),.038*cos(t))
      if(i<4){
        parts.add(round,0,1.823+bounce,0,.43,.128,.383,linen)
        catchTray(parts,0,1.861+bounce,0,.93)
      }
      move(u,v,h+(i<4?2.21:1.77),a)
    }
  })
}
