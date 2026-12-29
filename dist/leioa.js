import * as T from './three.js'
import {walkway} from './walkway.js'
import {walker,outfit} from './people.js'

const {sin,cos,hypot,atan2,PI}=Math,half=PI/2,sides=[-1,1]
const brick=0xa8583c,tile=0x9b4837,iron=0x353c3b,wood=0x70472e,
  cream=0xf5dfb6,stone=0xc2a685,slate=0x48565c,green=0x28594e
const history='https://leioa.net/historia_doc/cap_5_es.pdf'
function stop(id,name,x,z,r,text,[u,y,v,pitch],url,source='Historia de Leioa · Ayuntamiento de Leioa (PDF)'){
  return [name,x,z,r,text,[u,y,v,atan2(x-u,v-z),pitch],source,url,id]
}
export const leioaPoints=[
  stop('leioa','Leioa · San Juan de Elexalde',2384,937,20,
    'Hasta el siglo XIX los representantes de la anteiglesia se reunían bajo el pórtico de San Juan Bautista. Busca el reloj en la torre de sillería y mira desde allí hacia los caseríos dispersos por la ladera.',
    [2335,53,949,-.18],'https://www.leioa.net/conoce_doc/patrimonio_es.pdf#page=3','El patrimonio de Leioa · Ayuntamiento de Leioa (PDF)'),
  stop('campa-lamiako','El fútbol en la campa de Lamiako',790,900,32,
    'En mayo de 1894 los británicos jugaron de crema y los bilbaínos de blanco. Ganaron los primeros por cinco tantos. Entre las barandas del hipódromo se recrea una práctica informal. La situación del campo es aproximada.',
    [742,31,966,-.32],history),
  stop('apeadero-lamiako','El apartadero de la arena',921,876,16,
    'En 1895 se recuperó una vía industrial frente al apeadero de Lamiako. Fíjate en los vagones bajos que esperaban allí para cargar arena. La vía principal llevaba los trenes de vapor hasta Las Arenas. La posición del andén y la caseta es orientativa.',
    [886,14,889,-.18],history),
  stop('vidriera-lamiako','La Vidriera Vizcaína',602,708,28,
    'En Lamiako se soplaba vidrio para ventanas. Los obreros formaban grandes cilindros, los manchones, que luego abrían y extendían en caliente. La fábrica tenía cinco hornos de extender. Entre el almacén y los talleres se recrea el patio de carga.',
    [537,27,748,-.16],history+'#page=9')
]

