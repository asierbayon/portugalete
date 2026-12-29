import * as T from './three.js'
import {barakaldoTown} from './barakaldo-town.js'
import {walkway} from './walkway.js'
import {barakaldoBank,desiertoTrack} from './barakaldo-plan.js'
import {walker,outfit} from './people.js'
import {viewParts} from './motion.js'

const {PI,sin,cos,atan2,hypot}=Math
const sides=[-1,1],half=PI/2
const iron=0x32383a,steel=0x545e62,coal=0x29272b,rust=0x8e4533,brick=0xb36748,
  ochre=0xc99c62,wood=0x70412a,cream=0xf0dfbb,ash=0xb6a389,slate=0x495662,green=0x345551
const level=5.1,deck=level+.064
const industrial='https://ezagutubarakaldo.barakaldo.eus/wp-content/uploads/2023/07/K06_Informe-Pourcel.pdf#page=30'
const architecture='https://www.enkarterrimuseoa.eus/EnkarterrietakoMuseoa/ficherospublicaciones/archivos/barakaldo.%20arquitectura%20contemporanea%20%281870-1975%29.pdf'
const archive='https://argazkiak.barakaldo.eus/?lang=es&p='
function stop(id,name,x,z,r,text,eye,label,url){
  const [u,h,v,p]=eye
  return [name,x,z,r,text,[u,h,v,atan2(x-u,v-z),p],label,url,id]
}

export const barakaldoPoints=[
  stop('barakaldo','Barakaldo · El Carmen',1174,3100,68,
    'En la confluencia del Galindo y la ría, busca los hornos y las chimeneas de la fábrica de los Ybarra. En 1882 se constituyó aquí la sociedad Altos Hornos y Fábricas de Hierro y Acero de Bilbao. La distribución de los talleres es aproximada.',
    [1362,71,3031,-.245],'La fábrica de Nuestra Señora del Carmen · Visit Barakaldo','https://visitbarakaldo.eus/conoce-la-ciudad/historia-y-cultura'),
  stop('bessemer','Los convertidores Bessemer',1172,3238,21,
    'La acería contaba con dos grandes convertidores. Acércate por el lado abierto de la nave y mira cómo bascula uno de los recipientes. En el suelo, una fila de lingoteras espera la colada.',
    [1213,15.6,3252,-.18],'El informe de Alexandre Pourcel · K Barakaldo (PDF)',industrial),
  stop('franco-belga','Los cargaderos de la Franco-Belga',barakaldoBank(3532),3532,31,
    'Sigue los raíles hasta el castillete de madera. Allí basculaba la plataforma con el vagón y el mineral caía por la vertedera hasta la bodega. Entre 1889 y 1893 se elevaron los tres cargaderos y se alargaron las vertederas para alcanzar el centro de los barcos mayores.',
    [barakaldoBank(3532)+60,23,3584,-.17],'Patrimonio industrial de Bizkaia · La Franco-Belga (PDF)','https://www.bizkaia.eus/dokumentuak/04/ondarea_bizkaia/pdf/Ondare/1029%20C.pdf'),
  stop('desierto','Estación de Desierto',776.3,3620,18,
    'El edificio de viajeros tenía una sola planta. Desde el andén, mira las piezas de hierro que sostienen la marquesina. La segunda planta que conocemos hoy llegó más de dos décadas después.',
    [746,12,3639,-.15],'Los planos de la estación · Ezagutu Barakaldo','https://ezagutubarakaldo.net/patrimonio-ferroviario-de-barakaldo-2/'),
  stop('galindo','El puente del Galindo',792,2660,28,
    'El tren pasa por una caja de hierro sobre la desembocadura del Galindo. Sigue las diagonales de las vigas desde Lasesarre hasta Sestao. Se ha simplificado la playa de vías en los dos extremos.',
    [841,18,2688,-.165],'El puente ferroviario · Ezagutu Barakaldo','https://ezagutubarakaldo.net/puentes-alzola-y-galindo-fichas-patrimonio/'),
  stop('vilallonga','Plaza de Vilallonga',829,3620,19,
    'En 1900 la plaza del Desierto tomó el nombre de Vilallonga. El vecindario también la conocía como la plaza de Abajo. Cruza el mercado para ver la estación y la fachada de la escuela.',
    [805,19,3644,-.31],'La plaza en 1904 · Archivo de Barakaldo',archive+'22135'),
  stop('artes-oficios','La Escuela de Artes y Oficios',830,3581,15,
    'En el edificio de la plaza se reunieron con el tiempo clases, mercado y dependencias municipales. La fachada se inspira en una imagen de 1920, posterior a la ampliación de la escuela.',
    [819,12.3,3605,-.076],'La escuela en 1920 · Archivo de Barakaldo',archive+'13679'),
  stop('fueros','La plaza de los Fueros',430,3770,29,
    'El camino de la estación sube desde el Desierto hasta esta plaza. La propuesta de ensanche de Casto de Zabala, de 1890, respondía al crecimiento de los barrios cercanos a las fábricas.',
    [407,59,3815,-.293],'El plano de población de 1890 · Museo de Las Encartaciones (PDF)',architecture+'#page=20'),
  stop('rageta','El ayuntamiento y las escuelas de Rágeta',445,3738,19,
    'Busca la peineta central con el reloj. El edificio reunía el ayuntamiento y las escuelas. Los balcones y las hileras de ventanas se inspiran en una fotografía posterior.',
    [432,46,3769,-.104],'El antiguo ayuntamiento · Archivo de Barakaldo',archive+'13958'),
  stop('san-vicente-barakaldo','San Vicente de Barakaldo',-390,3409,25,
    'El pórtico de madera daba cobijo a las reuniones de los vecinos. Sigue el tejadillo hasta la torre, levantada sobre el acceso al templo. A esta altura todavía se ven los caseríos de la antigua anteiglesia.',
    [-356,57,3451,-.221],'El templo y su pórtico · K Barakaldo (PDF)','https://ezagutubarakaldo.barakaldo.eus/wp-content/uploads/2023/06/K06_andre-prieto-la-iglesia-de-san-vicente.pdf#page=8')
]

