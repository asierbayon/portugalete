// Portu Zaharra, Ereaga and the bathing beach. The relief fixes the rise
// of the village. Street widths, individual plots and pier lengths are estimates.
import * as T from './three.js'
import {sanNicolas} from './getxo-nicolas.js'
export {getxoUplands} from './getxo-nicolas.js'
import {linkCoast} from './getxo-streets.js'
import {arriluze,arriluzePoints} from './getxo-arriluze.js'
import {walkway} from './walkway.js'
import {fixedParts,movingParts,onFrame} from './motion.js'
import {walker,passenger} from './people.js'
import {planking,fittings,oars} from './lanchas.js'
import {vessel} from './vessels.js'
import {walkingSurface} from './walking.js'
import {villager,round} from './market.js'
import {tide} from './weather.js'

const {PI,sin,cos,hypot,atan2}=Math
const portRoute='https://www.getxo.eus/es/turismo/deapie/Miren-Larrea'
export const getxoPoints=[
  ['Casetas de Las Arenas · Getxo',143,-390,17,'Busca los caballos entre las casetas. En 1891 María Ruiz propuso llevarlas así hasta el agua. El Ayuntamiento autorizó las casetas, pero le negó la cuadra. Las maromas servían de apoyo al entrar en el mar. Los puestos junto al camino son una recreación.',[105,7.8,-409,2.035,-.13],
    'Memorias de Getxo · Las casetas de María Ruiz, julio de 1891','https://getxosarri.blogspot.com/2020/02/aconteceres-del-ultimo-cuarto-del-siglo_20.html','getxo'],
  ['La Perla · Ereaga',1763,-1930,28,'Antes del actual Igeretxe, Antonio Arechavala levantó en 1887 un balneario sobre la playa. En la planta baja había duchas y bañeras. Arriba, más bañeras y vestidores. Busca los apoyos de piedra bajo el pabellón.',[1708,13.8,-1897,1.03,-.138],
    'La playa y el balneario en la década de 1890 · Autoridad Portuaria de Bilbao','https://hotel-igeretxe.com/2015-09-06-18-34-43/','ereaga'],
  ['Puerto Viejo de Algorta',1666,-2380,41,'Desde las lanchas se distinguen los tejados escalonados del barrio de pescadores. Sigue el muelle hasta la escalinata que sube entre las casas blancas. La forma del espigón y la distribución de las casas son aproximadas.',[1587,28,-2315,.882,-.18],
    'Ayuntamiento de Getxo · El Puerto Viejo','https://www.getxo.eus/es/turismo/que-hacer/ruta-puerto-viejo','algorta'],
  ['Etxetxu y Erriberamune',1763,-2380,14,'La Cofradía de Mareantes levantó el Etxetxu en el siglo XVIII para celebrar sus reuniones. Pasa bajo el soportal y mira al Abra desde el pretil de Erriberamune. Desde aquí se vigilaba el paso de los barcos.',[1741,14.4,-2377,1.435,-.11],
    'Ayuntamiento de Getxo · Del puerto a San Nicolás',portRoute,'etxetxu']
]
export const getxoExtras=[...arriluzePoints]
const linen=0xfff0d7,oak=0x74452f,tar=0x382e28,stone=0xb9a382,iron=0x353c3b
const red=0x963c33,green=0x235c52,blue=0x30526c
const paints=[green,red,blue,0x697944,0x733738,0x3f696a]

export function buildGetxo(kit){
  const perches=kit.scene.userData.perches??=[]
  const perch=(x,y,z)=>perches.push({x,y,z})
  beach(kit,perch)
  ereaga(kit,perch)
  oldPort(kit,perch)
  arriluze(kit,perch)
  const walk=linkCoast(kit,perch)
  sanNicolas(kit,perch,walk)
}

