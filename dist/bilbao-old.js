import * as T from './three.js'
import {walkway} from './walkway.js'
import {fixedParts,movingParts} from './motion.js'
import {walker} from './people.js'
import {villager,round} from './market.js'
import {minutes} from './weather.js'

const {sin,cos,hypot,atan2,PI}=Math,half=PI/2,sides=[-1,1]
const Y=5.56,stone=0xb69b77,beige=0xe0c7a2,sun=0xf5dfb6,ivory=0xf3e3c3,
  iron=0x323837,glass=0x426070,oak=0x73432a,shadow=0x453831,slate=0x45535b,
  tile=0xa8583c,copper=0x57736a,gold=0xd6ac53
const city='https://www.bilbao.eus/cs/Satellite?'
const tourism='https://www.bilbaoturismo.net/BilbaoTurismo/es/espacio-casco-viejo_2'
function stop(id,name,x,z,r,text,X,y,Z,aim,label,url){
  return [name,x,z,r,text,[X,y,Z,atan2(x-X,Z-z),atan2(aim-y,hypot(x-X,z-Z))],label,url,id]
}
// Position control points from monument coordinates in the corresponding
// Spanish Wikipedia infoboxes, transformed with tools/relief.py (WGS84).
// Teatro Arriaga 43.259485,-2.924920, Santiago 43.256944,-2.923889,
// Plaza Nueva 43.2591,-2.9227, San Nicolás 43.260227,-2.9228,
// El Sitio 43.258767,-2.924559, Santos Juanes 43.257778,-2.922222,
// San Antón 43.255,-2.923333 and Ribera 43.255522,-2.924242.
// The simplified quay requires moving Arriaga ~11 m, San Antón ~20 m and
// Ribera ~21 m along or away from its edge. Street lengths, roof heights,
// garden layout and signs of activity are interpretations. Each guide
// entry carries its historical source, including the pre-1929 iron market.
export const bilbaoOldPoints=[
  stop('bilbao','Teatro Arriaga · Bilbao',2160,10057,36,
    'El telón se alzó por primera vez el 31 de mayo de 1890. Sigue la curva de la fachada entre las dos cúpulas de pizarra. Desde el balcón se ve el paseo del Arenal.',
    2190,30,9976,18,'La primera función · Teatro Arriaga','https://www.teatroarriaga.eus/programacion/125-aniversario-teatro-arriaga-1890-2015/'),
  stop('plaza-nueva','Plaza Nueva',2281,10184,22,
    'Entre las dos palmeras se alza el quiosco de música. Hasta 1895 ocupaba el centro de la plaza la estatua de don Diego López de Haro. Cuenta los arcos de los soportales, dieciocho en cada lado largo y quince en los cortos.',
    2255,13,10202,6.5,'La plaza y sus soportales · Gobierno Vasco','https://www.euskadi.eus/gobierno-vasco/-/es/plaza-nueva-bilbao/'),
  stop('santiago','Iglesia de Santiago',2066,10326,32,
    'Busca el rosetón junto a la aguja neogótica de Severino de Achúcarro. En 1900 Santiago aún era iglesia parroquial. Pasaría a ser catedral medio siglo más tarde.',
    1988,43,10311,24,'El templo y la torre · Ayuntamiento de Bilbao (PDF)','https://www.bilbao.eus/bld/bitstream/handle/123456789/28500/25.pdf?sequence=1'),
  stop('ribera','Mercado de la Ribera',1949,10419,38,
    'Antes del mercado de 1929, una estructura de hierro y cristal protegía los puestos de la Ribera. Entra por el extremo de la nave central y pasa bajo las cerchas hasta las cestas de fruta.',
    1891,24,10353,10,'Las tres naves de Julio Saracíbar · Bilbao Zerbitzuak','https://bilbaozerbitzuak.bilbao.eus/inicio/mercado-de-la-ribera/mercado-de-la-ribera-historia/'),
  stop('san-anton','San Antón',1997,10517,24,
    'Junto al antiguo paso de la ría se levantó la iglesia de San Antón. Vista desde la orilla contraria, la silueta de la torre y el puente recuerda al escudo de la villa.',
    1921,32,10557,18,'San Antón y el antiguo vado · Ayuntamiento de Bilbao',city+'c=BIO_Generico_FA&cid=3001188487&language=es&pageid=3000037886&pagename=Bilbaonet%2FBIO_Generico_FA%2FBIO_Generico'),
  stop('arenal','Paseo del Arenal',2289,10017,25,
    'Entre el teatro y San Nicolás, los árboles dan sombra a los paseantes. A finales del siglo XIX el Arenal era lugar de encuentro para quienes iban a misa, al teatro o a hacer negocios.',
    2234,21,10001,9,'El arbolado del Arenal · Bilbao Izan',city+'c=BIZ_PuntoInteres_FA&cid=1272986853411&language=es&pageid=1272986939600&pagename=BilbaoIzan%2FBIZ_PuntoInteres_FA%2FBIZ_PuntoInteres'),
  stop('san-nicolas-bilbao','San Nicolás del Arenal',2345,10076,28,
    'Las torres gemelas miran hacia el paseo. Sube por encima de la espadaña para ver el tambor de ocho lados que envuelve la cúpula. La iglesia se abrió al culto en 1756.',
    2285,27,10079,20,'Arquitectura de San Nicolás · Gobierno Vasco','https://www.euskadi.eus/es/patrimonio-cultural/iglesia-de-san-nicolas/web01-ejeduki/es/'),
  stop('siete-calles','Las Siete Calles',2125,10357,21,
    'Somera, Artecalle, Tendería, Belosticalle, Carnicería Vieja, Barrencalle y Barrencalle Barrena formaban el núcleo antiguo. Sigue los escaparates y cruza los cantones. El parcelario y las distancias son aproximados.',
    2167,11,10357,9,'Las calles del Casco Viejo · Bilbao Turismo',tourism),
  stop('bidebarrieta','Sociedad El Sitio',2136,10129,19,
    'En Bidebarrieta, el edificio que hoy ocupa la biblioteca municipal albergaba la sociedad El Sitio. Severino de Achúcarro proyectó esta sede inaugurada en diciembre de 1890.',
    2095,17,10127,15,'Historia de la sociedad · Bilbao Izan',city+'c=BIZ_VisitaVirtual_FA&cid=1272987001464&language=es&pageid=1272986939706&pagename=BilbaoIzan%2FBIZ_VisitaVirtual_FA%2FBIZ_VisitaVirtual&visitaVirtual=si'),
  stop('santos-juanes','Iglesia de los Santos Juanes',2230,10327,25,
    'El templo barroco formaba parte de la fundación jesuita de San Andrés, extramuros de la villa. Rodea la fachada para encontrar las galerías y el patio del antiguo colegio.',
    2179,23,10324,16,'El colegio de San Andrés · Ayuntamiento de Bilbao',city+'c=BIO_Generico_FA&cid=3001187281&language=es&pageid=3000037886&pagename=Bilbaonet%2FBIO_Generico_FA%2FBIO_Generico')
]