// Projected sites of San Juan (43.328212,-2.986179) and the glassworks
// (43.320830,-3.005880, https://en.prtr-es.miteco.gob.es/informes/fichacomplejo.aspx?Id_Complejo=3350).
// The halt and field references at 43.321389,-3.001111 and 43.321221,-3.002398
// are shifted onto the flat part of the DEM, clear of the hillside and track.
export function buildLeioa(kit){
  const {scene,ground,place,offset,b,add,rock,wall,H,G,inlay,glass,opening,
    obstacle,finish,tree,chimneys,cylinder}=kit
  const road=walkway(scene,'Leioa • Caminos, andén y atrio',kit.paint(96,(r)=>{
    r(0,0,96,96,'#bea47c')
  },46))
  const disk=new T.CylinderGeometry(.5,.5,1,16),parts={b,add,disk}
  const stonework=(x,y,z,w,h,d,c=stone)=>add(rock(w,h,d),x,y,z,w,h,d,c)
  function frame(x,z,a){
    return (u,v)=>[x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]
  }
  function floor(at,x,z,w,d,y){
    const p=(u,v)=>{const [a,c]=at(x+u*w/2,z+v*d/2);return [a,y,c]}
    road.quad(p(-1,-1),p(-1,1),p(1,1),p(1,-1))
  }
  function path(points,w){
    const line=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)))
    const n=Math.ceil(line.getLength()/3)
    let prev
    for(let i=0;i<=n;i++){
      const p=line.getPointAt(i/n),v=line.getTangentAt(i/n)
      const row=sides.map(s=>{
        const x=p.x+s*v.z*w/2,z=p.z-s*v.x*w/2
        return [x,ground(x,z)+.09,z]
      })
      if(prev)road.quad(prev[0],row[0],row[1],prev[1])
      prev=row
    }
  }
  function roof(x,z,w,d,y,a){
    obstacle(x,z,w,d,y,a)
    scene.userData.perches.push({x,y,z})
  }
  function person(x,y,z,a,i,coat){
    place(x,y,z,a)
    walker(parts,{...outfit(i),skin:0xc38b69,hat:slate,style:1,coat},
      0,sin(i+1)*.23,0,cos(i)*.1,0)
  }

  // The municipal history records the 1884 belfry repair. Keep the portico
  // open, with the four square stages and the clock above the west entrance.
  const church=frame(2384,937,-2.17),base=37.34
  place(2384,base,937,-2.17)
  stonework(0,-3.52,0,20,7,35)
  floor(church,0,0,20,35,base)
  stonework(0,4.99,-2,12.4,10,23)
  add(G,0,9.97,-2,13.7,3.54,24.3,tile)
  roof(...church(0,-2),12.4,23,base+13.51,-2.17)
  for(const s of sides){
    offset(s*6.2,0,-2,s*half)
    for(const j of [-8,-3,3,8])opening(j,5.08,.04,1.22,3.48,glass,true)
    b(0,4.29,1.75,24,.24,4.36,tile,0,0,.32)
    b(0,3.62,3.39,23.98,.24,.31,wood)
    for(let j=-3;j<=3;j++){
      b(j*3.76,1.84,3.39,.26,3.7,.26,wood)
      stonework(j*3.76,.34,3.39,.55,.68,.55)
    }
    obstacle(...church(7.99*s,-2),3.7,23.8,base+5.06,-2.17,base+3.46)
  }
  offset(0,0,11.4)
  stonework(0,10.36,0,5.2,20.72,5.2)
  opening(0,.1,2.64,2.85,4.37,wood)
  for(const y of [5.43,10.6,15.29,20.75])stonework(0,y,0,5.78,.42,5.78,cream)
  for(let k=0;k<4;k++){
    offset(0,0,11.4,k*half)
    opening(0,15.97,2.63,2.02,4,iron)
    add(disk,0,13,2.65,2.22,.16,2.22,iron,0,0,half)
    add(disk,0,13,2.75,1.91,.08,1.91,cream,0,0,half)
    b(0,13.36,2.81,.086,.81,.072,iron)
    b(-.26,12.87,2.81,.59,.12,.07,iron,0,.49)
    stonework(0,21.64,2.59,5.4,.2,.29)
    for(let i=-5;i<=5;i++)cylinder(i*.5,21.28,2.59,.144,.73,stone)
    cylinder(2.58,21.55,2.58,.35,1.62,cream)
  }
  offset(0,0,11.4)
  add(H,0,20.91,0,4.98,2.05,4.98,slate)
  b(0,23.77,0,.19,2.18,.19,iron)
  b(0,24.11,0,1.29,.17,.17,iron)
  obstacle(...church(0,11.4),5.31,5.31,base+24.86,-2.17)
  path([[2272,1004],[2333,966],[2354,933],[2370,917],[2410,906],[2465,886]],3.8)
  for(const [x,z,a] of [[2312,945,.52],[2340,915,.37],[2408,888,-.32],[2440,934,-.7],[2434,907,.24]]){
    const y=ground(x,z)
    place(x,y,z,a)
    stonework(0,-1.3,0,12.2,4.36,11.2)
    add(wall,0,3.22,0,12,6.51,11,cream)
    add(G,0,6.42,0,13.4,3.11,12.56,tile)
    b(0,1.53,5.53,3.24,3.08,.15,wood)
    for(let j=-2;j<=2;j++){
      if(j)b(j*2.35,1.73,5.55,1.11,1.35,.14,green)
      inlay(j*2.35,4.76,5.53,1.09,1.51,glass)
      b(j*2.35,6.31,5.8,.17,.19,1.41,wood)
    }
    roof(x,z,12,11,y+9.53,a)
    place(x,ground(x+9,z),z)
    tree(9,0,0,8.4)
  }
  finish('Leioa • San Juan Bautista y caseríos de Elexalde')

  // Through metre gauge to the exact Erandio seam. The new sidetrack is
  // separate from the passenger line, as documented for sand traffic in 1895.
  const angle=.49,halt=frame(921,876,angle)
  function track(nodes){
    const line=new T.CatmullRomCurve3(nodes.map(([x,z])=>new T.Vector3(x,0,z)))
    const n=Math.ceil(line.getLength()/3)
    // Keep a level embankment across the low cells where the source
    // elevation grid meets the reconstructed right bank near Axpe.
    const grade=p=>.092+Math.max(ground(p.x,p.z),p.z>2220?4.8:0)
    let p=line.getPointAt(0)
    for(let i=1;i<=n;i++){
      const q=line.getPointAt(i/n),d=p.distanceTo(q),a=atan2(q.x-p.x,q.z-p.z)
      const y=grade(p),h=grade(q),slope=atan2(y-h,d)
      place((p.x+q.x)/2,(y+h)/2,(p.z+q.z)/2,a)
      if(p.z>2290&&p.z<2650){
        const depth=Math.max(y-ground(p.x,p.z),h-ground(q.x,q.z))+1.12
        stonework(0,-depth/2-.03,0,3.98,depth,d+.16,0x897c70)
        const edge=(v,k,u)=>{
          const x=v.x+u*cos(a),z=v.z-u*sin(a)
          return [x,Math.max(k-.016,ground(x,z)+.02),z]
        }
        road.quad(edge(p,y,-1.99),edge(q,h,-1.99),edge(q,h,1.99),edge(p,y,1.99))
      }
      b(0,-.099,0,3.54,.26,d+.1,0x897c70,0,0,slope)
      for(const s of sides)b(s*.5,.162,0,.104,.121,d+.056,iron,0,0,slope)
      for(const j of [-1,0,1])b(0,.069+(h-y)*j/3,d*j/3,1.97,.086,.221,wood)
      p=q
    }
  }
  track([[491,503],[686,565],[817,694],halt(0,-70),halt(0,0),halt(0,70),
    [1037,1084],[1180,1290],[1321,1510],[1380,1695],[1400,1910],
    [1444,2115],[1453,2290],[1463,2420],[1463,2558],[1498,2680]])
  track([halt(0,-60),halt(-5,-33),halt(-5,0),halt(-5,33),halt(0,60)])
  const deck=5.52
  place(921,deck,876,angle)
  stonework(6.39,-1.45,0,9.55,2.86,39)
  floor(halt,6.39,0,9.55,39,deck)
  offset(8,0,0,-half)
  add(wall,0,1.78,0,12.4,3.56,5.1,0xe0bb84)
  add(G,0,3.53,.61,7.44,1.59,13.42,tile,half)
  for(const i of [-1,0,1])opening(i*3.75,.11,2.58,1.48,2.78,i?glass:green)
  for(const s of sides)b(s*5.61,1.85,3.96,.14,3.72,.14,wood)
  roof(...halt(8,0),5.1,12.4,deck+5.12,angle)
  for(let i=0;i<4;i++){
    const [x,z]=halt(3.2,i*2.17-4)
    person(x,deck,z,angle-half,i,i%2?wood:slate)
  }
  const sand=new T.IcosahedronGeometry(.5,1)
  for(const v of [-10,-3,4]){
    const [x,z]=halt(-5,v),y=ground(x,z)+.31
    place(x,y,z,angle)
    b(0,.72,0,2.13,.29,5.67,iron)
    b(0,1.26,0,2.07,.91,5.57,wood)
    add(sand,0,1.63,0,1.97,1.04,5.42,0xd4b784)
    for(const s of sides){
      for(const i of [-1,1])add(disk,s*.53,.34,i*1.77,.68,.15,.68,iron,0,half)
      for(let j=-2;j<=2;j++)b(s*1.054,1.22,j*1.29,.075,1.12,.11,iron)
    }
    obstacle(x,z,2.16,5.67,y+2.16,angle)
  }
  finish('Leioa • Ferrocarril y apartadero de Lamiako')

  // A meadow adapted for an informal game. El Nervión, 4 May 1894,
  // gives the cream and white shirts. No later red stripes or penalty boxes.
  const field=frame(790,900,.51)
  const turf=walkway(scene,'Leioa • Campa de Lamiako',kit.paint(96,r=>r(0,0,96,96,'#819552'),51))
  const point=(u,v)=>{const [x,z]=field(u,v);return [x,ground(x,z)+.087,z]}
  for(let i=-34;i<34;i+=4)for(let j=-54;j<54;j+=4)
    turf.quad(point(i,j),point(i,j+4),point(i+4,j+4),point(i+4,j))
  turf.finish()
  const oval=(t,r)=>point((60+r)*sin(t),(113+r)*cos(t))
  for(let i=0;i<144;i++){
    const t=i*PI/72,q=(i+1)*PI/72
    road.quad(oval(t,-3),oval(t,3),oval(q,3),oval(q,-3))
    if(i>31&&i<36)continue
    const [x,y,z]=oval(t,-3.15),[u,h,v]=oval(q,-3.15),d=hypot(u-x,v-z)
    place((x+u)/2,(y+h)/2,(z+v)/2,atan2(u-x,v-z))
    b(0,1.04,0,.115,.143,d+.095,cream,0,0,atan2(y-h,d))
    b(0,.41+(y-h)/2,-d/2,.14,1.35,.14,wood)
  }
  for(const s of sides){
    const [x,y,z]=point(0,49*s)
    place(x,y,z,.51)
    for(const j of sides)b(j*3.66,1.22,0,.13,2.44,.13,cream)
    b(0,2.49,0,7.45,.12,.13,cream)
    obstacle(x,z,7.45,.14,y+2.55,.51,y+2.39)
    for(const j of sides){
      const [u,h,v]=point(j*30,s*49)
      place(u,h,v,.51)
      cylinder(0,.83,0,.063,1.66,wood)
      b(.27,1.5,0,.51,.31,.053,brick)
    }
  }
  for(const [i,[u,v]] of [[.5,.4],[-1,-1.7],[10,6],[-6,14],[-9,-7],[6,-17]].entries()){
    person(...point(u,v),atan2(-u,-v),i,i%2?0xfffcf2:0xe8c692)
  }
  const [bx,by,bz]=point(0,0)
  place(bx,by,bz)
  add(sand,0,.122,0,.244,.244,.244,wood)
  path([[838,882],[848,884],[867,892],[891,898],[906,894],[930,890]],3)
  finish('Leioa • El fútbol en el hipódromo de Lamiako')

  // Three working areas, raw stock towards the river and a high central
  // melting shop. The municipal account gives 7,400 m², not a floor plan.
  const factory=frame(602,708,.32),yard=3.54
  place(602,yard,708,.32)
  stonework(0,-.84,0,91,1.66,81)
  floor(factory,0,0,91,81,yard)
  for(const [u,v,w,d,h] of [[-32,-4,19,58,6.8],[0,-9,25,48,13],[29,-3,19,57,7.6]]){
    offset(u,0,v)
    add(wall,0,h/2,0,w,h,d,brick)
    stonework(0,.46,0,w+.29,.93,d+.28)
    add(G,0,h,0,w+1.12,3.8,d+1.17,u?tile:slate)
    for(const s of sides){
      offset(u+s*w/2,0,v,s*half)
      for(let j=-4;j<=4;j++){
        b(j*d/9,0.5*h,.09,.46,h,.39,0xc17a54)
        if(j>-4)inlay((j-.5)*d/9,h*.685,.12,2.77,h*.38,glass)
      }
    }
    offset(u,0,v)
    for(const s of sides){
      b(s*w*.34,2.31,d/2+.11,3.95,4.62,.24,green)
      b(s*w*.34,4.72,d/2+.16,4.36,.29,.41,cream)
    }
    if(!u){
      b(0,h+3.89,0,5.3,2.66,d-5,iron)
      add(G,0,h+5.18,0,6.36,1.1,d-4,slate)
      for(const s of sides)for(let j=-5;j<=5;j++)
        b(s*2.67,h+4.33,j*3.77,.079,1.29,3.31,0xbca975)
    }
    roof(...factory(u,v),w,d,yard+h+(u?3.8:6.28),.32)
  }
  const [cx,cz]=factory(15.96,-25)
  place(cx,yard,cz)
  stonework(0,2.75,0,5.66,5.5,5.66,brick)
  add(new T.CylinderGeometry(1.34,2.23,31,16),0,20.98,0,1,1,1,brick)
  for(const y of [35.34,36.37])cylinder(0,y,0,3.08,.38,0xc9865b)
  cylinder(0,36.57,0,2.3,.04,iron)
  obstacle(cx,cz,4.56,4.56,yard+36.59)
  chimneys.push({x:cx,z:cz,y:yard+36.6,scale:1.04})
  for(let i=0;i<5;i++){
    const [x,z]=factory(-14+i*6,24+(i%2)*4)
    place(x,yard,z,.32)
    b(0,.19,0,3.24,.32,1.63,wood)
    for(const s of sides){
      b(0,1.37,s*.39,2.9,2.1,.15,0x83a8a2,0,0,s*.22)
      for(const j of sides)b(j*1.28,1.37,s*.56,.13,2.23,.12,wood,0,0,s*.22)
      b(0,2.37,s*.23,3.07,.15,.15,wood)
    }
    obstacle(x,z,3.24,1.63,yard+2.46,.32)
  }
  path([[607,747],[631,780],[683,818],[700,868],[705,931]],4.7)
  path([[659,703],[724,710],[813,729],[861,791],[902,859]],4.4)
  road.finish()
  finish('Leioa • La Vidriera Vizcaína')
}