// The short upper floor spans an open porch. The centre of the passage
// stays clear of the padded obstacles on the two end piers.
function oldPort(kit,perch){
  const {scene,ground,place,offset,b,add,rock,wall,G,H,glass,inlay,cylinder,tree,finish,obstacle}=kit
  const road=walkway(scene,'Algorta • Muelle, escalinata y plaza',kit.cutStone)
  function floor(x,X,z,Z,y,Y=y){
    road.quad([x,y,z],[x,y,Z],[X,Y,Z],[X,Y,z])
  }
  function platform(x,X,z,Z,y){
    place((x+X)/2,y,(z+Z)/2)
    add(rock(X-x,4,Z-z),0,-2.53,0,X-x,5,Z-z,stone)
    floor(x,X,z,Z,y)
  }
  // The head of the pier, its return and the gently sloping haul-out.
  const quay=2.86
  platform(1590,1666,-2406,-2399,quay)
  platform(1590,1596,-2399,-2370,quay)
  platform(1666,1698,-2406,-2346,quay)
  floor(1636,1666,-2371,-2363,-.56,quay)
  for(const z of [-2370.85,-2363.15]){
    place(1651,.91,z)
    b(0,0,0,30.18,.53,.42,stone,0,.1135)
  }
  for(const x of [1593,1604,1622,1640,1658,1676]){
    place(x,quay,-2400)
    cylinder(0,.27,0,.37,.54,iron)
    cylinder(0,.54,0,.54,.11,tar)
    perch(x,quay+.6,-2400)
  }
  for(const [x,z,w,d] of [[1644,-2405.76,108,.47],[1590.24,-2387.8,.47,34.4]]){
    place(x,quay,z)
    add(rock(w,1,d),0,.42,0,w,.84,d,stone)
    b(0,.91,0,w+.12,.14,d+.12,0xd4c09c)
    perch(x,quay+.98,z)
  }
  // Long shallow treads can be walked in both directions (rise < 18 cm).
  function stairs(x,X,z,w,y,Y){
    const n=Math.ceil((Y-y)/.154),run=(X-x)/n
    for(let i=0;i<n;i++){
      const h=y+(Y-y)*(i+1)/n,u=x+run*i
      floor(u,u+run,z-w/2,z+w/2,h)
      place(u+run/2,h,z)
      b(0,-.8,0,run,1.56,w,i%3?stone:0xc9b592)
      b(-run/2,-.091,0,.095,.18,w+.03,0xe2c99f)
    }
  }
  stairs(1698,1746,-2380,5.1,quay,9.53)
  platform(1746,1772,-2392,-2368,9.53)
  for(const z of [-2387.3,-2372.7]){
    place(1746.34,9.53,z)
    add(rock(.61,1,9.4),0,.44,0,.61,.88,9.4,stone)
    b(0,.95,0,.73,.14,9.45,0xceba98)
    perch(1746.34,10.55,z)
  }
  road.finish()
  const y=9.53
  place(1766,y,-2380,-PI/2)
  add(rock(13,3,1),0,1.52,-3.74,13,3.04,.52,stone)
  b(0,.42,-3.14,12.7,.22,.69,oak)
  for(const s of [-1,1]){
    add(rock(.55,3,8),s*6.23,1.53,0,.54,3.06,8,stone)
    obstacle(1766,-2380+s*6.23,8,.54,y+3.1)
    obstacle(1762.54,-2380+s*2.39,.31,.31,y+3.1)
    for(const x of [2.39,5.95]){
      cylinder(s*x,.25,3.46,.48,.5,stone)
      b(s*x,1.74,3.46,.26,2.6,.26,oak)
      for(const a of [-1,1])b(s*x+a*.32,2.63,3.46,.15,1.02,.16,oak,0,-a*.79)
    }
  }
  obstacle(1769.74,-2380,.52,13,y+3.1)
  b(0,2.99,3.46,13.36,.3,.44,oak)
  add(wall,0,4.62,0,13,3.2,8,linen)
  for(const x of [-4.94,-2.47,0,2.47,4.94]){
    b(x,4.69,4.04,1.48,1.99,.11,oak)
    inlay(x,4.69,4.11,1.18,1.73,glass)
    b(x,4.71,4.14,.087,1.75,.082,linen)
    b(x,3.68,4.1,1.66,.14,.26,stone)
  }
  b(0,6.21,0,14,.2,9,oak)
  add(H,0,6.3,0,9.25,2.25,14.2,0xa44930,PI/2)
  obstacle(1766,-2380,13,8,y+8.55,-PI/2,y+2.86)
  perch(1766,y+8.55,-2380)
  finish('Algorta • Erriberamune y Etxetxu')

  // Rows part at the steps and narrow again behind the upper square.
  let index=0
  function house(x,z,a,w,d,floors){
    const i=index++,color=paints[i%paints.length],h=2.79*floors+.52
    const base=ground(x,z)+.43
    place(x,base,z,a)
    add(rock(w,4,d),0,-1.62,0,w+.2,3.6,d+.15,stone)
    add(wall,0,h/2,0,w,h,d,[linen,0xe7d5b9,0xf1dfbf,0xe6bc96,0xffefd7][i%5])
    b(0,h,0,w+.8,.22,d+.9,oak)
    add(G,0,h+.1,0,w+.97,1.86,d+1,0xa64c32+i%4*0x040505)
    b(0,h+1.97,0,.26,.18,d+1.1,0x884331)
    if(i%3)b(w*.27,h+1.38,-d*.25,.69,2.75,.76,stone)
    obstacle(x,z,w,d,base+h+2.07,a)
    perch(x,base+h+2.06,z)
    for(const side of [0,PI]){
      offset(0,0,0,side)
      const front=d/2
      for(let f=0;f<floors;f++)for(let j=-1;j<=1;j++){
        const u=j*w*.296,v=f*2.79+1.63
        if(!f&&!j){
          b(0,1.06,front+.06,1.49,2.18,.16,stone)
          b(0,1.03,front+.17,1.17,2.06,.08,color)
          for(let k=0;k<4;k++)b(0,-k*.18,front+.25+k*.36,1.69,.2,.4,stone)
          continue
        }
        inlay(u,v,front+.03,1.33,1.66,color)
        inlay(u,v,front+.055,1.05,1.39,glass)
        b(u,v-.86,front+.085,1.5,.117,.23,stone)
        if(f&&side===0&&i%2===0)for(const s of [-1,1])b(u+s*.92,v,front+.1,.44,1.54,.12,color)
      }
      if(side===0&&i%3){
        const span=w*.87
        b(0,3.38,front+.5,span,.17,1.1,oak)
        b(0,4.39,front+1,span,.111,.11,color)
        for(let k=-8;k<=8;k++)b(k*span/16,3.91,front+1,.066,.98,.088,color)
        for(const s of [-1,1])b(s*span*.5,4.39,front+.5,.1,.11,1,color)
        if(i%4===1)for(let k=0;k<3;k++)b((k-1)*1.48,3.96,front+1.1,1.3,.99,.052,k===1?0xb7c9c4:linen)
      }
    }
    for(const s of [-1,1]){
      offset(0,0,0,s*PI/2)
      for(let f=1;f<floors;f++)for(const u of [-2.46,1.98]){
        inlay(u,1.57+f*2.79,w/2+.033,1.06,1.53,color)
        inlay(u,1.57+f*2.79,w/2+.068,.84,1.31,glass)
      }
    }
  }
  for(const [x,start,n,space,gap] of [[1711,-2431,10,12,10],[1731,-2446,12,12,10],[1754,-2455,13,12,19],[1783,-2468,14,12,9],[1806,-2456,13,12,10]]){
    for(let i=0;i<n;i++){
      const z=start+i*space
      if(Math.abs(z+2380)<gap||i===4&&x===1806)continue
      house(x+sin(i*4+x)*1.96,z,-PI/2+.116*cos(i+x),7.4+1.8*sin(z)**2,9+cos(z),2+Number(i%3===0))
    }
    finish('Algorta • Casas de pescadores')
  }
  for(const z of [-2467,-2446,-2402,-2367,-2334,-2306]){
    for(let j=0;j<4;j++){
      const x=1822+j*4.68,u=z+sin(j+z)*3
      place(x,ground(x,u),u)
      tree(0,0,0,5.5+1.6*cos(j))
    }
  }
  finish('Algorta • Huertas')
  quayLife(kit)
}

