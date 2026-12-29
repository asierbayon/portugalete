import {trackX} from './railway.js'
import {shunter,lighter} from './sestao-work.js'
import {oldSestao} from './sestao-casco.js'
export {sestaoExtras} from './sestao-casco.js'
import * as T from './three.js'
import {walkway} from './walkway.js'
import {outfit,walker} from './people.js'
import {along,heading,level,dock,slips} from './sestao-plan.js'
import {movingParts,movingObstacle} from './motion.js'
import {tide} from './weather.js'

const {sin,cos,PI,atan2,hypot}=Math
const halves=[-1,1],half=PI/2
const iron=0x343338,oxide=0x804332,brick=0xb25b3c,ash=0x837366,cream=0xe6d4ad,
  wood=0x644333,honey=0xb3804d,slate=0x515557,soot=0x242326,blue=0x547381
const deck=level+.08
const museum='https://rialia.eus/museo/exposicion-permanente/'
function stop(id,name,u,v,r,text,eye,label,url){
  const [x,z]=along(u,v),[a,h,b,pitch]=eye,[X,Z]=along(a,b)
  return [name,x,z,r,text,[X,h,Z,atan2(x-X,Z-z),pitch],label,url,id]
}
export const sestaoPoints=[
  stop('sestao','Sestao · La Vizcaya',-59,310,67,
    'Busca los tubos que unen las estufas con los hornos y las vagonetas de mineral junto a las naves. En 1900 La Vizcaya y La Iberia aún eran empresas distintas. Se fusionaron con Altos Hornos de Bilbao en 1902. La distribución de los talleres es aproximada.',
    [49,46,232,-.24],'La industria de los altos hornos · Museotik','https://museotik.euskadi.eus/historia/-/la-industria-de-los-altos-hornos/'),
  stop('iberia','La Iberia · Fábrica de hojalata',-62,26,47,
    'Entre el astillero y los hornos se fabricaba hojalata. Sigue la luz de los ventanales hasta los paquetes de chapa que esperan junto a los portones. Desde arriba se ven los respiraderos en las cumbreras.',
    [-26,15,114,-.143],'La Iberia y la fusión de 1902 · Rialia',museum+'hierro/altos-hornos-de-vizcaya/'),
  stop('astilleros','Astilleros del Nervión',-55,-390,56,
    'Las tres gradas bajan hacia el agua. Entre 1890 y 1891 se botaron aquí los cruceros Infanta María Teresa, Vizcaya y Almirante Oquendo. Fíjate en las hileras de apoyos de madera y en las grúas de los talleres.',
    [43,38,-328,-.29],'Las tres botaduras en Sestao · Rialia',museum+'mar/astilleros-del-nervion/'),
  stop('dique','El dique de los astilleros',-63,dock,40,
    'Junto a los peldaños de piedra flota la compuerta del dique de 1888. Para cerrar la entrada se inundaban los tanques de su casco de acero. Al vaciarlos, la compuerta volvía a flotar. El amarre y las dimensiones son aproximados.',
    [20,19,-477,-.19],'La compuerta del dique · Gobierno Vasco','https://www.euskadi.eus/contenidos/informacion/kultura_ondare_argitalpenak/eu_def/adjuntos/Euskadiko%20Industria%20Ondarea%2C%201.liburukia.pdf#page=533'),
  stop('galana','La Galana · Sestao',-365,48,25,
    'Tres corredores de madera recorren la fachada. Desde cada uno se entra a varias viviendas obreras. Francisco Berriozabal proyectó esta casa de vecindad de 38 metros de largo en 1892.',
    [-332,17,67,-.10],'La casa de corredores · Gobierno Vasco','https://www.euskadi.eus/casa-la-galana/sestao/camino-de-santiago/web01-a2donjak/es/')
]

export const sestaoWork=[
  stop('maniobras','El tren de maniobras',-17,91,10,
    'Sigue a la pequeña locomotora de vapor por la vía del muelle. En los extremos se detiene y cambia de marcha sin dar la vuelta. La locomotora y el recorrido son una recreación.',
    [-6,9.7,99,-.21],'El ferrocarril y la siderurgia · Museotik','https://museotik.euskadi.eus/historia/-/la-industria-de-los-altos-hornos/'),
  stop('gabarra-sestao','La gabarra de Sestao',-3,151,18,
    'Mira cómo se tensan los cables de la grúa al levantar el paquete de chapas. La plataforma gira un cuarto de vuelta y la carga desciende a la bodega. La maniobra es una interpretación.',
    [19,14,165,-.194],'Transporte de mercancías por la ría','https://www.gabarra-athletic.eus/lagabarra.php')
]

