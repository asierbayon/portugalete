import * as T from './three.js'
import {walkway} from './walkway.js'
import {fixedParts} from './motion.js'
import {walker} from './people.js'
import {villager} from './market.js'

const {PI,sin,cos,hypot,atan2,ceil,max}=Math
const sides=[-1,1],stone=0xb9a180,limestone=0xd8c6a9,trim=0xefe0bd,base=0x93806a,
  slate=0x484643,iron=0x333635,tile=0xa55439,glass=0x405964,oak=0x73432a
// WGS84 projected with tools/relief.py. Facade at the west end of OSM
// way 28463782, 43.25876,-2.91374 at centre. Mallona gate and the bends
// below follow Mallona bidarriak and Begoñako Andra Maria kalea (© OSM
// contributors). Historic plans and elevations are interpreted to scale.
const front=[2836,10607],angle=-2.31,gate=[2494,10222]
function stop(name,[x,z],r,text,X,Y,Z,h,source,url,id){
  return [name,x,z,r,text,[X,Y,Z,atan2(x-X,Z-z),atan2(h-Y,hypot(x-X,z-Z))],source,url,id]
}
export const begonaPoints=[
  stop('Santuario de Begoña',front,26,
    'Mira las dos campanas sobre el gran arco. En el verano de 1900 aún estaba en pie la torre de Anastasio de Anduiza, de 1881. El obispado autorizó su derribo después de la coronación de la Virgen, celebrada en septiembre.',
    2755,100,10579,82,'Las dos torres · Museo Vasco de Bilbao',
    'https://museotik.euskadi.eus/autoria-abaitua-allende-salazar-eulalia/titulo-plaza-y-santuario-/objeto-fotografia/museotik-ca-193309/webmus00-contenedor/es/','begona'),
  stop('Cementerio de Mallona',gate,17,
    'Deja un momento las calzadas que suben a Begoña. Tras la portada de Belaunzarán, sigue el camino entre los cipreses hasta las galerías. Sobre el monumento a los defensores de Bilbao, la Fama alza sus coronas. La disposición de las sepulturas es aproximada.',
    2468,19,10253,10,'El camposanto porticado · Bilbao Zerbitzuak (PDF)',
    'https://bilbaozerbitzuak.bilbao.eus/wp-content/uploads/2020/01/enterrar.pdf#page=19','mallona')
]
export function buildBegona(kit){
  const {scene,ground,place,offset,b,add,rock,G,H,S,cylinder,opening,obstacle,cutStone,finish}=kit
  const perches=scene.userData.perches??=[]
  const paving=walkway(scene,'Begoña • Calzadas de Mallona',new T.MeshLambertMaterial({
    map:cutStone.map,color:0xc9b699,side:T.DoubleSide}))
  const bell=new T.CylinderGeometry(.28,.5,1,12),ring=new T.TorusGeometry(.5,.065,5,20)
  const shape=new T.Shape()
  shape.moveTo(-.5,0);shape.absarc(0,0,.5,PI,0,true)
  shape.lineTo(.5,.62);shape.lineTo(-.5,.62);shape.closePath()
  const arch=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false,curveSegments:9})
  arch.translate(0,0,-.5)
  let X,Y,Z,A
  function site([x,z],y,a){X=x;Z=z;A=a;Y=y;place(x,y,z,a)}
  function at(u,v){return [X+u*cos(A)+v*sin(A),Z-u*sin(A)+v*cos(A)]}
  function body(u,v,w,d,h,under=0){obstacle(...at(u,v),w,d,Y+h,A,under?Y+under:0)}
  function perch(u,h,v){const [x,z]=at(u,v);perches.push({x,y:Y+h,z})}
  function ash(u,y,v,w,h,d,c=stone){add(rock(w,h,d),u,y,v,w,h,d,c)}
  function cross(u,y,v,h){
    b(u,y+h/2,v,.075*h,h,.075*h,iron)
    b(u,y+h*.68,v,.6*h,.075*h,.075*h,iron)
  }
  function vault(u,y,v,w,d){
    add(arch,u,y,v,w,w,d,stone)
    for(let i=0;i<15;i++){
      const a=PI*(i+.5)/15,r=.525*w
      b(u+r*cos(a),y+r*sin(a),v+d/2,.055*w,.111*w,.19,i===7?trim:limestone,0,a)
    }
  }
  function slab(u,v,w,d,h,depth){
    const p=(s,t)=>{const [x,z]=at(u+s*w/2,v+t*d/2);return [x,Y+h,z]}
    paving.quad(p(-1,-1),p(-1,1),p(1,1),p(1,-1))
    ash(u,h-depth/2-.022,v,w,depth,d,base)
  }
  // The esplanade appears between trees in the 1891 plate. Keep each trunk
  // on the slope, including beside the high retaining walls of the landing.
  function oakTree(u,v,h){
    const y=ground(...at(u,v))-Y
    cylinder(u,y+.25*h-.28,v,.42,.56*h,oak)
    for(let i=0;i<5;i++){
      const a=i*2.4+u,r=h*(i===0?0:.216)
      b(u+.5*r*sin(a),y+.45*h,v+.5*r*cos(a),.21,h*.36,.21,oak,a,0,.7)
      add(S,u+r*sin(a),y+h*(i===0?.81:.64+.05*sin(i+u)),v+r*cos(a),
        h*.61,h*.57,h*.65,[0x658047,0x405e3c,0x567644,0x456442,0x748a4c][i],a)
    }
  }
  // 1891 Hauser y Menet photograph and Carretero's 1894 engraving:
  // https://santutxuzaharra.com/wp-content/uploads/2021/07/bilbao-la-iglesia-de-begona-1891-.-hauser-y-menet-madrid.jpg
  // Six bays, stepped aisles and three-sided sanctuary, Diputación Foral:
  // https://www.bizkaia.eus/kultura/ondarea_bizkaia/pdf/ondare/17%20c.pdf
  const level=ground(...front)+4.25
  site(front,level,angle)
  const landing=at(0,46)
  slab(0,0,31,13,0,9)
  ash(0,8,-30.5,28,21,51);body(0,-30.5,28,51,18.6)
  ash(0,11,-30.5,13.4,22,51,limestone)
  add(G,0,21.94,-30.5,14.4,3.8,51.8,tile)
  b(0,25.69,-30.5,.34,.31,52,0xc96a44)
  body(0,-30.5,14,51,25.8);perch(0,25.85,-32)
  const apse=new T.CylinderGeometry(.5,.5,1,8),cap=new T.ConeGeometry(.5,1,8)
  add(apse,0,11,-55,14.6,22,14.6,stone,PI/8)
  add(cap,0,23.85,-55,15.4,3.9,15.4,tile,PI/8)
  body(0,-58,13,8,24)
  for(const s of sides){
    b(s*10.35,19.77,-30.5,8.55,.44,52,tile,0,-s*.34)
    b(s*14.14,18.28,-30.5,.58,.49,52,limestone)
    for(let j=0;j<=6;j++){
      const v=-5-8.5*j
      ash(14.55*s,8,v,1.58,20,1.28)
      b(14.58*s,17.93,v,1.86,.42,1.65,limestone)
      b(14.58*s,12.7,v,1.72,.34,1.44,limestone)
      if(j===6)break
      offset(s*14,0,v-4.25,s*PI/2)
      opening(0,9.52,0,2.45,7.15,glass,true)
      offset(0,0,0)
    }
    // Open side arches with a smaller parapet and stone corner balls.
    for(const u of [7.6,14]){
      ash(s*u,5.7,-2.5,1.65,17.4,5)
      body(s*u,-2.5,1.65,5,14.4)
    }
    vault(s*10.8,8.9,-1.05,4.8,2.2)
    ash(s*10.8,13.31,-1.05,6.6,2.9,2.2)
    body(s*10.8,-1.05,5,2.2,15,8.9)
    b(s*10.8,14.78,-1.05,7.7,.45,2.7,limestone)
    for(const u of [8.6,10.8,13,14.3]){
      b(s*u,15.6,-.33,.65,1.42,.65,stone)
      add(S,s*u,16.56,-.33,.85,.85,.85,trim)
    }
    b(10.8*s,15.78,-.33,7.5,.27,.39,limestone)
    b(s*10.8,3,-4.95,3.25,6,.22,oak)
    // Orders framing the central arch, rusticated piers at the foot.
    ash(s*5.93,8.92,-2,2.08,20.2,5.1)
    body(s*5.93,-2,2.08,5.1,21)
    for(const y of [1.1,9.72,10.18,18.28,19.04])
      b(s*5.93,y,.63,2.55,.38,1.18,limestone)
    for(const u of [5.47,6.35])cylinder(s*u,5.5,.8,.67,8.13,limestone)
  }
  vault(0,10.38,-1.97,9.85,5.1)
  ash(0,17.94,-2,10,3.06,5.12)
  body(0,-2,10,5.1,20,10.38)
  opening(0,.1,-4.93,6,8.6,oak)
  b(0,3,-4.81,.17,6,.13,iron)
  for(const s of sides)for(const y of [1.5,3.9,5.6])
    b(s*1.47,y,-4.83,2.64,.15,.16,iron)
  add(ring,0,11,-4.88,2.98,2.98,1.1,trim)
  add(apse,0,11,-4.95,2.94,.13,2.94,glass,0,0,PI/2)
  // Low square belfry with a pair of bells, corner pinnacles and a
  // central cross. Basterra's tall replacement belongs to a later date.
  for(const y of [19.25,19.83,26.85,27.34])
    b(0,y,-3.65,14.84,.46,9.37,limestone)
  for(const s of sides){
    vault(s*2.85,23.86,-.45,3.65,2.36)
    for(const y of [20.44,23.72])b(s*5.75,y,-.4,2.37,.32,2.94,trim)
    ash(s*5.76,23.35,-3.94,2.21,6.75,9.1)
    b(s*2.85,23.85,-.56,3.87,.36,.53,oak)
    add(bell,s*2.85,22.69,-.55,2.13,2.02,2.13,slate)
    cylinder(s*2.85,21.7,-.55,2.33,.21,0x89724a)
    add(S,s*2.85,21.45,-.55,.46,.53,.46,iron)
    for(const v of [-7.58,.22]){
      ash(6.12*s,28.39,v,1.26,1.85,1.26)
      b(6.12*s,29.24,v,1.6,.24,1.6,limestone)
      add(cap,6.12*s,30.18,v,1.32,1.76,1.32,stone)
      add(S,6.12*s,31.22,v,.56,.58,.56,trim)
    }
  }
  ash(0,23.37,-.43,2.06,6.6,2.3)
  ash(0,26.46,-.43,11,.88,2.3)
  body(0,-3.65,14.8,9.4,27.56,19)
  add(H,0,27.52,-3.65,13.5,1.92,8.52,slate)
  cross(0,29.38,-3.65,3.28)
  perch(6.12,31.52,.22)
  // In the relief the old town shelf reaches past Mallona. Retain the
  // masonry and move the steeper stair flights onto the actual slope.
  const foot=ground(...landing)+1.55
  for(let i=0;i<64;i++){
    const v=6.5+(i+.5)*39.5/64,h=(foot-level)*(i+1)/64
    slab(0,v,12,39.5/64,h,7)
    for(const s of sides)b(s*6,h+.15,v,.56,.81,.62,limestone)
  }
  for(const s of sides){
    for(const [u,v,h] of [[11,10,12],[18,4,10],[14,20,11],[21,21,14],[12,32,12],[18,39,9],[11,46,9],[24,-22,13],[25,-35,11],[23,-52,14]])
      oakTree(s*u,v+2*s,h+s)
    for(let j=0;j<5;j++){
      const u=s*5.87,v=6.7+j*9.74,h=(foot-level)*j/4
      ash(u,h+.53,v,.74,1.56,.74)
      add(S,u,h+1.57,v,.76,.76,.76,limestone)
    }
  }
  finish('Begoña • Santuario de la Amatxu')
  fixedParts(scene,'Begoña • Romeros en el pórtico',parts=>{
    for(const [i,u,v] of [[1,-2,5],[2,-1,4],[3,4,3],[4,4.5,4.5],[5,-9,2]]){
      const [x,z]=at(u,v)
      parts.place(x,level,z,angle+PI+.36*sin(i))
      walker(parts,villager(i,i%3!==0),0,.1,0,.15,0)
    }
  })

  // Belaunzarán's 1828 plan, the surviving oblique gate, and the original
  // Fama on its Ereño stone pedestal. See Bilbao Zerbitzuak pp. 18–25.
  const yard=ground(...gate)+1.85
  site(gate,yard,-.66)
  slab(0,-17,6.8,53,0,3)
  for(const s of sides){
    ash(s*3.23,1.66,0,2.4,6.4,1.82,base)
    body(s*3.23,0,2.4,1.82,5.1)
    for(const u of [2.67,3.8]){
      cylinder(s*u,2.5,1.04,.69,4.9,limestone)
      for(const y of [.34,4.78])b(s*u,y,1.04,.94,.46,.91,stone)
    }
    ash(s*3.23,5.54,0,2.43,1.35,1.84,stone)
    add(S,s*3.8,7.18,0,.92,1.44,.92,limestone)
    ash(3.21*s,.21,-21,.49,3.64,41.2,base)
    body(3.21*s,-21,.49,41.2,2.03)
  }
  vault(0,3.65,0,4.12,1.86)
  b(0,6.28,0,9.44,.47,2.38,limestone)
  b(0,6.79,0,5.42,.65,1.98,stone)
  cross(0,7.1,0,2.34)
  body(0,0,4.12,2.08,7.12,3.65)
  // Short returns from the oblique gate to the wall on the Calzadas.
  for(const s of sides){
    const u=s*4.44,x2=s<0?-12:32,v2=s<0?-.3:-22
    const a=atan2(-v2,x2-u),w=hypot(x2-u,v2)
    const [x,z]=at((u+x2)/2,v2/2)
    offset((u+x2)/2,0,v2/2,a)
    ash(0,-.26,0,w,4.8,.85,base)
    b(0,2.16,0,w,.23,1.01,limestone)
    obstacle(x,z,w,.85,yard+2.28,A+a)
    offset(0,0,0)
  }
  for(const [u,v,h] of [[-9,-9,10],[-16,-12,9],[-19,-21,9],[12,-15,11],[19,-22,9],[25,-27,11]])
    oakTree(u,v,h)
  const cypress=(u,v,h)=>{
    cylinder(u,h*.28,v,.28,h*.6,oak)
    add(S,u,h*.59,v,h*.25,h*.94,h*.27,0x354e3b,u)
    add(cap,u,h*.79,v,h*.19,h*.61,h*.19,0x405737)
  }
  for(const s of sides){
    for(let i=0;i<5;i++)cypress(4.44*s,-7-i*7.5,7+i%3)
    ash(s*20,-1.05,-42,34.8,4.6,1.1,base)
  }
  // The colonnade encircles the open burial ground. Keep its central
  // passage traversable between the gate and the temple portico.
  slab(0,-89,76,96,.025,3.2)
  for(const s of sides){
    ash(37.6*s,2,-89,.87,4.2,96)
    body(37.6*s,-89,.87,96,4.2)
    b(35.55*s,4.42,-89,5.86,.42,96,tile,0,s*.18)
    body(35.55*s,-89,5.86,96,5.18,3.72)
    for(let i=0;i<=22;i++){
      const v=-45-i*4
      cylinder(33.18*s,1.97,v,.48,4.03,limestone)
      b(33.18*s,3.8,v,.8,.29,.8,trim)
    }
    for(const v of [-43.23,-134.39]){
      b(s*18.57,4.37,v,37.18,.38,5.4,tile,0,0,v<-80?.18:-.18)
      body(s*18.57,v,37.18,5.4,5.09,3.66)
      for(let i=1;i<=8;i++)cylinder(4*s*i,1.93,v+(v<-80?2:-2),.49,4,limestone)
    }
    for(const v of [-55,-77,-101,-123])cypress(5.36*s,v,8.35)
    for(let i=0;i<5;i++)for(let j=0;j<13;j++){
      const u=(10+4.5*i)*s,v=-53-j*6
      b(u,.2,v,1.66,.35,3.25,(i+j)%3?stone:limestone)
      if((j+2*i)%3===0)cross(u,.36,v-1.11,1.47)
      else b(u,.68,v-1.17,1.36,.74,.35,base)
    }
  }
  ash(0,2,-136.6,76,4.2,.88);body(0,-136.6,76,.88,4.1)
  ash(0,3.27,-130,14,6.6,12,limestone)
  body(0,-130,14,12,8)
  for(let i=-2.5;i<3;i++)cylinder(i*2.35,3,-121,.76,6,stone)
  b(0,6.24,-122,14.7,.58,5.6,limestone)
  add(G,0,6.5,-128,15.2,2.81,17.1,tile)
  b(0,2.36,-123.9,3.5,4.72,.35,oak)
  cross(0,9.25,-120.1,1.94);perch(0,9.33,-127)
  for(const [w,y,h] of [[6,.37,.75],[4.92,1.18,.9],[3.27,3.77,4.45],[4.19,6.15,.42],[3.32,6.6,.64]])
    ash(0,y,-89,w,h,w,0xa56852)
  body(0,-89,6,6,9.9)
  add(bell,0,7.92,-89,1.52,2.09,1.52,trim)
  add(S,0,9.16,-89,.56,.63,.54,trim)
  for(const s of sides){
    b(s*.75,8.91,-89,.26,1.25,.25,trim,0,-s*.98)
    add(ring,s*1.41,9.4,-89,.84,.84,.91,trim)
    add(S,s*.74,8.47,-89.51,.79,1.83,.69,limestone,0,-s*.54)
  }
  finish('Bilbao • Cementerio de Mallona')

  // Route the foot of the stairs around the model's existing block at
  // 2324–2383. The same treads feed the render and walking triangles.
  const route=[[2319,10280],[2386,10280],[2408,10258],[2468,10235],
    [2487,10231],[2505,10231],[2564,10225],[2608,10225],[2613,10264],
    [2627,10305],[2670,10372],[2718,10448],[2762,10514],[2796,10565],landing]
  for(let i=1;i<route.length;i++){
    const [x,z]=route[i-1],[u,v]=route[i]
    const len=hypot(u-x,v-z),a=atan2(u-x,v-z)
    const yAt=t=>{
      const X=x+(u-x)*t,Z=z+(v-z)*t
      const surface=ground(X,Z)+.1
      if(i<=3)return surface+(yard-surface)*(X-2319)/149
      if(i<=7)return max(surface,yard)
      if(i===route.length-1)return max(surface,ground(x,z)+1.25+(foot-ground(x,z)-1.25)*t)
      return max(yard,surface+1.15*Math.min(1,(Z-10225)/70))
    }
    const n=max(1,ceil(len/(i===7?1.4:6)),ceil(Math.abs(yAt(1)-yAt(0))/.19))
    site([x,z],0,a)
    for(let k=0;k<n;k++){
      const t=(k+.5)/n,y=yAt(t),d=len/n
      slab(0,t*len,6.7,d,y,3)
      if(i>1&&i!==4&&i!==5)for(const s of sides)
        b(s*3.28,y+.06,t*len,.32,.4,d+.012,limestone)
    }
    if(i>1){
      const h=yAt(0)+.015
      for(let k=0;k<8;k++){
        const point=j=>[x+3.36*sin(j*PI/4),h,z+3.36*cos(j*PI/4)]
        paving.quad([x,h,z],point(k),point(k+.5),point(k+1))
      }
      cylinder(0,h-1.53,0,6.7,3,base)
    }
  }
  paving.finish()
  finish('Begoña • Camino del santuario')
}