function quayLife({scene,obstacle}){
  fixedParts(scene,'Algorta • Mareantes y nasas',parts=>{
    const {place,b,add,disk}=parts
    for(const [i,[x,z,a]] of [[1671,-2382,-1.4],[1672,-2381,-2.36],[1669,-2373,1.2],[1653,-2402,-.88],[1750,-2387,-1.53],[1751,-2386,-2.8],[1763,-2376,1.8]].entries()){
      place(x,x>1700?9.53:2.86,z,a)
      walker(parts,villager(i,i%3===2),0,0,0,.3*sin(i),.03)
    }
    for(let j=0;j<9;j++){
      place(1668+Math.floor(j/3)*1.13,2.86,-2386-j%3,.53*j)
      for(let k=0;k<6;k++)add(disk,0,.061+.091*k,0,.72-.041*k,.114,.72-.041*k,k%2?oak:0xab763d)
      add(disk,0,.58,0,.27,.021,.27,tar)
      for(let i=0;i<8;i++)b(.3*sin(i*PI/4),.28,.3*cos(i*PI/4),.038,.6,.046,0xd6ac6c,i*PI/4,0,-.22)
    }
  })
  // The pilot boat makes a passing run inside the breakwater. Match
  // the rowlocks, sliding oars and boat dimensions to the Santurce crews.
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const hulls=paints.map(planking)
  const boats=[[1602,-2378,.16],[1611,-2386,-.36],[1625,-2391,.48],[1634,-2383,.57],[1599,-2343,-.69],[1622,-2350,.89]]
    .map(([x,z,a],i)=>{
      const mesh=new T.Mesh(hulls[i],material)
      mesh.name='Algorta • Lanchas de pesca'
      scene.add(mesh)
      const ship=vessel(mesh,obstacle,2.22,8.87,1.31)
      onFrame(scene,t=>{
        const phase=t*1.72+i
        mesh.position.set(x,tide(t)+.041*sin(phase),z)
        mesh.rotation.set(.013*sin(phase),a+.023*sin(phase*.4),.045*cos(phase),'YXZ')
        ship.sync()
      })
      return mesh
    })
  const pilot=new T.Mesh(hulls[2],material)
  pilot.name='Algorta • Lancha de prácticos'
  scene.add(pilot)
  const moving=vessel(pilot,obstacle,2.22,8.87,1.86)
  const route=new T.CatmullRomCurve3([
    [1617,-2364],[1640,-2375],[1644,-2391],[1634,-2392],[1617,-2380],[1607,-2354],
    [1585,-2345],[1564,-2386],[1548,-2434],[1530,-2433],[1536,-2393],[1568,-2337],[1598,-2330]
  ].map(([x,z])=>new T.Vector3(x,0,z)),true)
  const length=route.getLength(),tangent=new T.Vector3()
  onFrame(scene,t=>{
    const f=(t*2.83%length)/length
    route.getPointAt(f,pilot.position)
    route.getTangentAt(f,tangent)
    pilot.position.y=tide(t)+.055*sin(t*1.63)
    pilot.rotation.set(.013*sin(t*1.12),atan2(-tangent.x,-tangent.z),.028*cos(t*1.76),'YXZ')
    moving.sync()
  })
  const crew=[1,4,7,10].map(i=>({...villager(i,false),workshirt:true,style:1,coat:i%2?linen:blue}))
  movingParts(scene,'Algorta • Prácticos y bogadores',(t,parts)=>{
    for(const boat of boats)fittings(parts,boat)
    fittings(parts,pilot,true)
    for(const [i,z] of [-1.946,0,1.946].entries()){
      const phase=t*3.48+i*.082
      passenger(parts,crew[i],0,.619,z,0,phase,pilot,oars(phase))
    }
    passenger(parts,crew[3],0,.674,2.919,PI,t*1.23,pilot)
  })
  const beached=[[1681,-2391,1.36],[1682,-2387,1.43],[1687,-2354,-.78],[1684,-2357,-1.03]].map(([x,z,a],i)=>{
    const mesh=new T.Mesh(hulls[(i+2)%6],material)
    mesh.position.set(x,3.36,z)
    mesh.rotation.set(0,a,.052*sin(i),'YXZ')
    mesh.updateMatrix()
    mesh.name='Algorta • Lanchas en reparación'
    mesh.castShadow=mesh.receiveShadow=true
    scene.add(mesh)
    obstacle(x,z,2.22,8.87,4.76,a)
    return mesh
  })
  fixedParts(scene,'Algorta • Varadero y tendederos de redes',parts=>{
    const {b,place,add}=parts
    for(const boat of beached){
      fittings(parts,boat)
      for(const s of [-1,1])b(0,-.394,s*2.47,2.52,.23,.26,oak)
    }
    for(const [i,[x,z,a]] of [[1671,-2360,.34],[1678,-2364,.29],[1693,-2391,1.64],[1694,-2366,-.81]].entries()){
      place(x,2.86,z,a)
      for(const s of [-1,1])b(s*2.88,1.32,0,.116,2.64,.12,oak)
      b(0,2.33,0,6,.078,.073,oak)
      for(let j=0;j<12;j++)b(0,.39+j*.166,0,5.48,.027,.039,i%2?0x4c574c:0x805939)
      for(let j=-15;j<=15;j++){
        b(j*.182,1.34,.016,.028,1.98,.036,0x444937)
        if(j%2)add(round,j*.182,2.35,.03,.17,.13,.14,0xc1894e)
      }
    }
  })
}