// The 1888 hollow gate had ballast tanks below its machinery floor
// (Patrimonio Industrial en Euskadi I, PDF p. 533, linked in the guide).
// 20 m of riveted steel: https://ezagutubarakaldo.net/industria-y-patrimonio-en-la-ria-de-bilbao-iii/
// The open berth between two flights of steps and deck fittings are inferred.
function dockGate({scene,obstacle}){
  const [x,z]=along(-35,dock-9.5),bounds=movingObstacle(obstacle,20.2,4.7)
  const shape=new T.Shape([[-1.42,2.2],[1.42,2.2],[1.42,1.35],[2.12,.6],
    [2.28,-.35],[1.74,-1.62],[.55,-2.5],[-.55,-2.5],[-1.74,-1.62],
    [-2.28,-.35],[-2.12,.6],[-1.42,1.35]].map(([u,v])=>new T.Vector2(u,v)))
  const shell=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false}).translate(0,0,-.5)
  movingParts(scene,'Sestao • Compuerta flotante del dique',(t,{place,b,add,disk})=>{
    const h=tide(t)
    place(x,h,z,heading)
    bounds(x,z,h+3.36,heading)
    add(shell,0,0,0,1,1,20,iron,half)
    for(let i=-5;i<=5;i++)add(shell,i*2,0,0,1.035,1.025,.11,i%5?slate:oxide,half)
    b(0,2.24,0,20.15,.14,3.04,wood)
    for(const s of halves){
      b(0,1.93,s*1.43,20.08,.14,.08,oxide)
      b(0,2.33,s*1.42,20,.14,.13,slate)
      for(let j=-4;j<=4;j++)b(j*1.76,2.82,s*1.36,.083,1.04,.083,iron)
      for(const y of [2.84,3.32])b(0,y,s*1.36,14.18,.073,.073,y>3?cream:iron)
      // Pump access covers, mushroom vents and mooring lines to fixed bitts.
      b(s*4,2.41,0,2.4,.22,1.34,slate)
      b(s*4,2.55,0,2.53,.1,1.46,iron)
      add(disk,s*1.43,2.68,0,.54,.76,.54,oxide)
      add(disk,s*1.43,3.08,0,.86,.16,.86,cream)
      add(disk,s*8,2.55,-1.2,.37,.53,.37,iron)
      add(disk,s*8,2.84,-1.2,.56,.11,.56,slate)
      const rise=deck+.43-h-2.68
      b(s*8,2.68+rise/2,-3.6,.096,.096,hypot(4.8,rise),honey,0,0,atan2(rise,4.8))
    }
  })
}

