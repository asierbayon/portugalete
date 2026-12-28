import * as T from './three.js'
import {fixedParts} from './motion.js'
import {villager,round} from './market.js'
import {walker} from './people.js'

const {sin,cos,hypot,atan2,PI}=Math
const oak=0x6d462c,ash=0xb17a48,iron=0x434037,stone=0xb7a589
export const fieldPoints=[
  ['Las viñas de La Cuesta',-3267,-5486,24,'Entre la parroquia y el camino del puerto, las hileras de vides rodean el caserío. Busca el lagar bajo el cobertizo. Antonio de Trueba destacó la riqueza de las viñas de Ciérbana. La finca es una recreación.',[-3223,110,-5460,-1.037,-.277],
   'Las viñas en el siglo XIX · Museo de Las Encartaciones (PDF)','https://www.enkarterrimuseoa.eus/EnkarterrietakoMuseoa/ficherospublicaciones/archivos/Antonio%20de%20Trueba%20%281819-1889%29.%20Bizkaiko%20Kronista.pdf?hash=29535fb135d6a328c3d32f16d9da1102#page=74','vinas'],
  ['El varadero de Zierbena',-2499,-5577,10,'Pasa entre las lanchas hasta la rampa de piedra. Al subir la marea, el agua cubre los travesaños de madera. Sigue las huellas del trabajo de los pescadores desde la orilla hasta los bancos de carpintería.',[-2482,6.6,-5568,-1.084,-.23],
   'El paisaje del puerto antiguo · Gobierno Vasco (PDF)','https://www.euskadi.eus/contenidos/informacion/planes_accion_paisaje2/es_def/adjuntos/2016/PAP_Zierbena_Diag.pdf#page=49','varadero']
]
export function fields(kit,house){
  const {scene,ground,place,b,add,rock,S,H,cylinder,tree,finish,obstacle}=kit
  const rim=new T.TorusGeometry(.5,.041,6,16),drum=new T.CylinderGeometry(.5,.5,1,14)
  function cart(x,y,z,a){
    place(x,y,z,a)
    b(0,.84,0,1.58,.15,2.52,ash)
    b(0,.68,0,2.21,.16,.17,iron)
    for(const s of [-1,1]){
      b(s*.54,.7,1.39,.124,.18,4.92,oak)
      for(let j=0;j<3;j++)b(s*.77,1+.18*j,0,.1,.15,2.46,oak)
      for(const d of [-1,1])b(s*.74,1.12,d*1.09,.12,.87,.13,ash)
      add(rim,s*.94,.69,0,1.31,1.31,1.31,iron,PI/2)
      for(let i=0;i<6;i++)b(s*.94,.69,0,.059,.056,1.28,ash,0,0,i*PI/6)
      add(drum,s*.95,.69,0,.28,.36,.28,oak,0,PI/2)
    }
    obstacle(x,z,1.95,2.65,y+1.54,a)
  }
  function barrel(x,y,z){
    cylinder(x,y+.67,z,.94,1.24,ash)
    for(let i=0;i<12;i++){
      const a=i*PI/6
      b(x+.46*sin(a),y+.67,z+.46*cos(a),.214,1.3,.08,i%2?oak:0x98603c,a)
    }
    for(const h of [.18,.47,.97,1.2])cylinder(x,y+h,z,1.04,.074,iron)
  }
  house(kit,-3286,-5491,.12,7,13,12)
  house(kit,-3307,-5502,.4,9,10,9)
  house(kit,-3314,-5471,1.24,6,8,11)
  const X=-3284,Z=-5472,Y=ground(X,Z)
  place(X,Y,Z)
  add(rock(10,1,6),0,-.4,0,10,1,6,stone)
  for(const s of [-1,1])for(const v of [-2.64,2.64])b(s*4.62,1.89,v,.32,3.8,.33,oak)
  b(0,3.74,0,10.43,.2,6.57,oak)
  add(H,0,3.84,0,10.74,1.67,6.85,0xb2623e)
  obstacle(X,Z,10.43,6.57,Y+5.51,0,Y+3.6)
  scene.userData.perches.push({x:X,z:Z,y:Y+5.51})
  // Beam press with a screw, a slatted basket and a stone counterweight.
  for(const s of [-1,1])b(-2.39,1.69,s*.51,.32,3.14,.42,oak)
  b(0,2.24,0,6.41,.57,.72,0x68432e,0,-.038)
  cylinder(2.42,1.54,0,.25,2.88,oak)
  for(let i=0;i<15;i++)cylinder(2.42,.96+.107*i,0,.34,.052,ash)
  b(2.42,.93,0,.1,.11,2.79,oak)
  cylinder(2.42,.41,0,1.24,.61,stone)
  cylinder(-.91,.32,0,2.28,.47,stone)
  cylinder(-.91,1.44,0,1.72,.21,oak)
  b(-.91,1.76,0,1.31,.53,1.29,ash)
  for(let i=0;i<22;i++){
    const a=PI*i/11
    b(-.91+.88*sin(a),1.01,.88*cos(a),.21,1,.13,ash,a)
  }
  for(const h of [.69,1.34])cylinder(-.91,h,0,1.95,.083,iron)
  for(const u of [-3.88,-2.62,-1.38])barrel(u,.12,1.91)
  obstacle(X,Z,6.48,2.6,Y+3)
  cart(-3296,ground(-3296,-5466),-5466,.48)
  // Follow the elevation of every post independently on the hillside.
  for(const [x,z,n,length] of [[-3273,-5518,11,45],[-3266,-5494,9,35],[-3315,-5542,10,30],[-3428,-5420,7,34]]){
    for(let j=0;j<n;j++){
      const v=z+j*2.7
      for(let i=0;i<length;i+=3){
        const u=x+i,y=ground(u,v),dy=ground(u+3,v)-y
        place(u,y,v)
        b(0,.81,0,.121,1.95,.13,oak,0,.031*sin(i+j))
        for(const h of [.75,1.46])b(1.5,h+dy*.5,0,hypot(3,dy),.052,.066,oak,0,atan2(dy,3))
        for(let l=0;l<3;l++){
          const a=l+.4
          b(a,.58+dy*a/3,.07,.092,1.21,.102,oak,0,.17*sin(i+l))
          add(S,a,1.24+dy*a/3,.02,1.51,1.16,.94,(j+i+l)%3?0x697e39:0x8d983f,.3*sin(i+j+l))
          if((l+i)%4===0)add(S,a,.86+dy*a/3,.32,.24,.39,.2,0x5c4645)
        }
      }
    }
  }
  // Small orchards and thickets on either side of the road.
  for(const [x,z,n] of [[-3445,-5485,36],[-3348,-5519,25],[-3313,-5403,22],[-3201,-5434,29],
    [-2733,-5525,29],[-2630,-5571,32],[-2600,-5651,47],[-2574,-5593,24],[-2540,-5526,19],[-2527,-5681,25]]){
    for(let i=0;i<n;i++){
      const u=x+22*cos(i*4.8)*(i/n+.42),v=z+21*sin(i*7.2)*(i/n+.4),h=ground(u,v)
      if(h<3)continue
      place(u,h,v,i)
      tree(0,-.42,0,5.1+3.3*(i%9)/8,i%4===0)
    }
  }
  finish('Zierbena • Viñas y lagar')
  const pebbles=kit.coat(new T.DodecahedronGeometry(.5),kit.cutStone,.88,.68)
  for(const s of [-1,1])for(let i=0;i<158;i++){
    const x=-2514+102*(i/158)+9*sin(i*4.7),z=-5596+s*(61+35*(1+sin(i*6.7)))
    const y=ground(x,z),r=2.2+1.54*cos(i*2.55)
    if(y>14)continue
    place(x,y-.27,z,i)
    add(pebbles,0,0,0,r*1.76,r*.96,r*1.25,i%2?0x978573:0x736d59,0,.32*sin(i))
    if(r>2.6)obstacle(x,z,r,r,y+.38*r)
  }
  finish('Zierbena • Peñas de la bocana')
  fixedParts(scene,'Zierbena • Vecinos de La Cuesta',parts=>{
    for(const [i,[x,z,a]] of [[-3282,-5468,2],[-3281,-5469,-1],[-3264,-5484,.4],[-3261,-5486,.1],
      [-3361,-5471,1],[-3360,-5470,-2],[-3362,-5459,-1.8],[-3373,-5483,.46],[-3349,-5471,-1.56]].entries()){
      parts.place(x,ground(x,z)+.045,z,a)
      walker(parts,{...villager(i,i%3!==0),workshirt:i<4,style:i%2},0,.09,0,.18,0)
      if(i<4)for(let k=0;k<8;k++)parts.add(round,.46+.13*cos(k),.18+.13*(k%2),.12*sin(k),.21,.26,.23,0x684744)
    }
  })
}