// Separate the bather's hand ropes from the high, wheeled timber cabins.
// Each post follows the sand all the way down to the sea.
function beach(kit,perch){
  const {scene,ground,place,b,add,G,cylinder,finish,obstacle}=kit
  const wheel=new T.CylinderGeometry(.5,.5,1,14)
  for(const [i,z] of [-362,-365,-368,-371,-385,-388,-391,-394,-397,-400,-413,-416,-419,-422].entries()){
    const x=143-(z+390)*.457+1.4*sin(i*.69)
    const y=ground(x,z),color=paints[i%paints.length]
    place(x,y,z,-2.015)
    b(0,.52,0,1.72,.16,2.1,oak)
    for(const s of [-1,1]){
      for(const v of [-.69,.69]){
        add(wheel,.88*s,.32,v,.67,.12,.67,oak,0,PI/2)
        add(wheel,.96*s,.32,v,.16,.07,.16,iron,0,PI/2)
        for(let j=0;j<3;j++)b(.95*s,.32,v,.043,.6,.039,0xb88955,0,0,j*PI/3)
      }
      for(let j=-5;j<=5;j++)b(.82*s,1.63,j*.169,.061,2.06,.17,j%2?color:linen)
      b(.8*s,1.63,0,.104,2.14,1.98,linen)
      b(.68*s,1.63,.98,.28,2.08,.089,color)
      b(0,2.98,.12*s,.13,1.36,2.44,oak,0,s*.97)
    }
    b(0,1.63,-.96,1.61,2.06,.09,linen)
    for(let j=-3;j<=3;j++)b(j*.156,1.61,1.02,.155,2.05,.095,j%2?linen:color)
    b(.4,1.41,1.11,.16,.093,.076,oak)
    b(0,.37,1.19,1.3,.13,.34,oak)
    b(0,.14,1.46,1.3,.13,.34,oak)
    add(G,0,2.66,0,2.06,.61,2.28,0x985139)
    cylinder(0,3.41,1.02,.078,.61,oak)
    b(.21,3.59,1.03,.4,.235,.026,color)
    obstacle(x,z,1.77,2.16,y+3.26,-2.015)
    perch(x,y+3.27,z)
    if(z===-385||z===-416)draughtHorse(kit,x,y,z,-2.015,i===4?0x905135:0xbaa98c)
  }
  for(const [x,z] of [[138,-377],[151,-406]]){
    const a=-2.012
    let y
    for(let j=0;j<=5;j++){
      const X=x+5*j*sin(a),Z=z+5*j*cos(a),h=ground(X,Z)+.91
      place(X,h,Z,a)
      cylinder(0,-1.03,0,.129,2.54,oak)
      cylinder(0,.162,0,.141,.162,linen)
      if(j){
        for(let i=0;i<8;i++){
          const sag=u=>u*(y-h)-.65*u*(1-u)
          const u=i/8,v=u+.125,dy=sag(v)-sag(u)
          b(0,(sag(u)+sag(v))/2,-5*(u+v)/2,.046,.046,hypot(.625,dy),0xcfab74,0,0,atan2(dy,.625))
        }
      }
      y=h
    }
  }
  finish('Las Arenas • Maromas y casetas')
  bathStalls(kit,perch)
  visitors(scene,ground,'Las Arenas • Familias en la orilla',[
    [129,-380,-1.9],[130.4,-379,-2.4],[131,-379.9,-1.73,.69],
    [138,-393,.79],[139,-392,-2.18],[147,-412,-2.12],[145,-413,1.7],
    [153,-427,-1.79],[154,-428,-1.53,.61],[155,-428,-1.25]
  ])
}

