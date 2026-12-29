import * as T from './three.js'
import {bankLine,pavement as Y} from './bilbao-quays.js'
import {walkway} from './walkway.js'
import {viewParts,shuttle,movingObstacle} from './motion.js'
import {walker} from './people.js'
import {villager} from './market.js'

const {PI,atan2,cos,sin,hypot,min,max}=Math
const oak=0x775036,iron=0x3c3933,stone=0xb6a080,linen=0xead8b9
const edge=bankLine(-1),front=bankLine(-1,15)
function frame(line,i){
  const [x,z]=line[i],[u,v]=line[i+1]
  return [x,z,-atan2(v-z,u-x),hypot(u-x,v-z)]
}
function xy([x,z,a],u,v){
  return [x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]
}
function stop(id,name,[x,z],r,text,[X,Z],h,aim,label,link){
  return [name,x,z,r,text,[X,h,Z,atan2(x-X,Z-z),atan2(aim-h,hypot(x-X,Z-z))],label,link,id]
}
// tools/relief.py: Calle Marzana (43.255468,-2.925650) -> 1856,10381,
// Bilbao la Vieja (43.254546,-2.924178) -> 1896,10533. Fit these streets
// to the game's quays and bridge landings instead of building in the water.
// San Luis (43.253636,-2.926131) -> 1708,10526, inside the modelled cut.
// https://commons.wikimedia.org/wiki/File:Calle_Mina_San_Luis,_Bilbao.jpg
// Keep the Urazurrutia deposits upstream of San Antón, opposite Achuri,
// following the river's simplified final bend. No 1907 Marzana gallery
// or surviving 1940s kiln: https://ondareabizkaia.eus/es/jornadas/la-galeria-de-la-mina-san-luis-en-apuros-2026-10-01-1900/
// https://www.euskadi.eus/contenidos/informacion/kultura_ondare_argitalpenak/eu_def/adjuntos/Euskadiko%20Industria%20Ondarea%2C%201.liburukia.pdf#page=475
const wharf=frame(edge,16),marzana=frame(front,14)
const mine=[1658,10545,-.42]
export const viejaPoints=[
  stop('bilbao-vieja','Bilbao la Vieja · Marzana',xy(marzana,43,5),32,
    'Entre la pasarela de San Francisco y el puente de San Antón, las casas tienen dos alturas de entrada. Las lonjas se abren al muelle de Marzana. Sube por la cuesta para encontrar los portales en la calle de arriba.',
    xy(marzana,6,-44),18,13,'Las casas sobre el muelle · Manuel Basas (PDF)','https://www.bilbao.eus/bld/bitstream/handle/123456789/28420/23.pdf?sequence=1'),
  stop('mina-san-luis','Mina San Luis · Miribilla',mine,43,
    'Sigue la vagoneta hacia el frente de arranque. San Luis era la mayor de las minas de Miribilla. Al avanzar la explotación hubo que derribar casas levantadas sobre las vetas de hierro. Las terrazas y la vía se han recreado de forma aproximada.',
    xy(mine,94,34),47,10,'Las minas de Miribilla · Ayuntamiento de Bilbao','https://www.bilbao.eus/cs/Satellite/bilbaoLaVieja/LAS-MINAS-DE-MIRIBILLA/es/100257090/Contenido'),
  stop('urazurrutia','Mineral en Urazurrutia',xy(wharf,98,7),23,
    'Aguas arriba del puente de San Antón se amontonaba el hierro de Miribilla antes de cargar las gabarras. Telesforo de Errazquin fotografió el depósito de San Luis hacia 1890. La disposición de los montones es aproximada.',
    xy(wharf,129,-26),16,7,'El cargadero hacia 1890 · Museo Vasco','https://www.ondarea.eus/s/jep2021/item/4885')
]