// A single set of local coordinates for masonry, collision bodies and resting points.
export function buildBilbaoOld(kit){
  const {scene,ground,place,offset,b,add,rock,wall,H,G,obstacle,tree,opening,
    cylinder,inlay,finish,paint,coat,cutStone}=kit
  const perches=scene.userData.perches??=[]
  const disc=new T.CylinderGeometry(.5,.5,1,24),oct=new T.CylinderGeometry(.5,.5,1,8)
  const dome=new T.SphereGeometry(.5,16,8,0,PI*2,0,PI/2)
  const cap=new T.ConeGeometry(.5,1,8),bell=new T.CylinderGeometry(.29,.5,1,12)
  const arch=new T.TorusGeometry(.5,.044,5,20,PI)
  let X,Z,A
  function site(x,z,a=0){X=x;Z=z;A=a;place(x,Y,z,a)}
  function at(u,v){return [X+u*cos(A)+v*sin(A),Z-u*sin(A)+v*cos(A)]}
  function body(u,v,w,d,h,under=0,a=0){obstacle(...at(u,v),w,d,Y+h,A+a,under?Y+under:0)}
  function perch(u,v,h){const [x,z]=at(u,v);perches.push({x,y:Y+h,z})}
  function ash(u,y,v,w,h,d,c=stone,a=0){add(rock(w,h,d),u,y,v,w,h,d,c,a)}
  const pavement=walkway(scene,'Bilbao • Arenal y Siete Calles',new T.MeshLambertMaterial({
    map:cutStone.map,color:0xbba88c,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
  function pave(u,v,w,d,h=0){
    function p(i,j){
      const [x,z]=at(u+w*i/2,v+d*j/2)
      return [x,Y+h,z,x/12,z/12]
    }
    pavement.quad(p(-1,-1),p(-1,1),p(1,1),p(1,-1))
  }
  function cornice(u,y,v,w,d,c=beige){
    b(u,y,v,w,.32,d,c);b(u,y+.25,v,w+.36,.18,d+.36,sun)
  }
  function railing(u,y,v,w,c=iron){
    for(const h of [.14,1.1])b(u,y+h,v,w,.078,.082,c)
    const n=Math.ceil(w/.33)
    for(let i=0;i<=n;i++)b(u+w*(i/n-.5),y+.58,v,.048,1.03,.057,c)
  }
  function clock(u,h,v,r){
    add(disc,u,h,v,r*2.2,.23,r*2.2,shadow,0,0,half)
    add(disc,u,h,v+.14,r*2,.1,r*2,ivory,0,0,half)
    for(let i=0;i<12;i++){
      const a=i*PI/6
      b(u+r*.83*sin(a),h+r*.83*cos(a),v+.205,r*.068,r*.2,.04,iron,0,-a)
    }
    const [x,z]=at(u,v+.25),a=A
    movingParts(scene,'Bilbao • Reloj de la villa',(t,{place,b})=>{
      place(x,Y+h,z,a)
      for(const [period,length] of [[60,.8*r],[720,.53*r]]){
        const p=minutes(t)*2*PI/period
        b(length*sin(p)*.5,length*cos(p)*.5,period/18000,.11,length,.07,iron,0,-p)
      }
    })
  }
  // Arriaga. Segment the balcony and the principal elevation along a
  // shallow arc. Both rear service wings read separately above the stalls.
  site(2160,10057,PI-.58)
  pave(0,0,49,57)
  ash(0,10.45,-1,42,21,48,beige)
  body(0,-1,42,48,21)
  add(H,0,21,-1,43.4,6.7,49.5,slate)
  ash(0,23.5,-11,28,8,18,0xb7a58d)
  add(G,0,27.5,-11,28.6,4.2,18.75,slate)
  body(0,-11,28,19,31.7);perch(0,-11,31.7)
  for(const s of sides){
    offset(0,0,0,s*half)
    for(const h of [1.1,6.6,17.1,20.8])cornice(0,h,21,48,1)
    for(let i=-5;i<=5;i++){
      const u=i*4.04
      opening(u,.35,21.07,2.52,5.08,i%4?glass:oak)
      opening(u,8.02,21.07,2.28,6.65,glass,true)
      inlay(u,18.89,21.08,1.78,1.73,kit.glass)
      ash(u+1.97,11.87,21.36,.62,9.9,.8)
    }
    offset(0,0,0)
    const u=s*17.64,v=20.32
    cylinder(u,11.7,v,10.9,23.5,stone)
    for(const y of [1.12,6.74,16.9,20.9,23.3])cylinder(u,y,v,11.59,.48,beige)
    add(dome,u,23.47,v,11.43,15.46,11.43,slate)
    cylinder(u,31.42,v,2.03,1.54,iron)
    add(cap,u,32.89,v,2.62,1.64,2.62,slate)
    cylinder(u,34.41,v,.17,2.16,gold)
    add(round,u,35.56,v,.55,.55,.55,gold)
    for(let j=-3;j<=3;j++){
      offset(u,0,v,j*.59)
      opening(0,8.43,5.43,1.91,6.49,glass,true)
      opening(0,.23,5.43,1.79,4.95,oak)
      b(1.54,12,5.37,.52,9,.65,beige)
    }
    body(u,v,11,11,29.3);body(u,v,2.63,2.63,33.71)
    perch(u,v,33.71)
  }
  for(let i=-3;i<=3;i++){
    const a=i*.095,u=40*sin(a),v=40*cos(a)-14
    offset(u,0,v,a)
    ash(0,11,-1.89,4.1,22,4,beige)
    for(const h of [.64,6.12,16.8,20.97])cornice(0,h,.28,4,.93)
    opening(0,.16,.31,2.63,5.46,oak)
    opening(0,7.68,.34,2.38,7.45,glass,true)
    inlay(0,18.91,.37,1.88,1.92,kit.glass)
    b(0,6.62,1.04,4,.48,2.43,sun)
    railing(0,6.85,2.17,3.98)
    cylinder(1.8,11.72,.8,.58,9.51,stone)
    for(const h of [7.23,16.34])b(1.8,h,.8,.95,.48,.98,sun)
    if(i%2===0)add(round,0,22.94,.27,.87,1.39,.87,sun)
    body(u,v,4,2,22,0,a)
  }
  offset(0,0,0)
  add(G,0,21.46,25,11.38,2.59,3.37,beige)
  add(disc,0,22.1,26.86,2.25,.25,2.25,gold,0,0,half)
  finish('Bilbao • Teatro Arriaga')

  // Four courtyard elevations share the 4 m rhythm. Split the ground
  // floor around the entrances and keep the arcades passable along both axes.
  site(2281,10184)
  for(let j=0;j<4;j++){
    const a=j*half,n=j%2?15:18,v=j%2?36:30
    offset(0,0,0,a)
    function solid(u,w,d,h,deep,under=0){body(u*cos(a)+d*sin(a),d*cos(a)-u*sin(a),w,deep,h,under,a)}
    ash(0,11.27,-v-7,n*4+(j%2?0:28),11.04,14,0xd5ba94)
    solid(0,n*4+(j%2?0:28),-v-7,16.8,14,5.75)
    for(const y of [5.82,9.53,13.07,16.79])cornice(0,y,-v-6.86,n*4+(j%2?0:28),14.97)
    add(H,0,17.1,-v-7,15.48,3.06,n*4+(j%2?.65:28.67),tile,half)
    for(let i=0;i<=n;i++){
      const u=4*i-2*n
      if(i<n||j%2===0&&i===n){
        ash(u,2,-v,.73,4,.82,stone)
        cylinder(u,2,-v+.47,.56,4.08,beige)
        for(const y of [.23,3.75])b(u,y,-v+.18,.97,.45,1.34,beige)
        solid(u,.72,-v,4.26,.91)
      }
      if(i===n)continue
      const x=u+2
      add(arch,x,3.84,-v,3.95,3.98,4.52,stone)
      if(i!==1){
        ash(x,2.86,-v-9.16,4.02,5.76,9.6,stone)
        solid(x,4,-v-9.16,5.76,9.6)
        inlay(x,2.22,-v-4.32,2.39,4.41,i%4?kit.glass:oak)
      }
      for(let k=0;k<3;k++){
        const h=7.87+k*3.47
        inlay(x,h,-v+.08,1.64,2.59,kit.glass)
        b(x,h-1.29,-v+.38,2.21,.16,1.04,beige)
        b(x,h-.41,-v+.87,2.13,.098,.085,iron)
        for(let l=-3;l<=3;l++)b(x+l*.32,h-.83,-v+.87,.042,.86,.05,iron)
      }
    }
    if(!j){
      add(G,0,17.18,-v,22.7,3.6,2.16,beige)
      for(const u of [-10,-6,6,10])ash(u,11.35,-v+.49,.76,10.94,.92,sun)
    }
  }
  offset(0,0,0)
  for(const u of [-16,16])for(const v of [-13,13]){
    add(kit.lawnBox,u,.085,v,20,.17,14,0x719049)
    for(const s of sides)tree(u+s*6,.16,v,1.52)
    b(u,.57,v+8,4,.15,.57,oak)
    for(const s of sides)b(u+s*1.52,.25,v+8,.18,.55,.49,iron)
  }
  // Bilbao Izan dates the removal of Don Diego for the bandstand to 20 Nov 1895.
  // https://www.bilbao.eus/cs/Satellite?c=BIZ_Callejero_FA&cid=1272986784639&language=es&pageid=1272986939596&pagename=BilbaoIzan%2FBIZ_Callejero_FA%2FBIZ_Callejero
  // The shallow roof, raised stage and young palms follow the 1905 photograph.
  // Dimensions, colours and the ironwork pattern are interpretive.
  // https://especial.elcorreo.com/2017/estampas-bilbainas/06/estampas-bilbainas-04.html
  const stage=1.44,step=PI/4
  for(const [h,w,d,c] of [[.64,9.96,1.28,stone],[.14,10.36,.28,beige],
    [1.32,10.43,.24,sun],[5.45,12.25,.21,iron],[5.6,12.47,.1,copper]]){
    add(oct,0,h,0,w,d,w,c,step/2)
  }
  add(cap,0,6.42,0,12.47,1.56,12.47,slate,step/2)
  cylinder(0,7.44,0,.13,1.04,iron)
  add(round,0,7.93,0,.32,.32,.32,gold)
  // Insert the deck and stair treads before the surrounding square in the
  // walking mesh so that the raised surfaces take priority over the paving.
  const radius=5.215*cos(step/2),edge=radius*Math.tan(step/2)
  const corner=(u,v)=>[X+u,Y+stage+.004,Z+v]
  pave(0,0,2*radius,2*edge,stage+.004)
  for(const s of sides)pavement.quad(corner(-s*radius,s*edge),corner(-s*edge,s*radius),
    corner(s*edge,s*radius),corner(s*radius,s*edge))
  body(0,0,11.3,11.3,6.4,5.32)
  body(0,0,5.7,5.7,7.2,6.36)
  body(0,0,.3,.3,8.09,7.16);perch(0,0,8.09)
  for(let i=0;i<8;i++){
    const a=i*step
    offset(0,0,0,a)
    cylinder(1.81,3.4,4.37,.15,4,iron)
    for(const h of [1.7,5.1])cylinder(1.81,h,4.37,.26,.54,copper)
    for(const s of sides)b(1.37*s,4.98,4.37,.102,1.29,.1,iron,0,s*.77)
    if(i){
      railing(0,stage,4.37,3.62)
      b(0,2.58,4.37,3.66,.08,.14,oak)
      body(4.37*sin(a),4.37*cos(a),3.7,.15,2.61,stage,a)
    }else{
      for(let j=0;j<8;j++){
        const z=radius+.15+j*.3,h=.16*(8-j)
        b(0,h/2,z,2.5,h,.3,stone)
        pave(0,z,2.5,.3,h+.004)
      }
    }
    body(1.81*cos(a)+4.37*sin(a),4.37*cos(a)-1.81*sin(a),.18,.18,5.38)
  }
  offset(0,0,0)
  pave(0,0,103,91)
  for(const z of [-15,15]){
    cylinder(0,1.87,z,.59,3.74,oak)
    for(let i=0;i<9;i++)cylinder(0,.36+i*.39,z,.67,.15,0x936542)
    for(let i=0;i<18;i++){
      const a=i*2.4,r=i%2?1.18:.78,h=i%2?4.05:4.69
      add(round,r*sin(a),h,z+r*cos(a),.83,.38,3.14,i%2?0x557033:0x7d9132,a,0,i%2?-.29:-.91)
      if(i%2)add(round,2.77*sin(a),4.05,z+2.77*cos(a),.71,.29,1.76,0x48642d,a,0,.69)
    }
    body(0,z,.62,.62,3.9)
  }
  finish('Bilbao • Plaza Nueva')

  function cross(u,h,v){
    b(u,h,v,.17,2.52,.17,iron)
    b(u,h+.32,v,1.63,.18,.18,iron)
  }
  function tower(u,v,h,spire=false){
    ash(u,h*.5,v,8.48,h,8.48,beige)
    for(const y of [1,h*.45,h-7,h])cornice(u,y,v,9.3,9.3)
    for(let i=0;i<4;i++){
      offset(u,0,v,i*half)
      opening(0,h-6.46,4.35,3.54,5.51,shadow)
      add(bell,0,h-3.78,4.5,1.74,2.04,1.18,0x99805a)
      cylinder(0,h-4.95,4.51,.22,.59,iron)
      opening(0,h*.53,4.32,1.37,3.48,glass,true)
      for(const s of sides)ash(3.92*s,h*.5,4.12,.64,h,.53,stone)
    }
    offset(0,0,0)
    add(oct,u,h+1.9,v,8.06,3.43,8.06,stone)
    if(spire){
      add(cap,u,h+14,v,8.56,21.14,8.56,slate)
      for(const s of sides)for(const t of sides){
        const x=u+s*3.71,z=v+t*3.71
        ash(x,h+1.77,z,.87,3.47,.87,beige)
        add(cap,x,h+5.52,z,1.13,4.43,1.13,stone)
      }
    }else{
      add(dome,u,h+3.46,v,8.54,9.13,8.54,slate)
      cylinder(u,h+8.54,v,2.97,2.04,beige)
      add(cap,u,h+11.03,v,3.55,3.48,3.55,slate)
    }
    const tip=h+(spire?24.55:12.74)
    cross(u,tip+1.19,v)
    body(u,v,8.48,8.48,h+3.5)
    body(u,v,4.38,4.38,tip)
    body(u,v,.28,.28,tip+2.45)
    perch(u,v,tip+2.45)
  }
  function nave(w,d,h){
    ash(0,h*.5,0,w,h,d)
    add(G,0,h,0,w+.92,4.4,d+1.08,tile)
    body(0,0,w,d,h+4.4)
    for(const v of [-d*.33,0,d*.33])perch(0,v,h+4.4)
    for(const s of sides){
      ash(s*(w/2+3.13),h*.326,0,6.35,h*.653,d-1,beige)
      b(s*(w/2+3.13),h*.657+1.1,0,7.27,.39,d,tile,0,-s*.34)
      body(s*(w/2+3.13),0,6.35,d,h*.653+2.32)
      offset(0,0,0,s*half)
      const n=Math.floor(d/7)
      for(let i=0;i<n;i++){
        const u=(i+.5-n/2)*d/n
        ash(u+d/n/2,h*.33,w/2+6.53,1.17,h*.666,1.34)
        opening(u,h*.24,w*.5+6.35,2.31,h*.32,glass,true)
        opening(u,h*.831,w*.5+.03,1.32,h*.135,glass)
      }
      offset(0,0,0)
    }
    cylinder(0,h*.44,-d/2,w,h*.88,beige)
    add(cap,0,h*.88+2.43,-d/2,w+1.01,4.92,w+1.01,tile)
    body(0,-d/2,w,w,h*.88+4.92)
    opening(0,.29,d/2+.1,4.66,8.06,oak)
    for(let i=0;i<3;i++)add(arch,0,5.92,d/2+.33+i*.17,5.82+.8*i,5.82+.8*i,5.43,beige)
    for(const s of sides)for(let i=0;i<3;i++)cylinder(s*(2.88+i*.39),3,d/2+.33+i*.17,.32,6,beige)
  }
  site(2066,10326,-half)
  pave(0,0,52,80)
  nave(14.84,50,23)
  tower(-10.31,20.36,37.16,true)
  clock(-10.31,26.67,24.72,1.83)
  // The wheel window is made of radial ribs, lancets and concentric mouldings.
  add(disc,0,15.39,25.25,8.36,.38,8.36,glass,0,0,half)
  for(let i=0;i<16;i++){
    const a=PI*i/8
    b(2.16*sin(a),15.39+2.16*cos(a),25.49,.148,4.1,.19,beige,0,-a)
    add(disc,3.05*sin(a),15.39+3.05*cos(a),25.56,.86,.08,.86,0x92867d,0,0,half)
  }
  for(const a of [0,PI])add(arch,0,15.39,25.64,8.66,8.66,5.33,beige,0,a)
  for(const s of sides){
    b(s*3.71,25.23,25.59,8.91,.56,.52,beige,0,-s*.522)
    ash(s*6.96,12.1,25.14,.91,24.2,.82,beige)
    add(cap,s*6.96,26.03,25.14,1.38,3.92,1.38,stone)
  }
  cross(0,28.96,25.19)
  // Open cloister on the north side.
  for(const s of sides){
    ash(-26,3.9,s*11.52,23,7.8,4,beige)
    b(-26,7.87,s*11.52,23,.39,4.48,tile)
    body(-26,s*11.52,23,4,8.07)
  }
  ash(-35.6,4,0,4,8,19.1,beige)
  body(-35.6,0,4,19.1,8)
  for(let i=-3;i<=3;i++)tree(-23+.97*cos(i),0,2.44*i,4.6,true)
  finish('Bilbao • Basílica de Santiago')

  site(1997,10517,-half+.21)
  pave(0,0,32,48)
  nave(12.52,34,17.47)
  tower(-9,12.65,26.32)
  clock(-9,15.94,17,1.46)
  opening(0,10.3,17.06,3.06,5.34,glass,true)
  cornice(0,17.27,17.28,15.02,1.23)
  finish('Bilbao • Iglesia de San Antón')

  site(2345,10076,-half)
  pave(0,0,55,61)
  ash(0,9,0,37,18,37,beige)
  body(0,0,37,37,18.42)
  for(const h of [.88,15.19,17.91])cornice(0,h,0,38.44,38.44)
  add(oct,0,21,0,27,6,27,stone)
  add(cap,0,27,0,28.33,6.33,28.33,slate)
  cylinder(0,31.4,0,3.38,2.63,beige)
  add(cap,0,33.67,0,4.46,2.51,4.46,slate)
  body(0,0,26,26,27.5);body(0,0,4.4,4.4,34.93);perch(0,0,34.93)
  for(const s of sides){
    tower(s*14.63,17.73,24.31)
    for(let j=0;j<3;j++)ash(s*(5.71+j*1.52),8.6,18.82,.81,17.5,1.12)
    offset(0,0,0,s*half)
    for(let i=-2;i<=2;i++)opening(i*6.4,6.34,18.56,2.21,6.57,glass,true)
    offset(0,0,0)
  }
  opening(0,.21,18.65,4.65,7.43,oak)
  opening(0,8.76,18.65,3.09,5,glass,true)
  ash(0,20.31,18,10,5.18,1.76)
  add(G,0,22.94,18,11.44,3.85,2.28,beige)
  clock(0,20.32,19,1.91)
  cross(0,27.92,18)
  finish('Bilbao • San Nicolás del Arenal')

  site(2230,10327,-half)
  pave(0,0,47,60)
  nave(13.13,37,19.81)
  ash(0,11.61,18.88,23.91,23.25,2.14,beige)
  body(0,18.88,23.91,2.15,23.25)
  for(const h of [.74,11.6,22.89])cornice(0,h,19,24.59,3.05)
  for(const s of sides){
    for(const u of [4,5.62,10.77])ash(u*s,11.55,20.19,.81,23.09,.73)
    opening(s*7.95,2,20.04,2.42,5.88,shadow)
    opening(s*7.95,14.4,20.04,2.12,4.78,glass,true)
  }
  opening(0,.34,20.04,5.35,8.41,oak)
  opening(0,13.43,20.04,3.42,6.35,glass,true)
  add(G,0,23.27,19,24.89,5,3.74,beige)
  cross(0,29.42,19)
  for(const [u,v,w,d] of [[-25,-35,32,12],[-25,-80,32,12],[-35,-57.5,12,33],[-15,-57.5,12,33]]){
    ash(u,7,v,w,14,d)
    add(H,u,14,v,w+.71,3,d+.72,tile)
    body(u,v,w,d,17)
  }
  finish('Bilbao • Santos Juanes y San Andrés')

  site(2136,10129,-half)
  pave(0,0,39,50)
  ash(0,8.64,0,29,17.33,30,beige)
  add(H,0,17.33,0,30,4.39,31,slate)
  body(0,0,29,30,21.72);perch(0,0,21.72)
  for(const h of [1.01,5.97,13.88,17.2])cornice(0,h,0,29.64,30.63)
  for(let i=-2;i<=2;i++){
    const u=i*5.61
    opening(u,.19,15.11,3.52,5.51,i?glass:oak,true)
    opening(u,6.79,15.11,3.68,6.58,glass,true)
    ash(u+2.55,8.67,15.36,.7,17.36,.63)
    inlay(u,15.61,15.08,2.65,1.62,kit.glass)
  }
  b(0,6.04,15.67,17.72,.42,2.34,sun)
  railing(0,6.24,16.76,17.72)
  add(G,0,17.48,14.43,17,3.66,2.71,stone)
  finish('Bilbao • El Sitio')

  // Iron and glass market. Twelve bays per aisle with a continuous central
  // pedestrian passage below the independently sloping glazed panels.
  site(1949,10419,.215)
  pave(0,0,35,111)
  const roof=coat(new T.BoxGeometry(),new T.MeshLambertMaterial({
    color:0x9abdc5,transparent:true,opacity:.73,depthWrite:false}))
  const peppers=[0xc54625,0xe89c39,0x698642,0x709748]
  for(const u of [-9,0,9]){
    const h=u?6.08:8.52
    for(const s of sides)add(roof,u+s*2.25,h+.88,0,4.92,.17,97.3,0xe1e0cf,0,-s*.386)
    b(u,h+1.85,0,.24,.31,98,iron)
    body(u,0,9,97.3,h+2,h-.18)
    for(const v of [-32,0,32])perch(u,v,h+2)
    for(let i=-6;i<=6;i++){
      const v=i*8
      b(u,h,v,9.1,.18,.21,iron)
      for(const s of sides){
        b(u+2.24*s,h+.89,v,4.93,.19,.24,iron,0,-s*.386)
        b(u+1.81*s,h+.78,v,3.97,.108,.13,iron,0,s*.394)
        if(u===0||u*s>0){
          const x=u+s*4.5
          cylinder(x,h/2,v,.266,h,iron)
          cylinder(x,.46,v,.46,.91,stone)
          for(const d of sides)b(x,h-.63,v+d*.78,.13,.13,2.11,iron,0,0,-d*.71)
          body(x,v,.32,.32,h)
        }
      }
      if(u&&i<6){
        const x=u-Math.sign(u)*1.21
        b(x,.57,v+4,2.31,1.14,5.28,oak)
        b(x,1.13,v+4,2.53,.16,5.44,beige)
        body(x,v+4,2.37,5.32,1.52)
        for(let l=0;l<4;l++){
          b(x,1.3,v+2.14+l*1.27,1.99,.23,1.19,0xa96d3c)
          for(let j=0;j<8;j++)add(round,x+(j%4-1.5)*.43,1.49,v+1.93+(j>>2)*.44+l*1.27,.41,.38,.41,peppers[(l+i+8)%4])
        }
      }
    }
  }
  finish('Bilbao • Mercado de hierro y cristal')

  site(2289,10017,.57)
  pave(0,0,76,137)
  for(const s of sides)for(let j=-5;j<=5;j++){
    const v=j*11
    for(const u of [18,31]){
      tree(s*u,0,v,7.4+1.1*cos(j)+u*.08)
      body(s*u,v,.39,.39,4.25)
    }
    if(j%2===0){
      b(s*14,.56,v,.65,.15,3.11,oak)
      for(const d of sides)b(s*14,.28,v+d*1.15,.42,.53,.15,iron)
    }
  }
  cylinder(0,.37,0,8,.74,stone)
  cylinder(0,.79,0,7.13,.124,0x628a90)
  cylinder(0,1.97,0,.96,2.58,beige)
  cylinder(0,3.22,0,3.57,.32,stone)
  add(round,0,3.69,0,.97,.99,.97,beige)
  body(0,0,7.85,7.85,1);body(0,0,1.1,1.1,4.18);perch(0,0,4.18)
  finish('Bilbao • Paseo del Arenal')

  // Seven near-parallel passages to the shore with transverse cantons.
  // Bake repetitive shutters and balcony shadows into the render for the
  // hundreds of narrow plots. Individual shops retain physical awnings.
  const fronts=[]
  for(let k=0;k<4;k++){
    const material=paint(256,(r,g,fade)=>{
      r(0,0,256,256,['#d8ae8a','#e6d3ae','#bf8875','#b4b5a2'][k])
      for(let j=0;j<4;j++){
        const y=4+j*53
        for(let l=0;l<3;l++){
          const x=16+l*84
          r(x-6,y-2,58,47,'#ebdaba')
          fade(x,y,45,43,[[0,'#1b3035'],[.56,'#68858a'],[1,'#36545e']])
          for(const d of [14,29])r(x,y+d,45,2,'#382f29')
          r(x+21,y,3,44,'#42362e')
          r(x-8,y+42,62,4,'#674c37')
          r(x-6,y+46,65,4,'#61413264')
          if(j===3||k%2){
            for(let u=0;u<10;u++)r(x-5+6*u,y+30,2,13,'#30332d')
            r(x-6,y+29,61,2,'#393927')
          }
        }
      }
      r(0,212,256,44,'#af9374')
      for(let i=0;i<3;i++){
        r(8+i*84,216,70,40,'#302b26')
        r(13+i*84,219,59,37,'#43626a')
        for(let j=0;j<4;j++)r(13+i*84+j*19,219,2,37,'#252522')
      }
    },16)
    fronts.push(coat(new T.BoxGeometry(),material))
  }
  let seed=1273
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function block(x1,x2,z1,z2,shops=false){
    const count=Math.max(1,Math.round((x2-x1)/13)),w=(x2-x1)/count,d=z2-z1
    for(let i=0;i<count;i++){
      const x=x1+(i+.5)*w,z=(z1+z2)/2
      const k=Math.floor(rand()*4),h=14+Math.floor(rand()*4)*1.6
      site(x,z)
      add(fronts[k],0,h*.5,0,w-.06,h,d,0xffffff)
      b(0,h,0,w+.15,.29,d+.71,oak)
      add(H,0,h+.14,0,w+.14,2.7,d+.63,[0xa8523a,0xc86d4f,0x964f42,0xba674d][k])
      b(2.07,h+2.7,-d*.23,.73,1.81,.93,stone)
      body(0,0,w,d,h+2.84);perch(0,0,h+2.84)
      if(!shops)continue
      for(const s of sides){
        const face=d*.5*s
        b(0,4.14,face+.38*s,w*.83,.2,1.51,k%2?0x47635c:0x9b4838,0,0,s*.23)
        b(0,3.8,face+1.1*s,w*.83,.35,.08,ivory)
        b(0,5.25,face+.39*s,w*.84,.24,1.09,stone)
        b(0,6.21,face+.91*s,w*.84,.088,.09,iron)
        for(let j=-5;j<=5;j++)b(j*w*.08,5.77,face+.91*s,.069,.94,.062,iron)
      }
    }
  }
  const lines=[10248,10284,10321,10357,10394,10431,10468]
  site(0,0)
  for(const z of lines)pave(2089,z,216,8)
  for(const x of [1981,2021,2109,2176])pave(x,10358,8,227,.006)
  for(let i=0;i<lines.length-1;i++){
    const z=lines[i]+5,t=lines[i+1]-5
    block(1986,2016,z,t,true)
    if(i===0||i>2)block(2026,2104,z,t,true)
    block(2114,2171,z,t,true)
    if(i===0||i>=3)block(2181,2250,z,t)
  }
  // Cloth and silk merchants in the old quarter, not an attribution to
  // specific addresses. Fit cases to the two outer bays of 14.25 m plots.
  // https://www.bilbao.eus/bld/bitstream/handle/123456789/29487/19.pdf?sequence=1
  // https://www.bilbao.eus/bld/bitstream/handle/123456789/33892/10-11.pdf?sequence=1
  const dyes=[0xa33836,0xe2b250,0x236859,0x454577,0xf5dfb6,0x7d3648]
  const legends=[]
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas')
    canvas.width=512;canvas.height=384
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='#ffdc8a';ctx.font='bold 46px Georgia, serif';ctx.textAlign='center'
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
    const ink=new T.MeshLambertMaterial({map,alphaTest:.45})
    for(const [j,text] of ['PAÑOS','SEDAS','TEJIDOS','LANAS','LIENZOS','PERCAL'].entries()){
      ctx.fillText(text,256,j*64+49)
      const face=new T.PlaneGeometry(),uv=face.attributes.uv
      for(let k=0;k<uv.count;k++)uv.setY(k,(5-j+uv.getY(k))/6)
      legends.push(coat(face,ink))
    }
  }
  for(const [i,[plot,line,s]] of [[0,3,1],[2,3,-1],[1,4,1]].entries()){
    site(2114+(plot+.5)*14.25,lines[line]-5*s,s===1?0:PI)
    const trim=[0x304c47,0x62382b,0x273b4d][i]
    b(0,1.48,.06,2.1,2.96,.14,trim)
    for(const side of sides){
      b(side*.47,1.75,.15,.78,1.88,.06,glass)
      b(side*.47,.45,.15,.78,.59,.06,oak)
      b(side*.13,1.24,.21,.05,.38,.07,gold)
      const u=side*4.68
      b(u,1.58,.05,4.14,3.16,.14,shadow)
      for(const h of [.31,2.86])b(u,h,.31,4.18,.61,.65,trim)
      for(const edge of sides)b(u+edge*2,1.56,.31,.16,2.15,.62,trim)
      b(u,2.86,.646,3.96,.44,.03,gold)
      b(u,2.86,.67,3.88,.37,.03,trim)
      if(legends.length)add(legends[i*2+(side+1)/2],u,2.86,.692,2.94,.37,1,0xffffff)
      for(let j=0;j<8;j++){
        const x=u+(j-3.5)*.46,colour=dyes[(i+j+(side+1))%6]
        if(side>0){
          const h=1.16+.2*((j+i)%4)
          add(oct,x,.61+h/2,.36,.41,h,.41,colour)
          add(oct,x,.86,.36,.422,.1,.422,ivory)
        }else{
          b(x,1.74,.34,.44,1.63,.19,colour)
          for(const y of [1.01,1.09,2.43])b(x,y,.442,.44,.034,.02,ivory)
          add(oct,x,.83,.4,.34,.43,.34,colour,0,half)
        }
      }
      for(const x of [-.92,0,.92])b(u+x,1.59,.61,.05,2,.05,trim)
    }
  }
  for(const args of [[2010,2083,10151,10182],[2073,2084,10118,10142],[2022,2083,10191,10224],
    [2099,2180,10158,10189],[2099,2180,10198,10233],[2188,2222,10102,10137],
    [2188,2222,10146,10180],[2188,2222,10189,10229],[2231,2331,10103,10134],
    [2339,2390,10117,10160],[2339,2390,10168,10217],[2264,2314,10239,10271],
    [2324,2383,10239,10271],[2264,2314,10355,10382],[2324,2383,10355,10382],
    [2264,2314,10394,10427],[2324,2383,10394,10427],[2100,2161,10481,10519],
    [2029,2090,10481,10519],[2029,2090,10531,10571],[2100,2161,10531,10571],
    [2172,2241,10484,10528],[2251,2310,10484,10528]])block(...args)
  site(0,0)
  pave(2119,10182,204,115,-.009)
  pave(2274,10272,173,68,-.009)
  pave(2076,10494,116,48,-.009)
  pave(1992,10259,44,124,-.01)
  pavement.finish()
  finish('Bilbao • Siete Calles y cantones')

  fixedParts(scene,'Bilbao • Tratantes y paseantes',parts=>{
    const people=[]
    for(let i=0;i<18;i++)people.push([1949+3*sin(i*3.2)+.215*(i-8)*4,10419+(i-8)*4])
    for(let i=0;i<15;i++)people.push([2281+21*sin(i*3.21),10184+21*cos(i*1.72),i===1?stage:0])
    for(let i=0;i<21;i++)people.push([2119+46*rand(),lines[i%7]+3*sin(i)])
    for(let i=0;i<12;i++)people.push([2187+8*sin(i*1.58),10019+3*cos(i)])
    for(const [i,[x,z,h=0]] of people.entries()){
      parts.place(x,Y+h,z,rand()*PI*2)
      walker(parts,{...villager(i,i%3===0),workshirt:i<18},0,.08,0,.29,0)
    }
  })
}