// María Ruiz proposed horse haulage in July 1891, but the council refused
// the beach stable. Reconstructed harness on two of the existing machines.
// https://getxosarri.blogspot.com/2020/02/aconteceres-del-ultimo-cuarto-del-siglo_20.html
function draughtHorse({ground,place,add,b,obstacle},x,y,z,a,coat){
  const X=x+3.1*sin(a),Z=z+3.1*cos(a),h=ground(X,Z)
  place(X,h,Z,a)
  const oval=(u,v,w,width,height,depth,color,pitch=0)=>add(round,u,v,w,width,height,depth,color,0,0,pitch)
  oval(0,1.07,0,.81,.94,2.03,coat)
  oval(0,1.14,-.57,.82,.87,.96,coat)
  oval(0,.82,-.99,.22,1.19,.25,tar,.23)
  oval(0,1.55,.75,.53,1.33,.68,coat,.53)
  oval(0,1.73,.63,.24,1.15,.22,tar,.53)
  oval(0,1.91,1.25,.43,.49,.86,coat,.71)
  oval(0,1.68,1.54,.34,.32,.38,tar)
  oval(0,1.77,1.43,.39,.39,.076,oak,.7)
  for(const s of [-1,1]){
    oval(.114*s,2.22,1.07,.095,.32,.14,coat,.12)
    oval(.184*s,1.986,1.28,.074,.078,.073,tar)
    for(const t of [-1,1]){
      const u=.216*s,v=.56*t+.09*s*t
      const foot=ground(X+u*cos(a)+v*sin(a),Z-u*sin(a)+v*cos(a))-h
      oval(u,.87,v,.34,.89,.43,coat)
      b(u,.34+foot/2,v,.118,.55-foot,.125,tar)
      b(u,.064+foot,v+.015,.159,.14,.204,iron)
    }
    // Both shafts start on the cabin chassis and meet the breast collar.
    const rise=.48+h-y
    b(s*.45,1-rise/2,-.77,.093,.092,hypot(2.84,rise),oak,0,0,-atan2(rise,2.84))
    oval(s*.374,1.22,.52,.163,.89,.153,tar,.16)
    b(s*.45,1,.56,.117,.125,.133,0xd7ac61)
  }
  obstacle(X,Z,1,3.54,h+2.32,a)
}