export function buildVieja(kit){
  const {scene,obstacle,b,place,offset,add,rock,cutStone,wall,G,H,glass,inlay,finish}=kit
  const perches=scene.userData.perches??=[]
  const paving=walkway(scene,'Bilbao • Calle de Marzana y caminos de Miribilla',
    new T.MeshLambertMaterial({map:cutStone.map,color:0xbba384,side:T.DoubleSide}))
  let site
  function set(s){site=s;place(s[0],Y,s[1],s[2])}
  function solid(u,v,w,d,h){obstacle(...xy(site,u,v),w,d,Y+h,site[2])}
  function perch(u,v,h){const [x,z]=xy(site,u,v);perches.push({x,y:Y+h,z})}
  function slab(u,v,w,d,h=.012,end=h){
    function p(i,j){
      const [x,z]=xy(site,u+i*w/2,v+j*d/2)
      return [x,Y+(i<0?h:end),z,x/7,z/7]
    }
    paving.quad(p(-1,-1),p(-1,1),p(1,1),p(1,-1))
  }
  const plaster=[0xe2c699,0xb77457,0xd3caae,0xe3aa73,0xc0ad8e,0xacc4bc,0xd9b7a4]
  const roofs=[0x944c39,0x9e5746,0xa76543,0x80483b]
  let index=0
  function row(start,end,n,v,level=0,river=false){
    const step=(end-start)/n,w=step-.09
    for(let i=0;i<n;i++){
      const u=start+(i+.5)*step,k=index++,floors=2+(k*7%3),h=level+3.45+floors*3.14
      if(level)add(rock(w,level,16),u,level/2-.08,v,w,level+.16,16,0x93806a)
      add(wall,u,(h+level)/2-.07,v,w,h-level+.14,16,plaster[(k*3)%7])
      b(u,h,v,w+.05,.27,16.75,oak)
      add(G,u,h+.13,v,16.8,2.77,w+.08,roofs[k%4],PI/2)
      b(u+w*.29,h+2.49,v-2.7,.74,2.47,.74,stone)
      b(u+w*.29,h+3.76,v-2.7,.96,.16,.96,roofs[k%4])
      solid(u,v,w,16,h+2.9)
      perch(u,v,h+2.9)
      for(const s of [-1,1]){
        offset(u,level,v+s*8,s<0?PI:0)
        if(level&&s<0&&river){
          for(const j of [-1,1]){
            const x=j*w*.23
            b(x,-1.98,.07,w*.35,3.04,.18,0x563e31)
            for(const l of [-1,1])b(x,-1.98+l,.19,w*.35,.105,.08,iron)
            b(x,-1.98,.2,.08,3.04,.05,iron)
          }
        }
        b(0,3.24,.11,w,.2,.27,linen)
        for(let j=-1;j<=1;j++){
          const x=j*w*.304
          if(!j)b(0,1.34,.04,1.85,2.72,.13,oak)
          else inlay(x,1.69,.06,1.85,1.92,glass)
          for(let l=0;l<floors;l++)inlay(x,5+3.14*l,.059,1.28,1.98,glass)
        }
        if(!river||s>0)continue
        const height=3.92+(k%floors)*3.14
        b(0,height,.53,w-.92,.17,1.15,stone)
        b(0,height+1.06,1.05,w-.92,.072,.076,iron)
        for(let j=-7;j<=7;j++)b(j*(w-.94)/14,height+.53,1.05,.05,1.08,.055,iron)
        if(k%2){
          for(const sign of [-1,1])b(sign*w*.36,height+1.81,.81,.053,.054,1.62,oak)
          b(0,height+1.81,1.57,w*.72,.034,.037,oak)
          for(let j=-2;j<=2;j++){
            const l=.76+.21*((j+2)%3)
            b(j*w*.135,height+1.8-l/2,1.57,w*.107,l,.048,j===1?0x9faeb5:j===-1?0xc99c89:0xfff0d7)
          }
        }
      }
      offset(0,0,0)
    }
  }
  // The climb behind the riverfront preserves the lower warehouses and
  // the through road at quay level. Miter both edges at the same bends.
  const sides=[bankLine(-1,30.9),bankLine(-1,40.1)]
  function lane(i,a,b,h=0,end=h){
    function p(j,t,y){
      const [x,z]=sides[j][i],[u,v]=sides[j][i+1]
      return [x+(u-x)*t,Y+y+.018,z+(v-z)*t]
    }
    const l=p(0,a,h),r=p(1,a,h),q=p(1,b,end),s=p(0,b,end)
    paving.quad(l,r,q,s)
    if(!h&&!end)return
    for(const [a,b] of [[l,s],[q,r]])paving.quad(a,b,[b[0],Y-.1,b[2]],[a[0],Y-.1,a[2]])
  }
  set(frame(front,12))
  lane(12,0,1)
  row(6,72,5,8,0,true);row(82,site[3]-5,4,8,0,true)
  row(7,70,5,33);row(81,site[3]-5,4,33)
  slab(76,21,10,49)
  set(frame(front,13))
  lane(13,0,.37);lane(13,.37,.57,0,3.6);lane(13,.57,1,3.6)
  row(5,34,2,8,0,true);row(5,34,2,33)
  row(78,site[3]-3,4,8,3.6,true);row(81,site[3]-5,4,33,3.6)
  slab(43,38,10,81,.026)
  set(marzana)
  lane(14,0,1,3.6)
  row(2,site[3]-3,9,8,3.6,true);row(3,site[3]-4,9,33,3.6)
  set(frame(front,15))
  lane(15,0,.35,3.6,0);lane(15,.35,1)
  row(75,site[3]-5,4,8,0,true);row(76,site[3]-6,4,33)
  slab(60,25,15,54,.027)
  set([1760,10351,.15])
  slab(-83,0,176,10,.031)
  for(const z of [-13,13]){
    row(-162,-104,4,z);row(-94,-31,5,z)
  }
  slab(-99,0,10,61)
  finish('Bilbao • Lonjas, balcones y tendederos de Marzana')

  // The city terrain is flattened to quay grade. Build a continuous
  // walkable rim around the working floor, open toward the cart road.
  const vertices=[],colors=[],tint=new T.Color(),count=48
  const bands=[[.35,0,0x985e41],[.43,7,0x7d4636],[.51,7.3,0xab7450],
    [.59,16,0x82422d],[.67,16.5,0xab6846],[.76,26,0x774035],
    [.82,26.8,0xa99159],[1,0,0x89854e]]
  function point(i,r,h){
    const t=i*2*PI/count,opening=min(1,max(0,(1-cos(t)-.043)*5))
    const k=r*(1+.035*sin(5*t)+.024*cos(11*t))
    const [x,z]=xy(mine,113*k*cos(t),121*k*sin(t))
    return [x,Y+(r===1?-.083:.08)+h*opening*(1+.12*sin(3*t)+.048*cos(13*t)),z]
  }
  for(let i=0;i<count;i++){
    let a=point(i,0,0),b=a
    for(const [r,h,c] of bands){
      const d=point(i,r,h),e=point(i+1,r,h)
      tint.setHex(c).multiplyScalar(.94+.09*sin(i*482+r))
      for(const v of a===b?[a,e,d]:[a,b,e,a,e,d]){
        vertices.push(...v);colors.push(tint.r,tint.g,tint.b)
      }
      a=d;b=e
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const pit=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,flatShading:true}))
  pit.name='Bilbao • Corta de San Luis'
  pit.userData.walkway=pit.receiveShadow=true
  scene.add(pit)
  const ore=new T.IcosahedronGeometry(.5)
  function heap(u,v,w,d,h){
    add(ore,u,.05,v,w,2.18*h,d,0x783c2d)
    for(let j=0;j<12;j++){
      const t=2*PI*j/12
      add(ore,u+.28*w*cos(t),.27*h,v+.27*d*sin(t),w*.37,h*(.8+.32*sin(4*t)),d*.35,j%2?0x994832:0x603631,t)
    }
    solid(u,v,w*.87,d*.87,h+.06)
  }
  set(mine)
  heap(-20,11,15,10,3.6);heap(-19,-11,11,9,3.1)
  // Narrow industrial track on the working floor, ending at the tip.
  slab(40,0,142,3,.091)
  for(let i=-30;i<=110;i++)b(i,.152,0,.19,.12,1.44,oak)
  for(const s of [-1,1]){
    b(40,.257,s*.43,140,.093,.076,iron)
    b(110,.49,s*.43,.24,.89,.24,oak)
  }
  b(110,.84,0,.24,.25,1.5,oak)
  heap(95,9,15,8,3.1)
  add(wall,85,1.73,-10,11,3.6,6,0xb08662)
  add(H,85,3.52,-10,11.8,1.7,6.8,0x873f2a)
  b(85,1.36,-6.97,1.85,2.53,.1,oak)
  for(const x of [81.6,88.4])inlay(x,1.91,-6.93,1.47,1.19,glass)
  solid(85,-10,11,6,5.22);perch(85,-10,5.22)
  const road=[xy(mine,105,0),[1875,10641],[1924,10689],xy(wharf,111,16.8)]
  for(let i=0;i<road.length-1;i++){
    set(frame(road,i));slab(site[3]/2,0,site[3]+3,5.3,.04+.006*i)
  }
  // Three ore stocks from San Antón upstream (Sílfide, San Luis,
  // Malaespera), after AHFB Bilbao Planos y Bandos 1113, 1899.
  // https://es.wikipedia.org/wiki/Muelle_Urazurrutia#Depósito_de_mineral
  set(wharf)
  for(const [u,w,h] of [[75,16,2.7],[98,22,4],[123,18,3.2]]){
    heap(u,6.9,w,8,h)
    for(const side of [-1,1]){
      const x=u+side*w/2
      for(let j=0;j<5;j++)b(x,.24+.37*j,6.9,.19,.35,8.4,oak)
      for(let j=-1;j<=1;j++)b(x+side*.18,1,6.9+3.6*j,.24,2.18,.26,0x573625)
      solid(x,6.9,.44,8.4,2.09)
      perch(x+side*.18,6.9,2.09)
    }
  }
  paving.finish()
  finish('Bilbao • Miribilla y depósitos de Urazurrutia')

  const move=movingObstacle(obstacle,3.4,1.17),miner=villager(5,false)
  const draw=viewParts(scene,'Bilbao • Vagoneta de San Luis',(t,parts)=>{
    const {distance,pace,turn}=shuttle(t,128,1.16,4,2)
    const u=-25+distance,[x,z]=xy(mine,u,0)
    parts.place(x,Y+.303,z,mine[2])
    parts.b(0,.52,0,1.95,.16,1.09,iron)
    for(const s of [-1,1]){
      parts.b(0,.95,s*.54,1.93,.78,.087,oak,0,0,-s*.13)
      parts.b(s*.94,.95,0,.1,.79,1.1,oak)
      parts.b(0,1.34,s*.59,2,.09,.11,iron)
      for(const j of [-1,1])parts.add(parts.disk,j*.64,.22,s*.43,.44,.11,.44,iron,0,0,PI/2)
    }
    for(let i=-1;i<=1;i++)parts.add(ore,.5*i,1.24,0,.82,.59,.89,0x6a362d)
    const [X,Z]=xy(mine,u-1.42*cos(turn),-1.1*sin(turn))
    parts.place(X,Y+.21,Z,mine[2]+PI/2+turn)
    walker(parts,miner,0,.33*pace*sin(5*t),.04,.03,.13)
    const [cx,cz]=xy(mine,u-.5*cos(turn),-.5*sin(turn))
    move(cx,cz,Y+1.98,mine[2])
  })
  return (t,camera)=>draw(t,hypot(camera.position.x-mine[0],camera.position.z-mine[1])<620)
}
