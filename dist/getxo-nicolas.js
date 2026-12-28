// The church and the old town hall face opposite edges of the upper
// square. The three naves, five bays, two-tier bell gable and ashlar porch
// follow J. M. Beascoechea, Propiedad, burguesía y territorio, p. 334.
import * as T from './three.js'
import {walkway} from './walkway.js'
import {fixedParts,movingParts} from './motion.js'
import {walker} from './people.js'
import {villager} from './market.js'
import {minutes} from './weather.js'
const {PI,sin,cos}=Math
const beige=0xe0c698,ochre=0xc59865,stone=0xc8ae83,shadow=0x6a5241,iron=0x323838
const ivory=0xffefcf,wood=0x754533,red=0x9c4832
const parish='https://gobela-galea.org/unidad-pastoral/parroquias/parroquia-san-nicolas/'
export const getxoUplands=[
  ['Fuente del Farol',1823,-2380,5,'Busca el farol junto al pilón de piedra. En el puerto se recordaba este rincón como el último punto iluminado de la subida. En 1895 se instaló el alumbrado eléctrico. El aspecto de la fuente y el trazado de la cuesta son aproximados.',[1812.7,26.67,-2377.6,1.342,-.22],
    'Ayuntamiento de Getxo · La fuente y el camino de San Nicolás','https://www.getxo.eus/es/turismo/deapie/Miren-Larrea','farol'],
  ['San Nicolás de Bari · Algorta',2021,-2464,21,'Las donaciones de los vecinos permitieron levantar la nueva parroquia, bendecida en 1863. Sobre el reloj se abren dos pisos de campanas. Rodea el ábside para llegar a la plaza del ayuntamiento.',[1974,71,-2435,1.018,-.13],
    'Parroquia de San Nicolás · Historia del templo',parish,'san-nicolas-algorta'],
  ['Antigua Casa Consistorial de Getxo',2094,-2464,15,'Hacia 1900 el ayuntamiento de Getxo estaba en la plaza de San Nicolás. Pasa entre los pilares de piedra y mira hacia arriba para ver los balcones del salón y el frontón triangular de la fachada.',[2065,63.4,-2455,1.27,-.157],
    'Casa consistorial de Algorta · Fotografía histórica (PDF)','https://revistasonline.inap.es/index.php/REALA/article/download/6144/6195/6373#page=10','consistorio']
]