// Seasonal kiosks and licensed plots. Keep the dune road clear and leave
// out the timber platform first documented in 1905. Stall designs inferred.
// https://getxosarri.blogspot.com/2013/05/las-casetas-de-bano-en-la-playa-de-las.html
// https://getxosarri.blogspot.com/2026/03/aconteceres-del-ultimo-cuarto-del-siglo_01403838062.html
function bathStalls({scene,ground,place,b,obstacle,finish},perch){
  const a=-2.015,people=[]
  for(const [x,z,color] of [[173,-390,green],[181,-415,red]]){
    const y=ground(x,z)
    place(x,y,z,a)
    for(const s of [-1,1]){
      for(const t of [-1,1])b(s*2.08,1.14,t*1.1,.115,3.04,.115,oak)
      b(s*2.08,2.64,0,.13,.14,2.44,oak)
      b(0,2.61,s*1.1,4.36,.129,.15,color)
    }
    for(let i=-8;i<=8;i++){
      const dye=i%2?linen:color
      for(const s of [-1,1]){
        b(i*.27,2.93,s*.72,.271,.063,1.562,dye,0,0,s*.389)
        b(i*.27,2.52,s*1.43,.269,.27,.055,dye)
      }
    }
    b(0,3.235,0,4.71,.105,.119,oak)
    b(0,.39,1.1,4.08,1.17,.54,color)
    b(0,1.015,1.1,4.37,.095,.77,oak)
    b(0,1.9,-1.09,4.21,.074,.081,oak)
    for(let i=-3;i<=3;i++){
      b(i*.535,1.43,-1.09,.473,1.042,.118,i%2?linen:blue)
      b(i*.535,1.079,-1.022,.471,.075,.026,i%2?color:linen)
      if(i<1)b(1.19,1.103+(3+i)*.079,1.08,.87,.079,.53,i%2?linen:blue)
    }
    obstacle(x,z,4.41,2.81,y+3.29,a)
    perch(x,y+3.29,z)
    people.push([x+2.55*sin(a),z+2.55*cos(a),a+PI],[x,z,a])
  }
  finish('Las Arenas • Puestos de los bañeros')
  visitors(scene,ground,'Las Arenas • Bañeros y clientes',people)
}
function visitors(scene,level,name,people){
  fixedParts(scene,name,parts=>{
    for(const [i,[x,z,a,size=1]] of people.entries()){
      parts.place(x,level(x,z),z,a,0,size)
      const p=villager(i+3,i%3!==1)
      if(p.dress&&i%2===0&&size===1)p.parasol=i%4?red:blue
      walker(parts,p,0,.08*sin(i),0,.29*cos(i),0)
    }
  })
}