// District helpers keep all paving and collision contacts in world metres.
function district(kit){
  const {ground,scene,place,b,add,rock,obstacle}=kit
  const gravel=kit.paint(128,(r,g,shade,patch)=>{
    r(0,0,128,128,'#aa9377')
    for(let i=0;i<80;i++)patch(64+64*sin(i*8.15),64+64*cos(i*2.85),12+i%11,'#59422b2e')
  },39)
  const road=walkway(scene,'Barakaldo • Muelles, calles y plazas',gravel)
  const clinker=kit.paint(128,(r,g)=>{
    r(0,0,128,128,'#958379')
    for(let i=0;i<16;i++)for(let j=-1;j<8;j++){
      const x=j*16+i%2*8,y=i*8
      r(x,y,15,7,g(215+36*cos(i*77+j*.71)))
      r(x,y+6,15,1,'#7441354a')
    }
  },31)
  const masonry=kit.coat(new T.BoxGeometry(),clinker,6,9)
  const flue=kit.coat(new T.CylinderGeometry(.31,.5,1,16),clinker,8,24)
  const disk=new T.CylinderGeometry(.5,.5,1,14),parts={b,add,disk}
  const pos=(x,z,a=0,y=deck)=>place(x,y,z,a)
  const stone=(x,y,z,w,h,d,c=ash,a=0)=>add(rock(w,h,d),x,y,z,w,h,d,c,a)
  function perch(x,z,y){scene.userData.perches.push({x,y,z})}
  function slab(x,z,w,d,y=deck,a=0,path=road){
    function corner(i,j){
      const U=x+(i*w*cos(a)+j*d*sin(a))*.5,V=z+(-i*w*sin(a)+j*d*cos(a))*.5
      return [U,y,V,U/27,V/27]
    }
    path.quad(corner(-1,-1),corner(-1,1),corner(1,1),corner(1,-1))
  }
  function person(x,z,a,i,y=ground(x,z)+.08,dress=false){
    pos(x,z,a,y)
    walker(parts,{...outfit(i),skin:0xcb946a,style:i%3===0?0:1,coat:[0x506671,0x765741,0xcbaf8a,0xe9dbbc][i%4],
      hat:i%2?iron:wood,workshirt:!dress,dress,frock:i%2?green:rust,blouse:i%3!==0,headscarf:cream},0,
      .1*sin(i),0,.22*sin(i*4.5),0)
  }
  function chimney(x,z,h,w){
    pos(x,z)
    stone(0,3,0,w+1.54,6.12,w+1.54,0x92624a)
    add(flue,0,.5*h,0,w,h,w,0xa35338)
    for(let i=1;i<8;i++)kit.cylinder(0,h*i/8,0,w*(1.027-.38*i/8),.24,iron)
    kit.cylinder(0,h-1.27,0,w*.71,2.54,rust)
    kit.cylinder(0,h-.19,0,w*.83,.39,brick)
    kit.cylinder(0,h,0,w*.54,.054,coal)
    obstacle(x,z,w,w,deck+h)
    kit.chimneys?.push({x,z,y:deck+h,scale:1.75,ship:true,strength:1.12})
  }
  return {...kit,road,gravel,disk,flue,masonry,pos,stone,slab,person,perch,chimney}
}