// The factories are compact interpretations of their separate, pre-1902
// sites. Keep the longitudinal axis of the works parallel to the river.
export function buildSestao(kit){
  const {scene,ground,obstacle,place,offset,b,add,rock,wall,S,G,H,cylinder,opening,
    glass,inlay,finish,tree,chimneys=[]}=kit
  let seed=1889
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const gravel=kit.paint(256,(r,grey,shade,patch)=>{
    r(0,0,256,256,'#af997f')
    for(let i=0;i<120;i++)patch(256*rnd(),256*rnd(),rnd()*26,'#342c242e')
    for(let i=0;i<980;i++)r(256*rnd(),256*rnd(),1.5+rnd()*2,1.3,rnd()>.5?'#5c453837':'#fbe4ba38')
  },46)
  const road=walkway(scene,'Sestao • muelles y caminos',gravel)
  const clinker=kit.paint(128,(r,grey)=>{
    r(0,0,128,128,'#bda793')
    for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
      const x=i*16+j%2*8,y=j*8
      r(x,y,15,7,grey(208+47*rnd()))
      r(x,y+6,15,1,'#00000023')
    }
  },26)
  const factoryWall=kit.coat(new T.BoxGeometry(),clinker,6,9)
  const flue=kit.coat(new T.CylinderGeometry(.29,.5,1,16),clinker,9,24)
  const ring=new T.CylinderGeometry(.5,.5,1,14),stack=new T.CylinderGeometry(.29,.5,1,16)
  const dome=new T.SphereGeometry(.5,12,6,0,PI*2,0,half),parts={b,add,disk:ring}
  function origin(u,v,y=deck,a=0){
    const [x,z]=along(u,v)
    place(x,y,z,heading+a)
  }
  function block(u,v,w,d,h,y=deck,a=0,under=0){
    obstacle(...along(u,v),w,d,y+h,heading+a,under)
  }
  function perch(u,v,y){
    const [x,z]=along(u,v)
    scene.userData.perches.push({x,y,z})
  }
  function pavement(u,v,y=deck){
    const [x,z]=along(u,v)
    return [x,y,z,u/26,v/26]
  }
  function yard(l,r,a,b,h=deck,k=h){
    road.quad(pavement(l,a,h),pavement(l,b,h),pavement(r,b,k),pavement(r,a,k))
  }
  function person(u,v,a,n,y=deck,dress=false){
    origin(u,v,y,a)
    walker(parts,{...outfit(n),style:1,skin:0xc99268,coat:n%2?0xc0ad8e:0xe9ddc9,
      workshirt:true,hat:iron,dress,blouse:true,headscarf:cream,frock:n%2?oxide:blue},
      0,sin(n)*.14,0,.4*cos(n),.1)
  }
  function stone(x,y,z,w,h,d,c=ash){add(rock(w,h,d),x,y,z,w,h,d,c)}
  function smoke(u,v,h,scale){
    const [x,z]=along(u,v)
    chimneys.push({x,z,y:deck+h,scale,ship:true,strength:1.15})
  }
  // Deck faces end at the lips of the masonry, including the open graving dock.
  function revetment(u,v,w,d){
    origin(u,v)
    stone(0,-3.3,0,w,6.45,d,0x928879)
    b(0,-.18,0,w+.09,.35,d+.09,0xccb597)
  }
  let end=-551
  for(const a of [dock,...slips,521]){
    const edge=a===521?497:a-(a===dock?15:12)
    // Leave the passenger line unobstructed as its grade falls towards Bilbao.
    if(edge>0){
      yard(-183,0,end,0)
      yard(-147,0,0,100)
      yard(-110,0,100,edge)
    }else yard(-183,0,end,edge)
    revetment(-8,(end+edge)/2,16,edge-end)
    for(let v=end+4;v<edge-2;v+=17){
      origin(-1,v)
      cylinder(0,.27,0,.46,.54,iron)
      cylinder(0,.57,0,.68,.14,soot)
      b(1.24,-1.7,0,.45,4,.56,wood)
      perch(-1,v,deck+.64)
    }
    end=a+(a===dock?15:12)
  }
  yard(-183,-148,dock-15,dock+15)
  revetment(-158,dock,20,30)
  dockGate(kit)
  for(const s of halves){
    origin(-35+s*8,dock-15.5)
    cylinder(0,.27,0,.46,.54,iron)
    cylinder(0,.57,0,.68,.14,soot)
    perch(-35+s*8,dock-15.5,deck+.64)
  }
  for(const side of halves){
    revetment(-74,dock+side*22,148,14)
    origin(-74,dock+side*15)
    for(let j=1;j<=6;j++)stone(0,-.63*j-.22,-side*(j*.44-.21),148,.87,.49,0x95816f)
    for(let j=0;j<4;j++){
      const x=-130+j*37
      origin(x,dock+side*16)
      for(let k=0;k<8;k++)b(0,-.45*k-.42,-side*(1.15+k*.38),2,.46,.51,cream)
    }
  }
  for(const a of slips){
    yard(-183,-110,a-12,a+12)
    yard(-110,2,a-12,a+12,deck,-.46)
    for(const side of halves){
      revetment(-55,a+side*16.5,110,9)
      origin(-54,a,1.91)
      for(const z of [3,6])b(0,0,z*side,112,.25,.35,wood,0,-.042)
      for(let i=0;i<20;i++){
        const x=i*5-53
        b(x,-x*.042,side*4.5,.46,.32,4.7,honey)
        b(x,.46-x*.042,side*6,.4,1.32,.42,wood,0,0,-side*.54)
      }
    }
    for(let i=0;i<25;i++){
      const x=i*4-53
      for(let j=0;j<3;j++)b(x,.14+j*.26-x*.042,0,j%2?1.15:1.7,.26,j%2?2:1.24,j%2?honey:wood)
    }
  }
  // Jointed timber derricks, stays, hoist drums and suspended iron hooks.
  function crane(u,v){
    origin(u,v)
    cylinder(0,.55,0,4.3,1.1,iron)
    cylinder(0,1.27,0,3.8,.34,oxide)
    b(0,9,0,.65,16,.65,wood)
    for(const s of halves){
      b(-1.6,8.7,s*.66,.32,15.4,.31,honey,0,-.21)
      b(5.5,8,s*.41,.37,16,.34,honey,0,-.81)
      b(5.5,15,s*.41,11.73,.063,.063,iron,0,-.34)
      b(11,10,s*.22,.065,6.4,.065,iron)
      add(ring,-1.9,2.1,s*.74,1.52,.23,1.52,iron,0,0,half)
    }
    b(11,6.71,0,.37,.69,.66,iron)
    add(ring,-1.9,2.1,0,1.08,1.5,1.08,ash,0,0,half)
    block(u-1,v,5,3.4,17)
    for(let i=1;i<=5;i++)block(u+i*2,v,2,1.1,17,deck,0,deck+(i===5?6.24:i*2-.5))
    perch(u,v,deck+17)
  }
  for(const v of [-454,-411,-369,-325,408])crane(-8,v)

  shunter(kit)
  lighter(kit)
  for(const s of halves){
    origin(-.4,151+s*9.46)
    cylinder(0,.27,0,.45,.54,iron)
    cylinder(0,.55,0,.68,.14,soot)
  }
  origin(-8,140)
  for(let i=0;i<12;i++)b(0,.06+.12*i,0,2.14,.117,3.62,i%2?slate:0x6a7074)
  block(-8,140,2.14,3.62,1.44)
  function chimney(u,v,h,w){
    origin(u,v)
    stone(0,3,0,w+1,6,w+1,0x92503b)
    add(flue,0,h/2,0,w,h,w,0x984d35)
    for(let i=1;i<8;i++)cylinder(0,i*h/8,0,w*(1.024-.42*i/8),.19,iron)
    cylinder(0,h-1,0,w*.71,1.92,oxide)
    cylinder(0,h-.19,0,w*.78,.38,brick)
    cylinder(0,h,0,w*.53,.08,soot)
    block(u,v,w+1,w+1,h)
    smoke(u,v,h,1.7)
  }
  function hall(u,v,w,d,h,c=brick,a=0){
    origin(u,v,deck,a)
    stone(0,.66,0,w+.33,1.46,d+.33)
    add(factoryWall,0,h*.5,0,w,h,d,c)
    add(G,0,h,0,w+.61,w*.213,d+.81,slate)
    const top=h+w*.213
    b(0,top,0,3,1.84,d*.84,iron)
    b(0,top+1,0,3.9,.26,d*.86,ash)
    for(const s of halves){
      offset(0,0,s*d/2,s===1?0:PI)
      b(0,2.92,.1,5.46,5.84,.29,soot)
      for(const side of halves){
        b(side*1.86,2.92,.28,1.8,5.76,.17,wood)
        b(side*1.86,2.92,.39,.17,5.96,.14,honey,0,side*.26)
        opening(side*w*.31,2,.07,2.6,h-3,blue,true)
      }
      add(ring,0,h,.45,2.63,.32,2.63,cream,0,0,half)
      add(ring,0,h,.66,2.17,.16,2.17,iron,0,0,half)
      for(let j=-1;j<2;j++)b(0,h+j*.43,.77,1.94,.085,.11,ash)
      offset(s*w/2,0,0,s*half)
      const n=Math.floor(d/6)
      for(let j=0;j<n;j++){
        const x=d*((j+.5)/n-.5)
        b(x-d/n*.5,h*.5,0,.61,h,.65,oxide)
        inlay(x,h*.55,.08,3.69,h*.59,cream)
        inlay(x,h*.55,.11,3.26,h*.54,glass)
        b(x,h*.55,.15,.13,h*.56,.13,iron)
        if(Math.abs(x)<d*.42-2)b(x,top+.3,1.53-w/2,4,.86,.16,blue)
      }
      b(0,h-.23,.11,d,.44,.49,cream)
    }
    block(u,v,w,d,top+1.14,deck,a)
    perch(u,v,deck+top+1.14)
  }
  for(const u of [-168,-141]){
    hall(u,-394,22,121,11)
    hall(u,-236,21,106,9,0xb98c68)
  }
  chimney(-153,-309,39,4.4)
  hall(-122,-534,20,45,8,0x966149,half)
  hall(-35,-534,22,44,7,brick,half)
  chimney(-81,-533,34,4)
  for(const s of halves){
    origin(-74,dock+s*16.8)
    for(const v of [-1,1])b(0,.15,v*.68,146,.24,.14,iron)
    for(let i=-17;i<=17;i++)b(i*4,.081,0,.24,.16,2.44,wood)
  }
  for(const [u,v] of [[-56,-513],[-112,-466],[-102,-512],[-70,-462],[-38,-462],[-28,-203],[-11,22],[-10,330]]){
    origin(u,v)
    for(let j=0;j<4;j++)for(let i=0;i<5-j;i++){
      const z=1.5*(i+j*.5-2),y=.7+1.25*j
      add(ring,0,y,z,1.44,6,1.44,oxide,0,half)
      for(const k of halves)add(ring,k*3,y,z,1.19,.1,1.19,soot,0,half)
    }
    block(u,v,6,7.44,5.2)
  }
  for(const v of [-472,-509])for(let i=0;i<4;i++)person(-93+i*2,v,.87*i,i)
  for(const u of [-104,-79,-54])hall(u,-229,22,133,10)
  for(const u of [-132,-103,-74,-45]){
    hall(u,-79,24,76,10,0xa76648)
    hall(u,28,24,88,11)
  }
  chimney(-117,-27,46,5)
  chimney(-63,-27,39,4.6)
  for(const u of [-127,-92,-57]){
    origin(u,86)
    for(let i=-1;i<=1;i++)for(let j=0;j<6;j++){
      b(i*8,j*.26+.13,0,5.8,.23,3.23,j%2?slate:0x858b8a)
      for(const s of halves)b(i*8+s*1.76,j*.26+.14,0,.13,.26,3.26,iron)
    }
    block(u,86,22,3.26,1.56)
  }
  for(const v of [146,232,322,414])hall(-91,v,27,70,12)
  hall(-51,150,29,79,11,0xac7352)
  hall(-48,448,27,69,12)
  chimney(-73,184,55,5.8)
  chimney(-73,397,52,5.5)
  // Two coke blast furnaces, with stoves, hot-blast mains and charging lifts.
  for(const v of [268,352]){
    origin(-54,v)
    stone(0,3,0,14,6,14,oxide)
    add(stack,0,15,0,13,22,13,iron)
    for(let j=0;j<7;j++)cylinder(0,6+j*3,0,13-.76*j,.41,brick)
    cylinder(0,26,0,11,.83,iron)
    cylinder(0,27,0,6,2.8,ash)
    add(stack,0,30,0,7,3.4,7,oxide)
    for(const s of halves){
      b(s*5,16,0,.62,25,.62,iron)
      b(s*5,28,0,.62,3,.62,iron)
      b(0,29,s*2.7,11,.24,.24,iron)
      b(0,25.9,s*1.3,41,.37,.25,iron)
      for(let j=-8;j<9;j++)b(j*2.5,25,s*1.3,.16,2.3,.16,iron)
      const x=s*20
      b(x,12.42,0,4,24.84,4,oxide)
      b(x,25.3,0,5.6,2.13,5.6,slate)
      b(x,26.5,0,6.52,.45,6.52,iron)
      for(let j=0;j<5;j++)for(const k of halves)b(x,2.5+j*4.92,2.07,.2,6.41,.2,iron,0,k*.68)
      block(-54+x,v,6.5,6.5,26.71)
      for(let i=-1;i<=1;i++){
        const z=20*s+i*8
        cylinder(0,10,z,6.38,20,ash)
        add(dome,0,20,z,6.39,6.38,6.39,oxide)
        for(let j=0;j<6;j++)cylinder(0,2+3.16*j,z,6.6,.33,iron)
        add(ring,4.68,6.8,z,1.9,5.3,1.9,oxide,0,half)
        block(-54,v+z,6.6,6.6,23.2)
      }
    }
    b(0,24,0,41,.66,3,iron)
    add(ring,7,6.8,0,2,58,2,oxide,0,0,half)
    block(-54,v,14,14,31.7)
    block(-54,v,41,3,26,deck,0,deck+23.4)
    block(-47,v,2,58,8,deck,0,deck+5.73)
  }
  for(const u of [-22,-17]){
    origin(u,83)
    b(0,.06,0,3.1,.12,810,ash)
    for(const s of halves)b(.73*s,.19,0,.14,.22,810,iron)
    for(let i=-80;i<81;i++)b(0,.13,i*5,2.7,.12,.28,wood)
    for(let j=0;j<7;j++){
      const v=j*5.4+(u===-22?204:-150)
      b(0,.88,v,2.67,.29,4.94,iron)
      for(const s of halves){
        b(1.18*s,1.56,v,.23,1.3,4.8,wood)
        b(0,1.56,v+2.35*s,2.5,1.25,.19,oxide)
        for(const t of halves)add(ring,.94*s,.61,v+t*1.43,.93,.31,.93,iron,0,half)
      }
      add(S,0,2.13,v,2.74,1.17,5.63,u===-22?oxide:soot)
      block(u,v+83,2.65,4.89,2.66)
    }
  }
  for(const [i,v] of [-459,-413,-328,-176,-125,81,98,189,238,312,356,412].entries()){
    person(-12,v,i*1.17,i)
    if(i%2)person(-12.4,v+1.78,PI+i*.4,i+2)
  }
  finish('Sestao • Astilleros del Nervión, La Iberia y La Vizcaya')

  // La Galana. The 38 × 9.5 m plan and the three timber galleries follow
  // the Centro de Patrimonio Cultural Vasco. Colour and furnishings inferred.
  const g=7.26
  origin(-365,48,g,half)
  stone(0,-1.34,0,38.2,2.88,9.7)
  add(wall,0,6.21,0,38,12.42,9.5,0xe5cc9d)
  add(G,0,12.42,0,10.45,2.59,39,0x964934,half)
  b(0,15,0,39,.2,.24,oxide)
  for(const s of halves){
    offset(0,0,s*4.75,s===1?0:PI)
    for(let i=0;i<4;i++){
      const y=i*3.1
      b(0,y+.04,0,38.2,.19,.42,cream)
      for(let j=0;j<12;j++){
        const x=(j-5.5)*3.1,door=j%2===0&&s===1
        inlay(x,y+1.316,.052,1.52,2.41,cream)
        if(door){
          b(x,y+1.14,.11,1.26,2.28,.15,wood)
          for(const k of halves){
            b(x+k*.31,y+1.64,.195,.43,.74,.043,honey)
            b(x+k*.31,y+.58,.195,.43,.83,.043,0x875b40)
          }
          add(S,x+.47,y+1.08,.24,.14,.14,.12,0xe1b150)
        }else{
          inlay(x,y+1.59,.07,1.18,1.65,glass)
          b(x,y+1.59,.1,.082,1.7,.09,wood)
          b(x,y+.7,.15,1.5,.15,.28,cream)
        }
      }
    }
    for(let k=0;k<4;k++){
      const x=(k-1.5)*9
      b(x,14,-3.36,.74,2.43,.67,brick)
      b(x,15.2,-3.36,.97,.25,.83,cream)
    }
  }
  offset(0,0,4.75)
  for(let i=0;i<13;i++){
    const x=(i-6)*3.1
    b(x,6.26,1.68,.17,12.54,.18,wood)
    for(const k of halves)for(let j=1;j<=4;j++)b(x+k*.27,j*3.1-.39,1.68,.109,.98,.14,wood,0,-k*.68)
  }
  for(let j=1;j<=3;j++){
    const y=j*3.1
    b(0,y-.1,.95,38,.22,1.97,honey)
    for(const h of [.14,1.01])b(0,y+h,1.8,38,.108,.13,wood)
    for(let i=0;i<144;i++)b((i-71.5)*.264,y+.56,1.8,.064,.88,.084,wood)
    for(const s of halves)b(s*18.91,y+.99,.9,.09,.09,1.81,wood)
    for(let k=0;k<3;k++){
      const x=-14+j*3+k*5
      b(x,y+.61,1.94,1.3,.99,.05,[0xad7764,cream,blue][(k+j)%3])
      b(x,y+1.08,1.82,1.3,.06,.24,cream)
    }
  }
  b(0,12.48,1.12,39,.21,2.7,oxide,0,0,.13)
  for(let i=-1;i<=1;i++)person(-359.15,48+i*12,half+i*.42,i+2,g+(i+2)*3.1+.01,true)
  block(-364,48,11.8,38,15.1,g)
  for(let i=-2;i<=2;i++)perch(-365,48+i*8,g+15.1)
  origin(-365,48,g)
  stone(5.83,-1.05,0,2.18,2.1,38,cream)
  for(let i=0;i<8;i++){
    const h=-.16*i
    stone(7+i*.36,h-.27,0,.38,.53,38,0xc3ac87)
  }

  // Roads sample both verges. Use their exact triangles in walkingSurface.
  const streets=[],plots=[]
  function path(points,width){
    let prev
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[X,Z]=points[i],dx=X-x,dz=Z-z
      const length=hypot(dx,dz),n=Math.ceil(length/2.5)
      streets.push({x,z,dx,dz,width,length})
      for(let j=+!!prev;j<=n;j++){
        const next=halves.map(side=>{
          const u=x+j*dx/n+side*width*.5*dz/length
          const v=z+j*dz/n-side*width*.5*dx/length
          return [u,ground(u,v)+.104,v,u/18,v/18]
        })
        if(prev)road.quad(prev[0],next[0],next[1],prev[1])
        prev=next
      }
    }
  }
  const main=[[-314,1090],[-306,1200],[-271,1320],[-204,1460],[-178,1560],[-137,1670],
    [-121,1780],[-55,1860],[5,1930],[94,1990],[190,2043],[305,2083],[407,2073],along(-351,105)]
  path(main,8)
  path([along(-351,-331),along(-351,282)],7)
  for(const v of [-255,-102,105,218])path([along(-351,v),along(-247,v),along(-184,v)],5)
  // Connecting lanes and scattered smallholdings are illustrative. Keep
  // gaps open at each junction, as well as over the railway formation.
  const lanes=[
    [[-158,1618],[-95,1593],[8,1537],[105,1532],[192,1594],[265,1634],along(-351,-331)],
    [[-240,1385],[-104,1397],[-25,1442],[71,1480],[170,1486],[252,1548],along(-351,-331)],
    [[-120,1780],[-45,1736],[41,1721],[138,1771],[238,1776],[357,1812],along(-351,-102)],
    [[5,1930],[100,1892],[205,1879],[285,1900],[365,1961],[465,2000],along(-351,105)],
    [[-314,1090],[-244,1158],[-174,1208],[-104,1298],[-25,1442],[8,1537],[41,1721],[100,1892],[94,1990]],
    [[-241,1595],[-241,1570],[-303,1520],[-331,1446],[-335,1365],[-284,1300],[-274,1300]],
    [[-251,1680],[-290,1778],[-244,1850],[-141,1890],[-55,1860]],
    [[-183,1645],[-146,1645]], [[-317,1294],[-273,1294]],
    [[192,1594],[202,1666],[238,1776],[205,1879],[190,2043]],
    [[-174,1208],[-119,1221],[-45,1252],[25,1302],[104,1378],[170,1486]]
  ]
  for(const [i,lane] of lanes.entries())path(lane,i%3?4.5:6.4)
  function clear(x,z,r){
    if(x>trackX(z)-28&&z<1800)return false
    if((x+369)**2+(z-1294)**2<72*72||Math.abs(x+218)<59&&Math.abs(z-1638)<61)return false
    if(plots.some(([u,v,t])=>(u-x)**2+(v-z)**2<(t+r)**2))return false
    for(const lane of streets){
      const U=x-lane.x,V=z-lane.z
      const t=Math.max(0,Math.min(1,(U*lane.dx+V*lane.dz)/(lane.length**2)))
      if((U-lane.dx*t)**2+(V-lane.dz*t)**2<(r+lane.width/2)**2)return false
    }
    plots.push([x,z,r])
    return true
  }
  function house(x,z,a,j,small=false){
    if(!clear(x,z,small?7:8.6))return
    const w=12+j%4,d=9+j%3,storeys=small?2:2+j%3,h=storeys*3.13
    const front=(u,v)=>[x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v]
    const corners=halves.flatMap(s=>halves.map(k=>ground(...front(s*w/2,k*d/2))))
    const y=ground(x,z)+.11,foot=y-Math.min(...corners)+.78
    place(x,y,z,a)
    stone(0,.35-foot/2,0,w+.18,foot+.41,d+.18)
    add(wall,0,h*.5,0,w,h,d,[0xd6ac7d,0xc28564,0xd9bf9f,0xe8dbc4,0xb6ac94][j%5])
    add(j%3?G:H,0,h,0,d+1,2.18,w+1,[0x8e4632,0x9a503b,0xb75c3f][j%3],half)
    b(w*.31,h+1.7,1.56,.86,2.85,.88,brick)
    b(w*.31,h+3.1,1.56,1.01,.22,1.03,ash)
    obstacle(x,z,w,d,y+h+2.18,a)
    scene.userData.perches.push({x,y:y+h+2.18,z})
    for(const s of halves){
      offset(0,0,s*d/2,s===1?0:PI)
      b(0,h,0,w+.71,.21,.9,wood)
      for(let k=0;k<storeys;k++)for(let i=-1;i<=1;i++){
        const u=w*i*.29,v=k*3.13,door=!i&&!k
        inlay(u,v+1.49,.051,1.76,2.42,cream)
        inlay(u,v+(door?1.23:1.55),.09,1.35,door?2.45:1.89,door?wood:glass)
        if(k>0&&!i&&s===1&&!small){
          b(0,v+.36,.43,2.4,.15,1.12,ash)
          b(0,v+1.29,.94,2.35,.094,.084,iron)
          for(let m=-4;m<=4;m++)b(m*.281,v+.85,.93,.051,.98,.061,iron)
        }
      }
      offset(w*.5*s,0,0,s*half)
      for(let k=0;k<storeys;k++)for(const p of halves)inlay(p*d*.26,k*3.13+1.54,.076,1.26,1.8,glass)
    }
  }
  function plant(x,z,h){
    const y=ground(x,z)
    place(x,y,z)
    tree(0,0,0,h,h>8)
    obstacle(x,z,h*.23,h*.23,y+h*.94)
  }
  for(let i=1;i<main.length-1;i++){
    const [x,z]=main[i-1],[X,Z]=main[i],dx=X-x,dz=Z-z
    const a=atan2(dx,dz),n=Math.floor(hypot(dx,dz)/21)
    for(let j=0;j<n;j++)for(const s of halves){
      const k=i*23+j*7+s,u=x+(j+.5)*dx/n,v=z+(j+.5)*dz/n
      if((u<-165&&v>1540&&v<1720)||(v>1248&&v<1342&&s<0))continue
      if(k%4===0||i>10)plant(u+cos(a)*s*8,v-sin(a)*s*8,6+k%6)
      else house(u+cos(a)*s*13,v-sin(a)*s*13,a-s*half,k)
    }
  }
  for(let i=0;i<=31;i++){
    const v=-309+i*18
    if(Math.abs(v+172)<54||[105,218,-255,-102,45].some(a=>Math.abs(a-v)<15)||(v>9&&v<84))continue
    for(const s of halves)if((i+s)%4)house(...along(-351+s*13,v),heading-s*half,i+3+s)
    else plant(...along(-351+s*8,v),6+i%6)
  }
  for(const [i,lane] of lanes.entries()){
    if(i===7||i===8)continue
    for(let j=1;j<lane.length;j++){
      const [x,z]=lane[j-1],[X,Z]=lane[j],dx=X-x,dz=Z-z
      const a=atan2(dx,dz),n=Math.ceil(hypot(dx,dz)/22)
      for(let k=0;k<n;k++)for(const side of halves){
        const d=side*(11+rnd()*4),t=(k+.5)/n,u=x+t*dx+d*cos(a),v=z+t*dz-d*sin(a)
        if(u>319)continue
        if(rnd()<.42)house(u,v,a-side*half,i*17+j*11+k,true)
        else if(clear(u,v,3))plant(u,v,5+rnd()*7)
      }
    }
  }
  // Windbreaks and the little orchards behind the road-front houses.
  for(const [x,z,n,m,a] of [[-113,1495,10,7,.25],[117,1661,8,7,.09],[293,1875,7,5,-.35],
    [94,1330,8,5,.42],[-320,1651,8,10,.16],[-252,1761,7,7,.22],[-47,1830,9,6,.47],
    [265,1994,8,9,.16],[-221,1284,7,7,.07],[96,1571,7,5,.37],[311,1740,8,7,.58]]){
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const X=x+8*(i*cos(a)+j*sin(a)-n*.5)+rnd()*2,Z=z+8*(j*cos(a)-i*sin(a)-m*.5)+rnd()*2
      if(clear(X,Z,3.2))plant(X,Z,5.4+rnd()*2.58)
    }
  }
  // Evening lamps, wheelbarrows and benches along the workers' road.
  for(let i=0;i<30;i++){
    const v=-303+i*19
    if([105,218,-255,-102,-172,45].some(a=>Math.abs(a-v)<15))continue
    const u=-351+4.25*(i%2?1:-1),y=ground(...along(u,v))
    origin(u,v,y)
    cylinder(0,1.51,0,.118,3.18,iron)
    cylinder(0,.27,0,.32,.72,iron)
    cylinder(0,3.18,0,.45,.12,iron)
    b(0,3.55,0,.38,.59,.38,cream)
    for(const s of halves)for(const k of halves)b(s*.19,3.55,k*.19,.043,.66,.043,iron)
    b(0,3.91,0,.58,.14,.58,slate)
    add(S,0,4.08,0,.17,.22,.17,iron)
    block(u,v,.42,.42,4.2,y)
    if(i%3)continue
    origin(u,v+2,y)
    b(0,.48,0,.67,.15,2.4,wood)
    b(i%2?.31:-.31,.84,0,.12,.48,2.4,honey)
    for(const s of halves)b(0,.23,s*.88,.58,.49,.21,iron)
    block(u,v+2,.65,2.4,1.09,y)
  }
  for(const [u,v] of [[-45,80],[-81,95],[-78,-154],[-41,-516],[-30,291]]){
    origin(u,v)
    for(const s of halves){
      b(s*.48,.62,0,.093,.13,2.74,wood)
      b(s*.52,.91,-.41,.13,.61,1.37,honey,0,s*.12)
      b(s*.48,.33,.31,.11,.62,.11,wood)
      b(0,.88,-.41+s*.63,1.07,.6,.11,honey)
    }
    b(0,.65,-.41,1.04,.12,1.26,wood)
    add(ring,0,.44,-1.15,.88,.13,.88,iron,0,half)
    for(let i=0;i<5;i++)b(0,.44,-1.15,.16,.8,.046,honey,0,0,i*PI/5)
    add(S,0,1.06,-.41,1.12,.52,1.35,soot)
    block(u,v,1.11,2.96,1.35)
    person(u,v+1.93,PI,3)
  }
  for(let i=0;i<16;i++){
    const v=-48+i*11,u=-351+sin(i)*2
    person(u,v,i*1.52,i,ground(...along(u,v))+.104,i%3===0)
  }
  finish('Sestao • La Galana y las casas de la ladera')
  oldSestao(kit,road,plant)
  road.finish()
}
