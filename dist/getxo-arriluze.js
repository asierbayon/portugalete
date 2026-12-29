// The counter-mole before the opening of the light. The completed structure
// measured 1,148 m. Its progress in the year shown and the railway layout
// are interpretive. The 9 m crest and 60 t lift follow the local accounts.
import * as T from './three.js'
import {walkway} from './walkway.js'
import {movingParts,movingObstacle,shuttle} from './motion.js'
import {walker} from './people.js'
import {villager} from './market.js'

const {PI,sin,cos,hypot,atan2}=Math
const angle=.55-PI,s=sin(angle),c=cos(angle)
const level=4.8,length=816,axis=length-12,pickup=9,outreach=25
export const molePoint=(u,v=0)=>[1346+s*u+c*v,-1420+c*u-s*v]
const [x,z]=molePoint(axis), [rootX,rootZ]=molePoint(59)
export const arriluzePoints=[
  ['Contramuelle de Arriluze',rootX,rootZ,41,'Sigue las vías desde Punta Begoña hasta el frente de las obras. Allí asoman dos muros de bloques. Entre ellos se vierte el hormigón que forma el núcleo del dique. La posición del frente en el verano de 1900 es aproximada.',[rootX+68,33,rootZ+57,-.875,-.314],
    'Ayuntamiento de Getxo · Las obras del puerto exterior','https://www.getxo.eus/es/turismo/deapie/Evaristo-de-Churruca','arriluze'],
  ['Grúa Titán de Algorta',x,z,21,'Una dinamo de 260 voltios alimentaba los tres motores de la Titán. Pasa bajo el pórtico y sigue el bloque de sesenta toneladas desde la vagoneta. Desde la punta de la pluma verás girar las poleas al bajar la carga.',[x-45,24,z+23,1.098,-.224],
    'Biblioteca Foral de Bizkaia · La grúa Titán','https://liburutegibiltegi.bizkaia.eus/handle/20.500.11938/82504','titan']
]
const steel=0x344442,rust=0x7d4631,lead=0x52534e,rail=0x766e60,oak=0x795334
const stone=0xb69e80,limestone=0xcebb9e,sand=0xc6ac88,iron=0x262e33