function works(k){
  const {b,add,G,finish,pos,stone,slab,person,cylinder,perch,chimney,obstacle,
    inlay,offset,glass,masonry,opening,scene}=k
  const dome=new T.SphereGeometry(.5,12,6,0,2*PI,0,half)
  const throat=new T.CylinderGeometry(.29,.5,1,18)
  function shed(x,z,w,d,h,colour){
    pos(x,z)
    stone(0,.61,0,w+.28,1.52,d+.28,0x867968)
    add(masonry,0,h*.5,0,w,h,d,colour)
    add(G,0,h,0,w+.82,w*.204,d+1,slate)
    const top=h+w*.204
    b(0,top,0,3.54,1.64,d*.86,steel)
    b(0,top+.95,0,4.14,.36,d*.87,iron)
    for(const s of sides){
      offset(0,0,s*d/2,s>0?0:PI)
      b(0,3,.12,6,6,.41,coal)
      for(const i of sides){
        b(i*1.77,2.81,.36,2.29,5.62,.21,wood)
        b(i*1.77,2.81,.51,.21,5.84,.12,ochre,0,-i*.38)
        opening(i*.334*w,2,.12,2.98,h-3,0x54707b,true)
      }
      offset(w*s/2,0,0,s*half)
      const n=Math.floor(d/6)
      for(let j=0;j<n;j++){
        const a=d*((j+.5)/n-.5)
        b(a-d/n*.5,h*.5,0,.63,h,.62,rust)
        inlay(a,h*.53,.08,4.03,h*.62,cream)
        inlay(a,h*.53,.11,3.64,h*.56,glass)
        b(a,h*.53,.15,.13,h*.61,.12,iron)
      }
      b(0,h-.21,.12,d,.43,.42,cream)
    }
    obstacle(x,z,w,d,deck+top+1.14)
    perch(x,z,deck+top+1.14)
  }
  for(const [x,z,w,d,h,c] of [[884,2933,44,201,12,brick],[945,2942,41,184,9,ochre],
    [1002,2941,42,193,10,brick],[1066,2938,36,202,12,rust],[889,3169,48,207,14,brick],
    [959,3194,40,246,13,brick],[1035,3185,52,244,10,ochre],[1086,3234,31,114,10,brick],
    [1162,2938,41,162,9,brick],[1215,2973,32,89,13,rust]])shed(x,z,w,d,h,c)
  for(const [x,z,h,w] of [[1114,3085,62,7.4],[1114,3157,59,6.4],[995,3111,43,5.5],[1121,2958,48,5.3]])chimney(x,z,h,w)
  // Blast furnaces, gas mains, hoist towers and hot-blast stoves.
  for(const z of [3075,3147]){
    const x=1174
    pos(x,z)
    stone(0,1.3,0,19,2.84,18)
    cylinder(0,7.2,0,10.6,9.42,coal)
    add(throat,0,20,0,13.4,19.5,13.4,rust)
    cylinder(0,31.54,0,7.83,4.73,iron)
    add(dome,0,33.87,0,7.9,6.99,7.9,steel)
    for(let j=0;j<7;j++){
      cylinder(0,12+3*j,0,13.56-.847*j,.53,iron)
      if(j%2===0)cylinder(0,12.51+3*j,0,16,.47,steel)
    }
    for(const s of sides){
      b(-12,17,s*4,.83,34,.83,iron)
      b(-19,17,s*4,.83,34,.83,iron)
      for(let i=0;i<5;i++){
        b(-15.5,3.4+6.6*i,s*4,.45,9.49,.45,steel,0,i%2?.814:-.814)
        b(-15.5,6.6*i,s*4,7.4,.51,.51,iron)
      }
    }
    b(-10,34,0,22,1.44,10,iron)
    b(-15.5,35.9,0,8,2.68,9.6,wood)
    for(const j of [-1,0,1]){
      const u=22,v=j*13
      cylinder(u,11.3,v,8.4,22.64,rust)
      add(dome,u,22.6,v,8.4,9.46,8.4,iron)
      for(let i=0;i<6;i++)cylinder(u,2+3.99*i,v,8.74,.35,steel)
      obstacle(x+u,z+v,8.5,8.5,deck+27.3)
      perch(x+u,z+v,deck+27.3)
    }
    for(const s of sides){
      cylinder(13,14,21*s,1.73,22.1,iron)
      add(k.disk,13,25,11*s,1.76,21.4,1.76,iron,0,0,half)
      add(k.disk,6.8,25,0,1.83,13.3,1.83,iron,0,half)
    }
    obstacle(x,z,16,16,deck+37.38)
    obstacle(x-15.5,z,8,10,deck+37.24)
    perch(x-15.5,z,deck+37.24)
  }
  // Twin open converter bays. Leave the river face open for the cast.
  const X=1172,Z=3238
  pos(X,Z)
  add(G,0,16,0,22,3.8,46,slate)
  for(const s of sides){
    for(let j=-2;j<=2;j++){
      b(s*9.93,8,10.94*j,.53,16,.53,iron)
      b(s*8.12,14.12,10.94*j,.36,5.56,.36,steel,0,-s*.76)
      obstacle(X+s*9.93,Z+j*10.94,.61,.61,deck+16)
    }
    b(s*9.95,15.78,0,.74,.72,45,iron)
    for(const t of sides){
      b(0,3.42,s*10+t*3.48,2.19,6.85,1.52,steel)
      b(0,6.81,s*10+t*3.48,2.75,.65,1.72,iron)
    }
    for(let j=0;j<6;j++){
      cylinder(6.6,1.15,s*10+(j-2.5)*1.62,1.27,2.29,iron)
      cylinder(6.6,2.31,s*10+(j-2.5)*1.62,1.02,.08,0xb85d2a)
    }
    obstacle(X,Z+10*s,8.73,8.62,deck+12)
    obstacle(X+6.6,Z+10*s,1.31,9.6,deck+2.42)
  }
  b(-10,8,0,.55,16,45,brick)
  obstacle(X,Z,22,46,deck+19.81,0,deck+15.79)
  obstacle(X-10,Z,.6,45,deck+16)
  perch(X,Z,deck+19.81)
  for(let j=0;j<10;j++)person(X+12+sin(8*j)*3,Z-20+j*4,-half,j,deck)
  finish('Barakaldo • Altos Hornos de Bilbao')
  const shell=new T.CylinderGeometry(.42,.5,1,16),lip=new T.CylinderGeometry(.28,.5,1,16)
  const draw=viewParts(scene,'Barakaldo • Colada de acero',(time,{place,add,disk,b})=>{
    for(const s of sides){
      const t=(time+(s>0?12:0))%24
      const angle=Math.max(0,Math.min(1,(t-1)/3,(11-t)/3))*1.78
      const drop=4.62*sin(angle),height=6.9+4.62*cos(angle)
      place(X,deck,Z+s*10)
      add(disk,0,6.9,0,.8,8.59,.8,iron,0,0,half)
      function axis(g,y,w,h,c){add(g,y*sin(angle),6.9+y*cos(angle),0,w,h,w,c,0,-angle)}
      axis(shell,-.36,5.54,5.8,steel)
      axis(lip,3.53,4.66,2.19,rust)
      axis(disk,4.64,2.73,.41,iron)
      axis(disk,4.86,2.36,.055,0xff983b)
      for(const y of [-2.4,-1.34,.88,2.32])axis(disk,y,5.72-.19*(y+2.4),.28,iron)
      const pouring=angle>1.59
      for(let j=0;j<19;j++){
        const f=(j/19+time*1.42)%1
        b(drop+1.96*f,pouring?height-(height-2.29)*f*f:-6,-.81*f,.21,.53,.19,
          j%2?0xffbe38:0xfd6f21,0,.23)
      }
    }
  })
  const focus=new T.Vector3(X,deck,Z)
  return (time,camera)=>draw(time,camera.position.distanceToSquared(focus)<550**2)
}

