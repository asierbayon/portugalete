import * as T from './three.js'
import {walkway} from './walkway.js'
import {walker,outfit} from './people.js'

const {PI,atan2,hypot,sin,cos}=Math
const sides=[-1,1],iron=0x343b3c,steel=0x536264,wood=0x714833,brick=0xad573c,
  rust=0x8c412d,stone=0xb6a087,cream=0xeed6aa,oak=0x976440,slate=0x525c63

function stop(id,name,x,z,r,text,[u,h,v,pitch],label,url){
  return [name,x,z,r,text,[u,h,v,atan2(x-u,v-z),pitch],label,url,id]
}

export const zorrozaPoints=[
  stop('zorroza','Los talleres de Zorroza',458,5744,37,
    'Busca las calderas tumbadas junto al muelle. En 1892 la Revista Minera describía tres talleres de calderería, fundición y ajuste. En el patio se montaban las grandes piezas de hierro. La disposición de las naves es aproximada.',
    [552,49,5689,-.35],'Los talleres en 1892 · Revista Minera (PDF)','https://info.igme.es/biblioteca/ficheros/RevistaMinera/Revista_43_1_1892.pdf#page=193'),
  stop('puente-alzola','El puente de Alzola',110,5731,24,
    'Mira a través de las cruces de hierro. Dos cajones paralelos llevan las vías de Bilbao a Portugalete de una orilla a otra del Cadagua. El puente une Zorroza con Burceña sin una sola pila en el río.',
    [163,19,5693,-.17],'El puente del Cadagua · Ezagutu Barakaldo','https://ezagutubarakaldo.net/puentes-alzola-y-galindo-fichas-patrimonio/'),
  stop('estacion-zorroza','La estación de Zorroza',237,6176,20,
    'Desde 1890 los viajeros de Valmaseda podían enlazar aquí con el tren de Bilbao a Portugalete. En 1898 se abrió la prolongación hasta Bilbao. Se recrea el andén de vía ancha y se simplifica el trazado de las vías.',
    [197,20,6144,-.23],'Los ferrocarriles y Bilbao · Fundación de los Ferrocarriles Españoles (PDF)','https://www.docutren.com/historiaferroviaria/Vitoria2012/pdf/1070.pdf#page=14')
]