export function arriluze(kit,perch){
  const {scene,obstacle,place,b,add,rock,finish,cylinder,inlay,glass,G}=kit
  const deck=walkway(scene,'Arriluze • Coronación del contramuelle',kit.cutStone)
  const pt=(u,v)=>{
    const [X,Z]=molePoint(u,v)
    return [X,level,Z,v/4,u/4]
  }
  // Split the walking mesh into short sections. A single rotated rectangle
  // would fill almost the whole bay in the walkable surface index.
  for(let u=0;u<length;u+=12){
    deck.quad(pt(u,-4.5),pt(u+12,-4.5),pt(u+12,4.5),pt(u,4.5))
    const [X,Z]=molePoint(u+6)
    place(X,level,Z,angle)
    add(rock(9,6,12),0,-3.04,0,9,6,12,stone)
    for(const a of [-1,1]){
      b(4.46*a,-.14,0,.24,.25,11.98,limestone)
      b(3.21*a,.072,0,.14,.12,12,rail)
      b(4.49*a,-4.43,0,.12,1.54,12,0x676650)
      for(let j=0;j<4;j++){
        const k=u+j*3+13*a
        b(5.36*a,-4.06+.39*sin(k),j*3-4.55,3.8,2.4,3.3,k%3?0x8e816b:0x746e60,.3*sin(k),.5*cos(k),.35*sin(1.7*k))
      }
    }
    for(let j=-4;j<4;j++)b(0,.026,j*1.5+.75,7.23,.052,.25,oak)
    if(u%96===84||u===length-12)finish('Arriluze • Raíles y escollera')
  }
  deck.finish()
  // Two block walls with poured infill, 9 x 6 m in section. Stagger the
  // courses at the unfinished end and leave the underwater lift path clear.
  // https://www.bilbaoport.eus/wp-content/uploads/downloads/2013/01/memoria2003.pdf#page=43
  for(const a of [-1,1]){
    for(let i=0;i<3;i++){
      const [X,Z]=molePoint(length+1.8+i*3.6,a*3)
      place(X,0,Z,angle)
      b(0,.03,0,3,2.46,3.59,0x928670)
      if(i===0)b(0,2.49,0,3,2.46,3.59,limestone)
      obstacle(X,Z,3,3.6,i===0?3.72:1.26,angle)
    }
    for(let i=0;i<5;i++){
      const [X,Z]=molePoint(length+1.5+i*3.1,a*(5.78+.38*sin(i)))
      const y=.42*sin(i+a)-.18
      place(X,y,Z,angle)
      b(0,0,0,3.5,2.6,3.6,i%2?stone:0x988673,.23*cos(i),.3*sin(i),.37*cos(i))
      obstacle(X,Z,3.5,3.6,y+1.75,angle)
    }
  }
  finish('Arriluze • Frente de hormigonado')
  // Narrow ballast carts under the wider crane runway.
  const wheel=new T.CylinderGeometry(.5,.5,1,14)
  for(const u of [36,43,50,73,314,629,779,786,axis+pickup]){
    const [X,Z]=molePoint(u)
    place(X,level,Z,angle)
    b(0,.66,0,3.37,.3,4.77,oak)
    for(const a of [-1,1]){
      b(a*1.61,.68,0,.17,.37,4.88,iron)
      for(const v of [-1.57,1.57])add(wheel,a*1.25,.36,v,.65,.16,.65,iron,0,PI/2)
      b(a*.98,.88,0,.26,.18,4.36,oak)
    }
    if(u!==axis+pickup)b(0,2.2,0,3,2.46,3.6,u%2?limestone:sand)
    obstacle(X,Z,3.37,4.88,level+(u===axis+pickup?.97:3.43),angle)
  }
  for(const a of [-1,1]){
    const [X,Z]=molePoint(0,a*1.25)
    place(X,level,Z,angle)
    b(0,.063,length/2,.12,.083,length,rail)
  }
  finish('Arriluze • Vagonetas de bloques')

  place(x,level,z,angle)
  // Rails ascend the length of the work. On the machine, all positions
  // are local to the slewing ring, positive Z toward the open water.
  function girder(x1,y1,z1,x2,y2,z2,width,color=steel){
    const dx=x2-x1,dy=y2-y1,dz=z2-z1
    b((x1+x2)/2,(y1+y2)/2,(z1+z2)/2,width,width,hypot(dx,dy,dz)+.035,
      color,atan2(dx,dz),0,-atan2(dy,hypot(dx,dz)))
  }
  for(const a of [-1,1]){
    b(a*3.21,1.29,0,.68,.85,11.45,steel)
    for(const v of [-4.3,4.3]){
      const [X,Z]=molePoint(axis+v,a*3.21)
      obstacle(X,Z,1.04,3,level+9.3,angle)
      for(const u of [-.68,.68]){
        add(wheel,3.21*a,.72,v+u,1.19,.47,1.19,iron,0,PI/2)
        add(wheel,3.49*a,.72,v+u,.56,.11,.56,rust,0,PI/2)
      }
      girder(a*3.21,1.51,v,a*2.88,8.48,v*.59,.54)
      girder(a*3.21,1.51,v,a*2.88,8.48,-v*.59,.27,rust)
    }
    b(a*3.21,8.59,0,.58,.73,8.64,steel)
    b(a*3.31,9.78,0,.077,.09,8.56,rust)
    for(let i=-4;i<=4;i++)b(a*3.31,9.33,i,.064,1,.064,rust)
  }
  b(0,8.77,0,7.24,.36,8.64,lead)
  cylinder(0,9.39,0,6.43,.95,iron)
  cylinder(0,9.91,0,6.73,.27,rust)
  // Exposed roller race below the turntable. The drive details and
  // reeving are interpretive. The triangular profile is visible in pair 4.
  // https://elbolintxies.wordpress.com/2015/11/27/santurtzi-1900-los-pares-estereoscopicos-de-un-fotografo-anonimo/
  cylinder(0,9.06,0,6.73,.21,lead)
  for(let i=0;i<26;i++){
    const r=i*PI/13
    add(wheel,3.26*sin(r),9.48,3.26*cos(r),.61,.27,.61,rail,r,0,PI/2)
    add(wheel,3.41*sin(r),9.48,3.41*cos(r),.21,.08,.21,iron,r,0,PI/2)
  }
  b(0,10.22,0,5.86,.51,6.15,steel)
  obstacle(x,z,7.2,8.7,level+10.44,angle,level+8.13)
  // Tapered rear housing, counterweights and a glazed operator's cabin.
  b(0,12.39,-14.4,4.72,3.91,7.5,0x6b5144)
  add(G,0,14.32,-14.4,5.21,1.24,7.96,lead)
  b(0,9.85,-16.3,4.85,.94,3.3,iron)
  for(let k=0;k<4;k++)b(0,8.99-k*.65,-16.3,4.68,.61,3.12,0x695f50)
  b(0,9.21,4.88,3.64,2.55,3.41,oak)
  b(0,7.88,4.88,3.94,.18,3.78,iron)
  for(const a of [-1,1]){
    kit.offset(0,0,4.88,a*PI/2)
    for(let j=-1;j<=1;j++)inlay(j,9.33,1.84,.9,1.4,glass)
  }
  kit.offset(0,0,0)
  for(let j=-1;j<=1;j++)inlay(j,9.33,6.61,.9,1.4,glass)
  for(const a of [-1,1]){
    // Ladder on the outer face of the rear leg, above its wheel truck.
    for(const v of [-.32,.32])girder(a*3.59,1.52,-4.3+v,a*3.52,8.94,-2.46+v,.07,iron)
    for(let i=0;i<20;i++)b(a*(3.59-.0035*i),1.71+i*.37,-4.25+.092*i,.074,.068,.72,rail)
    for(const v of [-4.3,4.3]){
      b(3.43*a,1.01,v,.12,.43,2.52,lead)
      for(const d of [-.68,.68])add(wheel,3.56*a,.72,v+d,.3,.14,.3,rail,0,PI/2)
    }
    for(const h of [10.47,14.11])b(2.51*a,h,5,.31,.35,46.6,steel)
    b(2.5*a,10.26,17.5,.29,.09,21.5,rail)
    b(2.5*a,14.22,27.78,.41,.42,.55,rust)
    girder(a*2.51,14.11,-3.61,-a*1.72,22.37,0,.14)
    girder(a*2.51,14.11,3.61,-a*1.72,22.37,0,.14)
    for(let j=-6;j<=9;j++){
      const v=-18+(j+6)*3
      b(2.51*a,12.29,v,.16,3.62,.16,rust)
      if(j===9)continue
      girder(2.51*a,10.47,v,2.51*a,14.11,v+3,.17)
      girder(2.51*a,14.11,v,2.51*a,10.47,v+3,.134)
    }
    for(const v of [-3.61,3.61])girder(2.51*a,14.11,v,1.72*a,22.37,0,.35)
    for(const u of [-17,16,27.78])girder(1.72*a,22.37,0,2.51*a,14.11,u,.104,iron)
    for(let j=0;j<=15;j++)b(2.51*a,14.69,-17.8+j*3,.062,1.12,.062,rust)
    b(2.51*a,15.23,5,.067,.067,46,rust)
  }
  for(let j=-6;j<=9;j++){
    b(0,14.1,j*3,5.32,.19,.25,steel)
    b(0,10.51,j*3,5.28,.19,.21,steel)
  }
  b(0,22.37,0,4.08,.38,.38,steel)
  perch(x,level+22.56,z)
  for(const [u,w,d,top,under] of [[5,5.31,46.6,15.26,10.26],[0,5,7.65,22.56,14],[-14.3,5,8,15.56,6.69],[4.88,3.94,3.77,10.47,7.77]]){
    const [X,Z]=molePoint(axis+u)
    obstacle(X,Z,w,d,level+top,angle,level+under)
  }
  for(const a of [-1,1]){
    const [X,Z]=molePoint(axis+27.78,a*2.51)
    perch(X,level+15.26,Z)
  }
  finish('Arriluze • Grúa Titán')
  const move=movingObstacle(obstacle,3,3.6)
  // The truck waits beyond the cab, so the falls never cross the pivot.
  // Time is compressed, with a pause for a full lowering/raising cycle.
  const run=outreach-pickup,speed=1.48,ramp=1.9,stop=8,travel=run/speed+ramp
  movingParts(scene,'Arriluze • Carro y aparejo',(time,parts)=>{
    const {distance}=shuttle(time,run,speed,stop,ramp)
    const u=distance+pickup
    const [X,Z]=molePoint(axis+u)
    // Take up the slings before traversing. At each end allow space
    // for the load to settle at the level of the truck or of the sea.
    const phase=time%(travel+stop)-travel
    const dip=phase>0?sin(PI*phase/stop)**2:0
    const h=5.02-dip*(distance>run/2?8.03:2.82)
    parts.place(X,level,Z,angle)
    parts.b(0,9.83,0,4.64,.52,2.94,rust)
    for(const a of [-1,1])for(const v of [-1,1]){
      parts.add(parts.disk,a*2.41,9.9,v*1.05,.63,.24,.63,iron,0,PI/2)
      parts.add(parts.disk,a*2.56,9.9,v*1.05,.32,.11,.32,rail,0,PI/2)
      const y=h+1.78
      for(const dz of [-.31,.31])parts.b(a*1.06,(9.61+y)/2,v+dz,.052,9.61-y,.052,iron)
      parts.add(parts.disk,a*1.06,y,v,.66,.23,.66,iron,0,PI/2)
      parts.b(a*1.19,y,v,.055,.094,.59,rail,0,0,(5.02-h)/.31)
      parts.b(a*.91,h+1.64,v,.1,.56,.24,rust)
      parts.add(parts.disk,a*1.07,y,v,.16,.39,.16,lead,0,PI/2)
    }
    parts.b(0,h+1.39,0,2.44,.28,2.91,lead)
    parts.b(0,h,0,3,2.46,3.6,limestone)
    move(X,Z,level+h+2.11,angle)
  })
  const men=[1,4,7,10].map(i=>({...villager(i,false),workshirt:true,style:1,coat:i%2?0xe7d5b9:0x7896a1}))
  movingParts(scene,'Arriluze • Cuadrilla',(time,parts)=>{
    for(const [i,[u,v,a]] of [[59,2.2,.3],[61,2.29,3.6],[axis-9,-2.61,.35],[axis+8,2.6,-.33]].entries()){
      const [X,Z]=molePoint(u,v)
      parts.place(X,level+.043,Z,angle+a)
      walker(parts,men[i],0,0,0,.23*sin(time+i),.02,i===3?{reach:2.52+.54*sin(time*2.6),bend:2.55,hold({b},x,y,z){
        b(x,y+.27,z,.025,.73,.027,oak)
        b(x+.18,y+.52,z,.35,.23,.022,0xb33524)
      }}:null)
    }
  })
}