function quay(k){
  const {road,pos,b,stone,cylinder,perch,person,obstacle,finish,add,S}=k
  const p=(x,z)=>[x,deck,z,x/24,z/24]
  let prev
  for(let z=2730;z<=3780;z+=6){
    const x=barakaldoBank(z)
    const land=z<3380?840:Math.max(938,x-195)
    const row=[p(land,z),p(x,z)]
    if(prev){
      road.quad(prev[0],row[0],row[1],prev[1])
      const X=prev[1][0],a=atan2(x-X,6),len=hypot(6,x-X)
      pos((x+X)/2-7,z-3,a)
      stone(0,-3.84,0,13.95*cos(a),7.64,len+.2,0x927c66)
      b(0,-.17,0,14.18*cos(a),.31,len+.15,0xd4bb98)
      if(z%18===0){
        pos(x-1,z)
        cylinder(0,.34,0,.49,.69,iron)
        cylinder(0,.72,0,.67,.13,iron)
        b(1.34,-2.16,0,.43,4.59,.48,wood)
        perch(x-1,z,deck+.79)
      }
    }
    prev=row
  }
  for(let j=0;j<20;j++){
    const z=2818+j*24,x=barakaldoBank(z)-13
    pos(x,z)
    for(let i=0;i<5;i++){
      const n=(j+i)%2
      b(-1+n*2.7,.35+.42*i,0,2.63,.66,9.63,n?steel:iron)
      b(-1+n*2.7,.35+.42*i,0,2.75,.72,.24,ochre)
    }
    if(j%2===0)person(x+3,z+2,j*2.1,j,deck)
    obstacle(x,z,5.62,9.63,deck+2.42)
  }
  // Franco-Belga after the 1889–93 alterations, before the 1914 belt project.
  // The Diputación inventory linked above describes a tipping rail table
  // under a headframe. Rigging and grade inferred. Three stages, riverward +X.
  for(const [z,tilt] of [[3477,0],[3532,.83],[3587,.34]]){
    const x=barakaldoBank(z)
    pos(x,z)
    for(let j=0;j<15;j++){
      const u=22.5-5*j
      for(const s of sides){
        b(u,-.19,s*2.41,.47,12.86,.48,wood)
        if(j<14){
          b(u-2.5,-.35,s*2.44,7.19,.25,.19,ochre,0,-.785)
          b(u-2.5,-.35,s*2.46,7.19,.25,.19,wood,0,.785)
        }
        b(u,2.21,s*2.41,.51,.24,.52,iron)
        b(u,5.13,s*2.41,.47,2,.48,ochre)
        obstacle(x+u,z+s*2.41,.47,.48,deck+6.24)
      }
      b(u,5.61,0,.73,.68,5.88,wood)
    }
    b(-15,6.11,0,70,.38,5.88,wood)
    for(const s of sides){
      b(22.5,6.11,s*2.15,5,.38,1.58,wood)
      b(-15,6.31,s*.57,70,.25,.31,wood,0,-.003)
      b(-15,6.51,s*.57,70,.19,.16,iron,0,-.003)
      b(-12.5,7.21,s*2.53,75,.15,.13,wood)
      for(let j=0;j<24;j++)b(22-3*j,6.74,s*2.53,.145,1.31,.17,ochre)
    }
    b(28.45,4.45,0,7.81,.32,2.42,iron,0,-.42)
    for(const s of sides){
      b(28.63,4.86,s*1.14,7.81,.66,.14,wood,0,-.42)
      b(25.5,4.85,s*1.16,6.4,.22,.21,steel,0,-.22)
    }
    // Pivot about the outboard end of the table. The hoist ropes run
    // from the two inboard corners to the sheaves on the cross shaft.
    const c=cos(tilt),t=sin(tilt),tail=25-5*c,lift=6.3+5*t
    b(25-2.5*c,6.3+2.5*t,0,5,.19,2.52,steel,0,-tilt)
    add(k.disk,25,6.3,0,.42,3.46,.42,iron,0,0,half)
    add(k.disk,21,12.21,0,.28,4.28,.28,iron,0,0,half)
    for(const s of sides){
      b(25-2.5*c+.105*t,6.3+2.5*t+.105*c,s*.57,5,.19,.16,iron,0,-tilt)
      b(21,9.28,s*1.83,.4,6.35,.4,wood)
      b(22.66,9.07,s*1.83,.31,6.58,.31,wood,0,.53)
      b(21,12.12,s*1.83,.56,.58,.54,iron)
      add(k.disk,21,12.21,s*1.21,.85,.23,.85,steel,0,0,half)
      b((tail+21)/2,(lift+12.21)/2,s*1.21,.073,hypot(tail-21,12.21-lift),.073,iron,0,atan2(tail-21,12.21-lift))
      obstacle(x+21,z+s*1.83,.5,.5,deck+12.5,0,deck+6.3)
    }
    b(21,12.65,0,.57,.4,4.42,ochre)
    obstacle(x+21,z,.75,4.42,deck+12.85,0,deck+11.77)
    perch(x+21,z,deck+12.85)
    for(let j=0;j<=5;j++){
      const a=j ? .003 : tilt,C=cos(a),T=sin(a)
      const u=j?15-(j-1)*4.63:25-2.5*C,y=j?6.3+.003*(20-u):6.3+2.5*T
      function part(dx,h,v,w,H,d,color){
        b(u+dx*C+h*T,y-dx*T+h*C,v,w,H,d,color,0,-a)
      }
      part(0,.92,0,3.55,.29,1.83,iron)
      for(const s of sides){
        if(!j)part(1.33,.35,s*.57,.21,.33,.31,iron)
        part(0,1.54,s*.83,3.2,1.01,.12,wood)
        for(const d of sides){
          const dx=d*.91
          add(k.disk,u+dx*C+.565*T,y-dx*T+.565*C,s*.57,.73,.22,.73,iron,0,0,half)
          part(1.23*d,1.54,s*.9,.16,1.12,.09,steel)
        }
        if(j||!tilt||s<0)part(1.54*s,1.54,0,.12,1.01,1.65,wood)
      }
      if(j||!tilt){
        part(0,1.54,0,3,.94,1.58,0x814128)
        add(S,u+2*T,y+2*C,0,3.19,.91,1.71,0x873f27,0,-a)
      }else b(u+1.6*C+2*T,y-1.6*T+2*C-.5,0,.12,1,1.65,wood)
    }
    obstacle(x-12.5,z,75,5.88,deck+7.29,0,deck+5.22)
    obstacle(x+28.45,z,7.81,2.42,deck+6.8,0,deck+2.66)
    obstacle(x+5.74,z,22.17,1.9,deck+8.98,0,deck+6.3)
    obstacle(x+22.9,z,5.8,2.56,deck+6.3+4.2*t+2.47*c,0,deck+6.2)
    perch(x+20,z+2.53,deck+7.28)
    perch(x+20,z-2.53,deck+7.28)
    person(x+18.47,z+1.6,half+.39,z%7,deck+6.3)
  }
  finish('Barakaldo • Muelles y cargaderos de la Franco-Belga')
}