export function sanNicolas(kit,perch,walk){
  const {scene,obstacle,place,offset,b,add,rock,opening,wall,glass,inlay,G,H,cylinder,tree,finish}=kit
  const square=walkway(scene,'Algorta • Plaza de San Nicolás',kit.cutStone)
  const Y=56.14,Z=-2464
  function pave(u,v,z,w,h,H=h){
    square.quad([u,h,z],[u,h,w],[v,H,w],[v,H,z])
  }
  function base(x,X,z,Z,y){
    place((x+X)/2,y,(z+Z)/2)
    add(rock(X-x,4,Z-z),0,-2.61,0,X-x,5.17,Z-z,stone)
    pave(x,X,z,Z,y)
  }
  base(2010,2108,-2489,-2439,Y)
  pave(1996,2010,Z-4.1,Z+4.1,walk(1996,Z),Y)
  for(const s of [-1,1]){
    place(2003,(walk(1996,Z)+Y)/2,Z+s*4.12)
    b(0,0,0,14.18,.34,.43,stone,0,Math.atan2(Y-walk(1996,Z),14))
  }

  // Ashlar beneath the sloping entry hides the cut into the hillside.
  for(let i=0;i<14;i++){
    const x=1996+i+.5,h=walk(1996,Z)+(Y-walk(1996,Z))*(i/14)
    place(x,h,Z)
    add(rock(1,3,8),0,-1.58,0,1.02,3.07,8.21,stone)
  }
  for(const sign of [-1,1]){
    const edge=Z+24.99*sign
    for(const [start,stop] of [[2010,2053],[2060,2080],[2087,2108]]){
      const midpoint=(start+stop)/2
      place(midpoint,Y,edge)
      add(rock(stop-start,1,.55),0,.39,0,stop-start,.78,.55,stone)
      b(0,.86,0,stop-start+.06,.16,.68,beige)
      perch(midpoint,Y+.94,edge)
    }
    for(const x of [2056.5,2083.5]){
      const target=Z+34*sign
      const rise=Y-walk(x,target)
      const n=Math.max(2,Math.ceil(rise/.155))
      for(let j=0;j<n;j++){
        const a=edge+9*sign*j/n,v=edge+9*sign*(j+1)/n,h=Y-rise*(j+1)/n
        pave(x-3.5,x+3.5,Math.min(a,v),Math.max(a,v),h)
        place(x,h,(a+v)/2)
        b(0,-2.28,0,7,4.51,9/n,stone)
        b(0,-.078,sign*(4.5/n-.042),7,.157,.093,beige)
      }
    }
  }

  // Five repeated bays in both lower aisles. A separate clerestory
  // projects above the lean-to roofs and runs into the round apse.
  const X=2038
  place(X,Y,Z,-PI/2)
  add(rock(11,14,34),0,7,0,11,14,34,stone)
  add(G,0,14,0,11.86,3.55,35.8,red)
  b(0,17.57,0,.26,.23,36.03,0x85402c)
  cylinder(0,5.91,-16.72,10.22,11.82,stone)
  const cap=new T.ConeGeometry(.5,1,16)
  add(cap,0,13.09,-16.72,11,2.7,11,red)
  for(const s of [-1,1]){
    add(rock(5,9,33),7.83*s,4.55,0,4.7,9.1,33,stone)
    b(s*7.95,10.17,0,5.82,.33,34.06,red,0,-s*.393)
    b(s*10.19,9.11,0,.54,.31,33.92,beige)
    b(s*10.18,.53,0,.61,1.06,33.43,shadow)
    offset(0,0,0,s*PI/2)
    for(let i=-2;i<=2;i++){
      const u=i*6.37
      opening(u,4.28,10.23,1.89,3.74,0x3e555a,true)
      opening(u,11.73,5.56,1.49,1.76,0x42565b)
      b(u+3.18,4.47,10.29,.66,8.94,.76,beige)
    }
    offset(0,0,0)
  }
  obstacle(X,Z,20.72,33.78,Y+11.31,-PI/2)
  obstacle(X,Z,11.86,35.8,Y+17.67,-PI/2)
  obstacle(2055,Z,10.22,10.22,Y+14.44)
  perch(X,Y+17.69,Z)
  add(rock(14,14,2),0,7.23,17.73,13.41,14.46,2.32,beige)
  for(const s of [-1,1]){
    opening(s*8.46,2.37,16.56,1.24,3.64,shadow)
    for(const u of [3.41,6.17]){
      b(u*s,6.91,19.1,.83,13.82,.56,stone)
      b(u*s,.61,19.16,1.14,1.22,.81,ochre)
      b(u*s,13.08,19.16,1.14,.55,.81,beige)
    }
  }
  opening(0,.27,18.96,4.1,6.36,wood)
  for(let i=-6;i<=6;i++)b(i*.31,2.44,19.05,.28,4.25,.12,i%3?wood:0x643a29)
  for(const s of [-1,1])for(const y of [1.01,2.71,4.12]){
    b(1.39*s,y,19.16,1.23,.124,.047,iron)
    for(const u of [.93,1.83])b(s*u,y,19.22,.057,.061,.061,ochre)
  }
  for(const y of [6.97,13.69,14.32])b(0,y,17.81,14.17,.37,3.41,ochre)
  add(G,0,14.48,17.93,14.8,2.69,3.45,stone)
  // Clock in the central bay. Hands share the day cycle with Santurce.
  const disc=new T.CylinderGeometry(.5,.5,1,36)
  add(disc,0,10.22,18.99,4.47,.31,4.47,shadow,0,0,PI/2)
  add(disc,0,10.22,19.18,4.09,.11,4.09,ivory,0,0,PI/2)
  for(let j=0;j<60;j++){
    const a=j*PI/30,r=j%5?1.87:1.75
    b(r*sin(a),10.22+r*cos(a),19.26,j%5?.046:.102,j%5?.14:.39,.069,iron,0,-a)
  }
  movingParts(scene,'Algorta • Reloj de San Nicolás',(t,{place,b})=>{
    place(X-19.32,Y+10.22,Z,-PI/2)
    for(const [length,period,d] of [[1.14,720,.06],[1.69,60,.13]]){
      const a=minutes(t)*2*PI/period
      b(.43*length*sin(a),.43*length*cos(a),d,.117,1.14*length,.074,iron,0,-a)
    }
    b(0,0,.22,.21,.21,.11,ochre)
  })
  // Three bells in open masonry arches, seen from either side.
  const bell=new T.CylinderGeometry(.29,.5,1,14)
  for(const [u,h] of [[-1.52,16.43],[1.52,16.43],[0,21.42]]){
    const v=17.87
    for(const a of [-1,1])add(rock(.57,3,1),u+a*1.52,h+1.55,v,.57,3.1,1.1,beige)
    for(let i=0;i<14;i++){
      const angle=(i+.5)*PI/14
      b(u+1.52*cos(angle),h+3.02+1.52*sin(angle),v,.56,.42,1.14,stone,0,angle)
    }
    b(u,h+3,v,2.8,.22,.27,wood)
    cylinder(u,h+2.69,v,.25,.57,iron)
    add(bell,u,h+1.82,v,1.45,1.25,1.45,0x72583a)
    cylinder(u,h+1.19,v,1.58,.17,0x85603b)
    cylinder(u,h+.92,v,.24,.53,iron)
  }
  b(0,16.36,17.87,7.42,.51,1.79,beige)
  b(0,21.3,17.87,7.42,.36,1.78,ochre)
  b(0,27.32,17.87,.15,2.13,.14,iron)
  b(0,27.65,17.87,1.29,.15,.13,iron)
  obstacle(X-17.86,Z,13.58,2.42,Y+16.47,-PI/2)
  obstacle(X-17.86,Z,7.32,1.38,Y+26.12,-PI/2)
  perch(X-17.87,Y+28.39,Z)
  finish('Algorta • San Nicolás de Bari')

  // The town hall's stone piers leave a continuous sheltered passage.
  place(2100,Y,Z,-PI/2)
  add(rock(26,4,8),0,2,-1.92,26,4,8,stone)
  add(wall,0,6.54,0,26,5.12,12,ivory)
  for(const s of [-1,1])for(let i=0;i<3;i++){
    const u=s*(2.61+i*4.89)
    add(rock(.96,4,.96),u,1.99,5.39,.86,3.98,.86,beige)
    for(const y of [.24,3.72])b(u,y,5.39,1.12,.47,1.12,stone)
    obstacle(2094.61,Z+u,.86,.86,Y+4.08)
  }
  for(let j=-2;j<=2;j++){
    const u=j*4.96
    opening(u,.19,2.09,2.01,3.22,wood)
    b(u,6.33,6.06,2.17,3.62,.21,ochre)
    inlay(u,6.33,6.19,1.76,3.18,glass)
    b(u,6.33,6.26,.089,3.18,.093,ivory)
    b(u,4.55,6.41,3.12,.24,1.21,beige)
    b(u,5.64,6.96,3,.11,.08,iron)
    for(let i=-6;i<=6;i++)b(u+i*.247,5.08,6.96,.057,1.16,.058,iron)
    for(const s of [-1,1])b(u+s*1.49,5.64,6.47,.078,.096,1.01,iron)
  }
  for(const h of [3.98,4.27,8.91,9.14])b(0,h,0,26.8,.22,12.76,beige)
  add(H,0,9.23,0,13.31,3.51,27.07,red,PI/2)
  add(G,0,9.23,5.82,12.67,3.59,2.1,beige)
  for(const a of [-1,1])b(a*3.15,11.01,6.94,7.4,.28,.37,ochre,0,-a*.517)
  add(disc,0,10.42,6.92,1.57,.14,1.57,ochre,0,0,PI/2)
  // A small oak relief in the central roundel, above the balcony.
  b(0,10.36,7.04,.129,.95,.083,wood)
  for(const [x,y] of [[-.19,10.4],[.19,10.4],[0,10.71]])add(kit.S,x,y,7.12,.64,.59,.19,0x59724f)
  for(let j=-2;j<=2;j++){
    const u=j*4.96
    b(u,7.87,6.35,2.61,.14,.62,beige)
    for(const a of [-1,1]){
      b(u+a*1.19,4.15,6.48,.21,.76,.19,stone,0,0,.63)
      b(u+a*.49,1.39,2.21,.86,2.37,.11,wood)
      b(u+a*.21,1.42,2.29,.077,.29,.12,ochre)
    }
  }
  obstacle(2101.92,Z,26,8,Y+4,-PI/2)
  obstacle(2100,Z,26,12,Y+12.83,-PI/2,Y+3.82)
  perch(2100,Y+12.74,Z)
  for(const s of [-1,1])for(let j=0;j<8;j++){
    const x=2017+11.89*j,z=Z+s*21.35
    place(x,Y,z)
    tree(0,0,0,7.63+1.09*cos(j))
    if(j%2){
      b(0,.49,-s*1.77,3.02,.16,.66,wood)
      b(0,.94,-s*1.5,3.02,.69,.11,wood)
      for(const u of [-1.12,1.12])b(u,.22,-s*1.77,.23,.47,.56,iron)
    }
  }
  place(2077,Y,Z)
  cylinder(0,.31,0,4.78,.62,stone)
  cylinder(0,.64,0,4.43,.079,0x568078)
  cylinder(0,1.09,0,1.12,1.74,beige)
  cylinder(0,2.03,0,2.47,.29,stone)
  cylinder(0,2.19,0,2.24,.07,0x48736c)
  cylinder(0,2.48,0,.36,.78,ochre)
  for(let j=0;j<12;j++){
    const a=PI*j/6
    place(2077,Y,Z,a)
    b(0,1.42,1.27,.048,1.54,.048,0x7faba6,0,0,-.29)
    b(0,.37,2.32,.56,.67,.22,beige)
  }
  obstacle(2077,Z,4.7,4.7,Y+2.85)
  perch(2077,Y+2.87,Z)
  finish('Algorta • Plaza y Casa Consistorial')

  // The lower drinking trough and its lantern are separate from the
  // ornamental fountain on the square.
  const y=walk(1823,-2380)+.62
  base(1820.9,1825.4,-2381.2,-2378.3,y)
  place(1823,y,-2380,-PI/2)
  add(rock(2,2,.8),0,1.19,0,2.26,2.38,.83,stone)
  b(0,2.41,0,2.58,.28,1.12,beige)
  add(G,0,2.55,0,2.66,.47,1.2,ochre)
  b(0,.29,.88,2.22,.58,1.16,beige)
  b(0,.61,.92,1.95,.067,.83,0x457876)
  for(const s of [-1,1]){
    b(.54*s,1.32,.56,.104,.133,.62,0x695536)
    b(.54*s,1.23,.82,.133,.19,.139,0x695536)
    b(.54*s,.87,.82,.034,.53,.035,0x90bfb3)
  }
  for(const s of [-1,1]){
    b(s*1.14,1.14,0,.26,2.28,1.01,ochre)
    b(s*1.14,2.34,0,.38,.28,1.21,beige)
    b(s*.96,.71,.83,.16,.19,1.02,stone)
  }
  b(0,.66,1.39,2.09,.16,.16,stone)
  add(disc,0,1.95,.49,.59,.13,.59,ochre,0,0,PI/2)
  cylinder(0,3.68,0,.14,1.72,iron)
  b(0,4.32,0,.77,.13,.77,iron)
  b(0,4.82,0,.61,.89,.61,0xffdb94)
  for(const x of [-.3,.3])for(const z of [-.3,.3])b(x,4.82,z,.061,.91,.061,iron)
  add(H,0,5.27,0,.92,.44,.92,iron)
  ;(scene.userData.quayLights??=[]).push(new T.Vector3(1823,y+4.82,-2380))
  obstacle(1823,-2380,2.39,1.76,y+5.71,-PI/2)
  perch(1823,y+5.71,-2380)
  square.finish()
  finish('Algorta • Fuente del Farol')

  fixedParts(scene,'Algorta • Vecinos de San Nicolás',parts=>{
    for(const [i,[x,z,a]] of [[1820,-2380,1.65],[1820.5,-2381,-.24],[1827,-2385,-1.3],[1836,-2389,1.82]].entries()){
      parts.place(x,walk(x,z),z,a)
      walker(parts,villager(i+3,i%2===0),0,0,0,.26*sin(i),.03)
    }
    for(const [i,[x,z,a]] of [[2065,-2475,1.75],[2066,-2476,-1.28],[2065,-2477,.71],[2079,-2468,-1.3],
      [2088,-2455,1.69],[2089,-2455,-1.3],[2096,-2464,1.72],[2016,-2468,-1.23],[2015,-2467,1.84]].entries()){
      parts.place(x,Y,z,a)
      walker(parts,villager(i+3,i%2===0),0,.017,0,.19*sin(i),.03)
    }
  })
}