function ereaga(kit,perch){
  const {scene,ground,place,offset,b,add,rock,wall,G,inlay,glass,finish,obstacle}=kit
  // Drape a sand apron over the smoothed DEM. Each tide can cross the
  // same strip at a different point. The edges disappear into the slope.
  const sand=kit.paint(128,(r,g)=>{
    for(let i=0;i<16;i++)r(0,i*8,128,8,g(249+4*sin(i*1.35)))
  },38).clone()
  sand.color.setHex(0xe4c18b)
  const strand=walkway(scene,'Ereaga • Arena',sand)
  let previous
  for(let z=-2270;z<=-1750;z+=5){
    let x=1610
    while(x<1890&&ground(x,z)<3.11)x++
    const row=[]
    for(let k=0;k<=27;k++){
      const u=x-104+4*k
      const slope=Math.min(1,(-1750-z)/44,(z+2270)/44)
      const depth=Math.max(ground(u,z)+.13,(u-x+71)*.045)
      const y=depth-.48*Math.max(0,k-25)-3.4*(1-slope)-.26*Math.max(0,6-k)
      row.push([u,y,z])
      if(previous&&k)strand.quad(previous[k-1],row[k-1],row[k],previous[k])
    }
    previous=row
  }
  const sandAt=walkingSurface(strand.finish(),ground)
  const X=1763,Z=-1930,Y=4.38
  place(X,Y,Z,-PI/2)
  // Two storeys of timber joinery stand clear of the sand on stone piers.
  for(let j=-3;j<=3;j++)for(const s of [-1,1]){
    add(rock(1.34,6,1.31),j*4.38,-3.22,s*4,1.34,6.18,1.31,stone)
    b(j*4.38,-.54,s*4,1.72,.44,1.7,0xd3be9c)
    obstacle(X-s*4,Z+j*4.38,1.34,1.31,Y)
  }
  b(0,-.17,0,28.6,.34,11.57,oak)
  add(wall,0,3.16,0,27.3,6.32,8.48,linen)
  for(const level of [.18,3.17,6.28])b(0,level,0,27.83,.21,8.99,green)
  for(const a of [0,PI]){
    offset(0,0,0,a)
    for(let j=-6;j<=6;j++){
      const u=j*2.08
      for(const f of [0,1]){
        const v=1.6+3.12*f
        b(u,v,4.27,1.35,2.19,.13,green)
        inlay(u,v,4.354,1.06,1.93,glass)
        b(u,v,4.4,.067,1.99,.062,linen)
        b(u,v+.3,4.4,1.12,.071,.061,linen)
      }
      if(!j&&!a){
        b(0,4.81,5.51,.098,3.12,.095,green)
        b(0,1.31,4.47,2.13,2.61,.12,green)
        for(const s of [-1,1])inlay(s*.52,1.83,4.55,.81,1.21,glass)
      }else b(u,3.17,5.51,.098,6.4,.095,green)
      for(const s of [-1,1])b(u+s*.284,5.98,5.5,.088,.86,.084,green,0,-s*.8)
    }
    b(0,3.15,5,27.86,.17,1.39,oak)
    for(let k=0;k<2;k++){
      const y=k*3.16
      if(!a&&!k)for(const s of [-1,1])b(s*7.89,.98,5.47,11.73,.089,.092,green)
      else b(0,y+.98,5.47,27.53,.089,.092,green)
      for(let i=-38;i<=38;i++)if(k||a||Math.abs(i)>5)b(i*.357,y+.51,5.47,.066,.95,.078,linen)
    }
    b(0,6.33,5.48,28.67,.24,.46,green)
    for(let j=-20;j<=20;j++){
      b(j*.69,3.016,5.72,.682,.39,.066,j%2?red:linen)
    }
  }
  offset(0,0,0)
  add(G,0,6.42,0,11.87,2.45,28.9,0x8c4a34,PI/2)
  add(G,0,6.43,0,5.51,2.84,12.58,0xaa5941)
  for(const s of [-1,1]){
    b(s*1.37,7.88,6.26,.15,4.03,.16,green,0,s*.774)
    b(s*11.01,8.5,-1.8,.78,3.09,.81,stone)
    b(s*11.01,10.05,-1.8,.94,.22,.96,red)
  }
  obstacle(X,Z,28.72,8.48,Y+9.27,-PI/2,Y-.35)
  perch(X,Y+9.27,Z)
  // Wide steps and a timber platform on the seaward side of the gallery.
  const stairs=walkway(scene,'Ereaga • Escalinata de La Perla',kit.cutStone)
  const bottom=sandAt(1749,-1930),count=Math.ceil((Y-bottom)/.155)
  for(let j=0;j<count;j++){
    const u=1749+8.24*j/count,v=1749+8.24*(j+1)/count,h=bottom+(Y-bottom)*(j+1)/count
    stairs.quad([u,h,-1932],[u,h,-1928],[v,h,-1928],[v,h,-1932])
    place((u+v)/2,h,-1930)
    b(0,-.121,0,v-u,.231,4,oak)
    if(j%4===0)for(const a of [-1,1]){
      const height=h-sandAt(u,-1930+a*1.93)
      b(0,-height*.5+.53,a*1.93,.11,height+1.24,.11,green)
    }
  }
  stairs.quad([1757.24,Y,-1932],[1757.24,Y,-1928],[1758.7,Y,-1928],[1758.7,Y,-1932])
  stairs.finish()
  for(const a of [-1,1]){
    place(1753.12,(Y+bottom)/2,-1930+a*1.93)
    b(0,1.16,0,hypot(8.24,Y-bottom),.111,.117,green,0,atan2(Y-bottom,8.24))
  }
  // Facing the sea, separate companies of striped changing tents.
  for(const [i,[x,z]] of [[1747,-1908],[1746,-1904],[1745,-1900],[1743,-1896],
    [1761,-1952],[1762,-1956],[1764,-1960],[1766,-1964],[1767,-1968],[1768,-1972]].entries()){
    const color=i%3?blue:red,y=sandAt(x,z)
    place(x,y,z,-1.87)
    for(let k=0;k<4;k++){
      offset(0,0,0,k*PI/2)
      for(let j=-3;j<=3;j++)b(j*.243,1.04,.835,.244,2.19,.06,j%2?color:linen)
    }
    offset(0,0,0)
    add(G,0,2.09,0,2.02,.66,1.98,color)
    b(0,.027,0,1.96,.122,2.11,oak)
    obstacle(x,z,1.89,1.87,y+2.75,-1.87)
  }
  visitors(scene,sandAt,'Ereaga • Familias en La Perla',[
    [1747,-1931,1.7],[1748,-1931,-1.42,.65],[1744,-1921,-2.16],[1742,-1922,1.14],
    [1749,-1948,-.81],[1749,-1949,2.62],[1739,-1913,-2.07],[1738,-1911,2.4,.74],
    [1742,-1894,2.27],[1750,-1956,1.39],[1751,-1955,-1.86]
  ])
  finish('Ereaga • Balneario de La Perla')
}