function railway(k){
  const {scene,pos,slab,b,add,stone,G,H,offset,cylinder,opening,obstacle,perch,person,finish,wall}=k
  const bridge=walkway(scene,'Barakaldo • Tablero del Galindo',k.gravel)
  const center=desiertoTrack(2660),a=atan2(desiertoTrack(2695)-desiertoTrack(2625),70)
  const dz=70/cos(a)
  pos(center,2660,a)
  b(0,-.67,0,7,1.28,dz,steel)
  slab(center,2660,7,dz,deck,a,bridge)
  bridge.finish().userData.underside=deck-1.29
  obstacle(center,2660,7,dz,deck,a,deck-1.3)
  for(const s of sides){
    for(const h of [.44,5.91])b(s*2.26,h,0,.44,.49,dz,iron)
    for(let j=0;j<=16;j++){
      const v=dz*(j/16-.5)
      b(s*2.26,3.17,v,.31,5.52,.36,steel)
      if(j===16)continue
      for(const t of sides)b(s*2.26,3.17,v+dz/32,.18,.22,hypot(dz/16,5.44),iron,0,0,t*atan2(5.44,dz/16))
      b(0,5.91,v,4.75,.29,.26,steel)
      b(s*3.35,.61,v,.087,1.21,.084,iron)
    }
    b(s*3.35,1.26,0,.093,.092,dz,iron)
    stone(0,-3.69,s*dz*.5,9.14,7.36,5.72)
    const X=center+s*2.26*cos(a),Z=2660-s*2.26*sin(a)
    obstacle(X,Z,.38,dz,deck+6.14,a,deck-1.32)
    perch(X,Z,deck+6.15)
    obstacle(center+sin(a)*s*dz*.5,2660+cos(a)*s*dz*.5,9.14,5.72,deck,a)
  }
  obstacle(center,2660,4.63,dz,deck+6.14,a,deck+5.7)
  const track=[]
  for(let z=2490;z<=5150;z+=10){
    const x=desiertoTrack(z)
    if(track.length){
      const [u,v]=track.at(-1),yaw=atan2(x-u,z-v),length=hypot(x-u,z-v)
      pos((u+x)/2,(v+z)/2,yaw)
      if(v<2620||v>=2700)stone(0,-1.47,0,4.7,3.26,length+.13,0x887765)
      else b(0,.11,0,4.17,.23,length+.11,steel)
      for(const s of sides)b(s*.824,.358,0,.118,.181,length+.075,iron)
      for(let j=0;j<10;j++)b(0,.221,(j-4.5)*length/10,2.6,.137,.25,wood)
    }
    track.push([x,z])
  }
  // Desierto before its 1923 upper-storey addition. One stone building
  // 24 by 7.70 m and a canopy carried by wrought-iron lattice brackets.
  slab(782,3620,26,118,deck+.46)
  pos(782,3620)
  stone(0,-.49,0,26,1.87,118,0xaa957b)
  pos(776.3,3620,-half,deck+.46)
  add(wall,0,2.65,0,24,5.31,7.7,0xd9b78c)
  add(H,0,5.31,0,8.63,2.48,24.82,0x884434,half)
  for(const s of sides){
    offset(0,0,s*3.86,s===1?0:PI)
    for(let j=-3;j<=3;j++){
      const u=3.22*j
      opening(u,j%3===0?.08:.89,.07,1.55,j%3===0?3.29:2.48,0x364952)
      if(j%3===0)b(u,1.16,.19,1.44,2.33,.16,green)
    }
    b(0,4.83,.11,24.55,.41,.42,cream)
    b(s*8,6.11,-3.84,.77,4.31,.81,rust)
    b(s*8,8.29,-3.84,1.07,.23,1.12,cream)
  }
  offset(0,0,0)
  b(0,4.34,6.16,25,.22,4.97,steel,0,0,.078)
  for(let i=-3;i<=3;i++){
    const u=i*3.75
    b(u,4.15,6.12,.14,.22,4.58,iron,0,0,.078)
    b(u,3.32,5.79,.15,.15,4.34,iron,0,0,-.39)
    for(let j=0;j<6;j++)b(u,3.51+.105*j,4.19+.57*j,.096,1.47-j*.22,.087,iron,0,0,j%2?.34:-.34)
  }
  for(let j=0;j<49;j++)b(j*.51-12.24,4.48,6.17,.074,.09,4.97,iron,0,0,.078)
  obstacle(776.3,3620,7.7,24,deck+8.25)
  obstacle(770.14,3620,4.97,25,deck+5.24,0,deck+3.46)
  perch(776.3,3620,deck+8.25)
  for(let j=0;j<11;j++){
    const x=770.61+.56*sin(j*4),z=3597+4.49*j
    person(x,z,-half+.3*sin(j),j,deck+.46,j%3===0)
    pos(x, z+.51,0,deck+.46)
    b(0,.31,0,.38,.61,.79,j%2?wood:ochre)
    b(0,.648,0,.068,.071,.32,iron)
  }
  finish('Barakaldo • Puente, vía y estación de Desierto')
}
export function buildBarakaldo(kit){
  const k=district(kit)
  quay(k)
  const show=works(k)
  railway(k)
  barakaldoTown(k)
  k.road.finish()
  return show
}