export function buildZorroza(kit){
  const {scene,obstacle,place,offset,add,b,rock,wall,G,H,cylinder,finish,cutStone,glass,inlay}=kit
  const perches=scene.userData.perches??=[]
  const disk=new T.CylinderGeometry(.5,.5,1,16),parts={b,add,disk}
  const masonry=(x,y,z,w,h,d,c=stone)=>add(rock(w,h,d),x,y,z,w,h,d,c)
  function person(i){
    walker(parts,{...outfit(i),skin:0xc58b66,coat:[0x546470,0x956847,cream][i%3],
      hat:iron,style:1,workshirt:true},0,0,0,.25,0)
  }
  function plot(x,z,y,a){
    const point=(u,v)=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]
    function block(u,v,w,d,h,under){
      obstacle(...point(u,v),w,d,y+h,a,under===undefined?0:y+under)
    }
    function perch(u,v,h){
      const [x,z]=point(u,v)
      perches.push({x,y:y+h,z})
    }
    function paving(path,u,v,w,d){
      function corner(i,j){
        const [x,z]=point(u+i*w/2,v+j*d/2)
        return [x,y,z,i*w/16,j*d/16]
      }
      path.quad(corner(-1,-1),corner(-1,1),corner(1,1),corner(1,-1))
    }
    place(x,y,z,a)
    return {point,block,perch,paving}
  }
  const paving=walkway(scene,'Zorroza • Muelle y andén',new T.MeshLambertMaterial({map:cutStone.map,color:stone}))

  // The surviving office site (43.28696,-2.97001) projects across the
  // model channel. Fit the older shops to the point between the two banks.
  // Revista Minera, 1892, pp. 366–368, describes the plant and open assembly yard.
  // Exclude the 20th-century office, power house and riverside flour mill.
  const yard=plot(438,5764,4.87,-.19)
  yard.paving(paving,0,0,136,138)
  masonry(0,-3.64,0,136,7.27,138,0x8b7b6a)
  masonry(67.7,-.19,0,1.3,.38,138,0xcab493)
  for(let i=-3;i<=3;i++){
    cylinder(66.9,.35,20*i,.55,.72,iron)
    cylinder(66.9,.76,20*i,.79,.15,iron)
  }
  function shop(u,v,w,d,h,c){
    offset(u,0,v)
    masonry(0,.64,0,w+.34,1.28,d+.34,0x877666)
    add(wall,0,(h+1.22)/2,0,w,h-1.22,d,c)
    add(G,0,h,0,w+.9,w*.2,d+.9,slate)
    b(0,h+w*.2,0,.42,.3,d+.96,iron)
    for(const s of sides){
      offset(u,0,v+s*d/2,s===1?0:PI)
      b(0,2.88,.08,5.4,5.76,.18,0x322c27)
      for(const t of sides){
        b(t*3.93,2.86,.22,2.56,5.72,.21,wood)
        b(t*3.93,2.86,.36,.15,6.17,.13,oak,0,t*.4)
        b(t*3.93,5.5,.36,2.5,.17,.13,oak)
      }
      b(0,6,.25,10.84,.24,.25,iron)
      offset(u+s*w/2,0,v,s*PI/2)
      const n=Math.round(d/5.5),step=d/n
      for(let j=0;j<n;j++){
        const x=(j+.5)*step-d/2
        b(x-step/2,h/2,.12,.43,h,.32,rust)
        inlay(x,h*.58,.033,step*.55,h*.46,glass)
        b(x,h*.35,.1,step*.62,.18,.34,cream)
        b(x,h*.81,.1,step*.62,.2,.29,brick)
      }
    }
    // Raised continuous ridge ventilator over the foundry cupolas.
    if(h>10){
      offset(u,0,v)
      b(0,h+w*.2+.22,0,3.8,1.7,d*.72,iron)
      add(G,0,h+w*.2+1.07,0,4.5,.82,d*.74,slate)
    }
    const top=h+w*.2+(h>10?1.89:.15)
    yard.block(u,v,w+.8,d+.8,top)
    yard.perch(u,v,top)
  }
  shop(-44,11,22,82,11.2,brick)
  shop(-14,4,22,70,9.3,0xc48355)
  shop(12,9,20,80,8.6,0xac6747)
  offset(-46,0,-45)
  masonry(0,3,0,6,6,6,rust)
  add(new T.CylinderGeometry(.29,.5,1,16),0,21,0,5,32,5,brick)
  for(let i=0;i<6;i++)cylinder(0,7+i*5,0,5.04-i*.33,.23,iron)
  cylinder(0,36.64,0,3.6,.81,rust)
  cylinder(0,37.08,0,2.55,.09,iron)
  yard.block(-46,-45,6,6,37.12)
  const [x,z]=yard.point(-46,-45)
  kit.chimneys?.push({x,z,y:42,scale:1.13,ship:true,strength:.74})

  // Riveted boiler shells on timber cradles, with tube plates facing the river.
  for(const [i,v] of [-38,-30,-22].entries()){
    offset(45,0,v)
    const length=11+i*2
    for(const s of sides){
      b(s*3,.32,0,.87,.64,4.6,wood)
      for(const t of sides)b(s*3,.93,t*1.52,.83,1.03,.62,oak,0,0,t*.41)
    }
    add(disk,0,2.32,0,3.42,length,3.42,i===1?rust:steel,0,PI/2)
    for(let j=-2;j<=2;j++)add(disk,j*(length-.22)/4,2.32,0,3.55,.24,3.55,iron,0,PI/2)
    add(disk,length/2+.03,2.32,0,3.22,.09,3.22,0x94735a,0,PI/2)
    for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++)if(j*j+k*k<=5)
      add(disk,length/2+.09,2.32+j*.52,k*.52,.31,.06,.31,iron,0,PI/2)
    cylinder(1,4.23,0,1.15,.84,steel)
    cylinder(1,4.68,0,1.44,.15,iron)
    yard.block(45,v,length,4.4,4.76)
  }
  // A pair of lattice girders being assembled on trestles.
  for(const u of [37,45]){
    offset(u,0,21)
    for(const h of [1.32,5.36])b(0,h,0,.64,.34,39,iron)
    for(let i=-3;i<=3;i++){
      const v=i*5.5
      b(0,.57,v,2.8,1.16,1.4,wood)
      for(const s of sides)b(0,3.34,v,.22,.21,hypot(5.5,4.04),steel,0,0,s*atan2(4.04,5.5))
      b(0,3.34,v-2.75,.42,4.15,.36,iron)
    }
    b(0,3.34,19.25,.42,4.15,.36,iron)
    yard.block(u,21,1.2,39,5.53)
    yard.perch(u,21,5.53)
  }
  for(const [i,[u,v,a]] of [[42,-34,.1],[51,-26,-.4],[39,13,-1.7],[40,14,2.6],[49,26,-1.5]].entries()){
    offset(u,0,v,a)
    person(i)
  }
  finish('Zorroza • Calderería, fundición y ajuste')

  // Projected centre (43.280758,-2.975539) = (110,5771). Slide 40 m to
  // the model Cadagua. The two 5.4 m deep trusses share masonry abutments.
  // https://patrimonioindustrialdeeuskadi.com/elemento/puente-de-alzola/
  const level=5.7,a=-.15,half=33.4
  const bridge=plot(110,5731,level,a)
  const deck=walkway(scene,'Zorroza • Tablero del Cadagua',new T.MeshLambertMaterial({color:0x746558}))
  bridge.paving(deck,0,0,10,half*2)
  deck.finish().userData.underside=level-.62
  b(0,-.313,0,10,.614,half*2,iron)
  bridge.block(0,0,10,half*2,0,-.62)
  for(const s of sides){
    masonry(0,-3.93,s*44,11.8,7.09,23,0x877566)
    masonry(0,-.52,s*44.5,12.25,.45,23.2)
    bridge.block(0,s*44,11.8,23,0)
    const u=s*2.52,step=half*2/23
    for(const t of sides){
      const x=u+2.2*t
      for(const h of [-.17,5.23])b(x,h,0,.41,.31,half*2,iron)
      for(let j=0;j<=23;j++){
        const v=j*step-half
        b(x,2.53,v,.25,5.4,.22,steel)
        if(j<23)for(const k of sides)b(x,2.53,v+step/2,.13,.14,hypot(5.4,step),iron,0,0,k*atan2(5.4,step))
      }
      bridge.block(x,0,.41,half*2,5.39,-.62)
      bridge.perch(x,0,5.39)
    }
    for(let j=0;j<=23;j++){
      const v=j*step-half
      b(u,5.23,v,4.44,.19,.19,steel)
      if(j<23)for(const t of sides)b(u,5.23,v+step/2,.12,.14,hypot(4.4,step),steel,t*atan2(4.4,step))
    }
    bridge.block(u,0,4.4,half*2,5.39,5.1)
  }
  finish('Zorroza • Puente de Alzola')

  // Simplified approaches. The left bank curves east to clear the DEM rise
  // above the 43.277769,-2.972302 station reference (Renfe, stop 13304).
  // https://data.renfe.com/files/estaciones/FichaEstacion13304.pdf
  const curve=new T.CatmullRomCurve3([[99.57,5800],[95,5860],[113,5930],[167,6010],
    [209,6080],[226,6145],[226,6230],[210,6310],[183,6380],[151,6460]].map(([x,z])=>new T.Vector3(x,0,z)))
  function tracks([x,z],[u,v],span=false){
    const length=hypot(u-x,v-z),yaw=atan2(u-x,v-z)
    const section=plot((x+u)/2,(z+v)/2,level,yaw)
    if(!span){
      b(0,-1.85,0,10,3.686,length+.26,0x897a68)
      section.paving(paving,0,0,10,length+.26)
    }
    const n=Math.round(length/1.26)
    for(const s of sides){
      for(const t of sides)b(s*2.52+t*.835,.223,0,.13,.155,length+.08,iron)
      for(let j=0;j<n;j++)b(s*2.52,.075,((j+.5)/n-.5)*length,2.75,.15,.25,wood)
    }
  }
  const at=z=>[110+(z-5731)*Math.tan(a),z]
  const start=bridge.point(0,-half),end=bridge.point(0,half)
  tracks(at(5585),start)
  tracks(start,end,true)
  tracks(end,at(5800))
  const line=curve.getSpacedPoints(72)
  for(let i=1;i<line.length;i++)tracks([line[i-1].x,line[i-1].z],[line[i].x,line[i].z])

  const station=plot(240,6176,6.01,0)
  station.paving(paving,0,0,17.8,83)
  masonry(0,-.9,0,17.8,1.79,83)
  add(wall,2,2.6,0,8.7,5.2,25,0xe2ba87)
  add(H,2,5.2,0,9.8,2.69,26.3,rust)
  for(const s of sides){
    offset(2+s*4.35,0,0,s*PI/2)
    for(let i=-3;i<=3;i++){
      const door=i%2===0
      b(i*3.4,2,.08,1.94,3.7,.18,cream)
      if(door)b(i*3.4,1.72,.19,1.51,3.44,.11,wood)
      inlay(i*3.4,2.47,.26,1.41,1.94,glass)
    }
    offset(2,0,s*12.5,s===1?0:PI)
    for(const i of [-1,0,1])inlay(i*2.6,2.47,.025,1.48,2.19,glass)
  }
  offset(-4.8,0,0)
  b(0,4.3,0,5.8,.22,26,slate,0,.085)
  for(let j=-3;j<=3;j++){
    b(-2,2.04,j*4,.14,4.08,.14,iron)
    b(-1.43,3.5,j*4,.15,1.65,.15,iron,0,-.75)
    b(0,4.13,j*4,5.8,.17,.18,iron,0,.085)
  }
  station.block(2,0,9.8,26.3,7.89)
  station.block(-4.8,0,5.8,26,4.68,3.81)
  station.perch(2,0,7.89)
  for(let i=0;i<5;i++){
    offset(-5+.7*sin(i*3),0,i*5.5-11,-PI/2)
    person(i)
    b(.73,.29,0,.67,.58,.39,i%2?oak:wood)
  }
  paving.finish()
  finish('Zorroza • Vías y estación')
}
