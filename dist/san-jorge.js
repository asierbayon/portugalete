// San Jorge's 1882 portico and the tower completed in the 1890s. Local
// +Z points down the nave, from the belfry towards the octagonal crossing.
import * as T from './three.js'
import {movingParts} from './motion.js'
import {minutes} from './weather.js'
import {quayLevel} from './santurce-plan.js'
const {sin,cos,PI}=Math
const cream=0xf5e5c3,stone=0xb39979,trim=0xd9c5a5,wood=0x704633,roof=0x98523d
const bells=0x97713c,iron=0x29343a,slate=0x516069,pale=0xffefce,shade=0x523b31

export const parish={x:-663,z:-1293,a:.69}
export function sanJorge({scene,obstacle,place,offset,add,b,rock,H,wall,cylinder,opening,inlay,glass,finish,coat,tile,cutStone}){
  const base=quayLevel+.178
  const {x,z,a}=parish
  const stoneBox=(u,h,v,w,l,d,c=stone)=>add(rock(w,l,d),u,h,v,w,l,d,c)
  const bell=new T.LatheGeometry([[.025,-.56],[.53,-.55],[.63,-.6],[.63,-.51],[.52,-.39],
    [.44,-.17],[.37,.32],[.3,.46],[.12,.53],[.09,.61],[0,.61]].map(([x,y])=>new T.Vector2(x,y)),16)
  const ball=new T.SphereGeometry(.5,10,6),disk=new T.CylinderGeometry(.5,.5,1,32)
  const octagon=coat(new T.CylinderGeometry(.5,.5,1,8,1,false,PI/8),cutStone,7,2)
  const cap=coat(new T.ConeGeometry(.5,1,8,1,false,PI/8),tile,6,1.6)
  const perches=scene.userData.perches
  function point(u,v){
    return [x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]
  }
  function block(u,v,w,l,h){obstacle(...point(u,v),w,l,base+h,a)}
  function perch(u,v,h){
    const [x,z]=point(u,v)
    perches.push({x,y:base+h,z})
  }
  place(x,base,z,a)
  // A low continuous gallery, open along the nave, closed across the
  // sacristy. The outer supports are narrow castings on stone plinths.
  add(wall,0,5.65,-.6,12.75,12.1,26,cream)
  add(wall,0,5.65,6,16.5,12.1,8.8,cream)
  add(wall,0,1.93,11,20.8,4.6,10.48,0xead7b7)
  stoneBox(0,.42,11,21,1.02,10.53)
  add(H,0,4.24,0,23.1,4.15,35.8,0x9e5943)
  add(H,0,11.6,-.4,13.9,2.7,28.4,roof)
  add(H,0,11.64,6,9.78,2.51,17.8,roof,PI/2)
  add(octagon,0,12.01,5.8,11.83,5.68,11.83,cream)
  add(octagon,0,14.82,5.8,12.2,.48,12.2,trim)
  add(cap,0,16.24,5.8,13.2,2.56,13.2,0xaa5b40)
  cylinder(0,17.52,5.8,.49,.5,stone)
  block(0,0,22.7,35.4,4.46)
  block(0,0,19.3,30.5,7.56)
  block(0,0,13.5,27.9,14.3)
  block(0,5.8,11,11,17.79)
  perch(0,5.8,17.77)
  function support(u,v){
    stoneBox(u,.39,v,.43,.83,.43,trim)
    cylinder(u,2.32,v,.156,3.18,iron)
    for(const [y,w,h] of [[.82,.41,.17],[1,.27,.27],[3.81,.24,.16],[3.97,.38,.17]])
      cylinder(u,y,v,w,h,iron)
    for(const s of [-1,1])b(u+.4*s,3.64,v,1.08,.071,.083,iron,0,s*.74)
  }
  for(const s of [-1,1]){
    offset(0,0,0,s*PI/2)
    b(0,4.15,10.89,34.35,.26,.32,wood)
    b(0,4.29,11.48,35.8,.16,.19,trim)
    for(let i=0;i<7;i++)support((16.83-3.63*i)*s,10.89)
    for(let i=0;i<39;i++)b((i-19)*.91,4.12,11.21,.13,.21,.56,wood)
    for(let i=0;i<3;i++){
      const u=s*(10-i*4.1)
      opening(u,8.28,6.41,1.24,2.69,0x37474a,true)
      stoneBox(u-1.98*s,5.63,6.42,.39,11.37,.42,trim)
    }
    opening(-s*5.84,8.31,8.29,1.72,2.62,glass,true)
    b(0,11.48,6.51,26.4,.36,.41,trim)
    opening(s*4.11,0,6.44,2.32,3.78,wood)
    b(4.11*s,1.51,6.52,.083,3,.19,iron)
    for(const u of [8.91,12.54])inlay(-s*u,2.46,10.421,1.06,1.53,glass)
    offset(0,0,0,s>0?0:PI)
    b(0,4.16,17.06,22.15,.28,.41,wood)
    b(0,4.29,17.83,23.1,.17,.2,trim)
    if(s<0)for(const i of [-2,-1,1,2])support(i*3.65,16.82)
    else for(const k of [-2,-1,0,1,2]){
      inlay(k*3.71,2.43,16.26,1.22,1.68,glass)
      b(k*3.71,1.57,16.32,1.47,.13,.28,trim)
    }
  }
  offset(0,0,0)
  for(const s of [-1,1]){
    stoneBox(s*5.93,8.64,12.5,.57,5.97,.41,trim)
    stoneBox(s*5.93,11.39,12.51,.89,.49,.76,stone)
  }
  b(0,11.46,12.54,13.14,.37,.41,trim)
  b(0,11.13,12.48,12.81,.14,.24,stone)
  // A small oculus above the sacristy roof.
  add(disk,0,9.15,12.53,1.94,.28,1.94,trim,0,0,PI/2)
  add(disk,0,9.15,12.68,1.43,.09,1.43,glass,0,0,PI/2)
  for(const angle of [0,PI/4,PI/2,-PI/4])b(0,9.15,12.74,.068,1.42,.055,iron,0,angle)
  // Pilasters, four open bell arches, clock attic, lead dome
  // with eight ribs, lantern and cross.
  const tower=-13.05,clock=23.93
  offset(0,0,tower)
  stoneBox(0,8.24,0,6.7,17.3,6.7,0xcbb48f)
  for(const [y,w,h,c] of [[.46,7.27,1.08,stone],[5.9,7.11,.48,trim],
    [15.74,7.19,.35,stone],[16.08,7.54,.33,trim],[21.79,7.1,.57,stone],
    [22.19,7.81,.36,trim],[23.68,6.46,2.66,stone],[25.11,6.91,.32,trim]])
    stoneBox(0,y,0,w,h,w,c)
  for(const s of [-1,1])for(const q of [-1,1])
    stoneBox(s*2.37,19.11,q*2.37,1.89,5.78,1.89,trim)
  for(let j=0;j<4;j++){
    offset(0,0,tower,j*PI/2)
    if(j===2)opening(0,0,3.44,2.98,4.39,wood)
    if(j)opening(0,11.96,3.42,.98,2.49,iron,true)
    for(const s of [-1,1]){
      stoneBox(s*2.87,11.05,3.38,.66,9.94,.64,trim)
      stoneBox(s*2.57,19,3.35,.7,5.04,.52,stone)
      for(const y of [16.62,21.33])b(s*2.57,y,3.39,.99,.36,.83,trim)
      for(let k=0;k<6;k++){
        const u=(k+.5)*.26
        const y=19.54+Math.sqrt(1.56**2-u**2)
        b(s*u,(21.38+y)/2,2.91,.266,21.38-y,.87,stone)
      }
      for(let k=0;k<=4;k++){
        const theta=(k+.5)*PI/10
        b(s*1.58*cos(theta),19.54+1.58*sin(theta),3.03,.42,.55,.94,k%2?stone:trim,0,s*theta)
      }
      cylinder(s*2.89,23.47,2.91,.63,2.21,trim)
      add(ball,s*2.89,24.74,2.91,.75,.83,.75,trim)
    }
    b(0,19.62,2.39,3.23,.37,.44,wood)
    add(bell,0,18.36,2.39,1.53,1.79,1.53,bells)
    cylinder(0,19.29,2.39,.16,.79,iron)
    add(ball,0,17.31,2.39,.33,.44,.33,iron)
    b(0,21.34,3.05,3.54,.64,.96,stone)
    for(const [v,w,h,c] of [[3.31,3.1,.56,trim],[3.62,2.62,.11,iron],[3.71,2.4,.09,pale]])
      add(disk,0,clock,v,w,h,w,c,0,0,PI/2)
    for(let k=0;k<12;k++){
      const angle=k*PI/6
      b(1.02*sin(angle),clock+1.02*cos(angle),3.779,.071,k%3?.16:.25,.044,iron,0,-angle)
    }
    cylinder(0,clock,3.8,.164,.18,iron)
  }
  const [tx,tz]=point(0,tower)
  movingParts(scene,'San Jorge • reloj de cuatro esferas',(t,{place,b})=>{
    for(let j=0;j<4;j++){
      const angle=a+j*PI/2
      place(tx+3.82*sin(angle),base+clock,tz+3.82*cos(angle),angle)
      for(const [period,r] of [[720,.73],[60,.96]]){
        const h=2*PI*minutes(t)/period
        b(.5*r*sin(h),.5*r*cos(h),period===60?.06:0,.089,r,.061,iron,0,-h)
      }
    }
  })
  offset(0,0,tower)
  const dome=new T.SphereGeometry(.5,24,10,0,PI*2,0,PI/2)
  add(dome,0,25.25,0,6.76,6.32,6.76,slate)
  for(let j=0;j<8;j++){
    offset(0,0,tower,j*PI/4)
    for(let k=0;k<6;k++){
      const theta=(k+.5)*PI/12
      b(0,25.25+3.17*sin(theta),3.41*cos(theta),.124,.92,.12,trim,0,0,-theta)
    }
    cylinder(0,29.28,.791,.175,1.82,trim)
  }
  offset(0,0,tower)
  cylinder(0,28.34,0,2.51,.29,trim)
  cylinder(0,30.18,0,2.13,.27,stone)
  add(dome,0,30.29,0,2.31,2.32,2.31,slate)
  add(ball,0,31.61,0,.42,.54,.42,bells)
  b(0,32.58,0,.1,2.45,.11,iron)
  b(0,32.97,0,1.38,.108,.13,iron)
  block(0,tower,7.51,7.5,25.32)
  block(0,tower,5.35,5.35,28.51)
  block(0,tower,2.03,2.03,31.63)
  block(0,tower,.7,.7,33.81)
  perch(0,tower,33.81)
  for(const s of [-1,1])perch(9.11*s,17.68,4.41)
  finish('Santurce • San Jorge')

  // The modest four-bay 1827 council house. The domed replacement on
  // later postcards had not yet been built.
  const cx=-690,cz=-1250,ca=PI/2+.25
  place(cx,base,cz,ca)
  add(wall,0,3.45,0,15,7.55,10,pale)
  stoneBox(0,.34,0,15.14,.82,10.12)
  b(0,7.22,0,15.76,.22,10.58,shade)
  add(H,0,7.33,0,11.23,2.74,16.22,roof,PI/2)
  b(0,10.08,0,7.02,.21,.21,roof)
  stoneBox(3.88,9.53,-1.56,.83,2.45,.71,trim)
  b(3.88,10.76,-1.56,.97,.18,.95,wood)
  for(let k=0;k<4;k++){
    offset(0,0,0,k*PI/2)
    const n=k%2?2:4,l=k%2?5:7.5,v=k%2?7.5:5
    for(const s of [-1,1])stoneBox(s*(l-.24),3.59,v,.47,7.06,.17,trim)
    for(let i=0;i<n;i++)for(let j=0;j<2;j++){
      const u=(i+.5-n/2)*l*2/n,entry=!k&&(i===1||i===2)
      const h=j?5.14:1.72,H=entry?2.72:1.96
      b(u,h,v,1.83,H+.22,.12,trim)
      inlay(u,h,v+.082,1.48,H,!j&&entry?wood:glass)
      if(!j&&entry)b(u,.18,v+.16,1.96,.36,.57,stone)
      b(u,h,v+.112,.064,H,.078,shade)
      b(u,h+H*.5+.17,v+.1,1.94,.16,.28,stone)
      if(!entry)b(u,h-H*.5,v+.1,1.88,.13,.3,trim)
      for(const s of [-1,1])b(u+s*.783,h,v+.12,.094,H,.11,wood)
    }
  }
  offset(0,0,0)
  stoneBox(0,3.62,5.61,7.03,.29,1.31,trim)
  for(const h of [3.92,4.72])b(0,h,6.16,6.89,.076,.096,iron)
  for(let j=-15;j<=15;j++)b(j*.228,4.25,6.15,.048,.98,.048,iron)
  for(const s of [-1,1])for(const u of [1.99,3.18])b(s*u,3.16,5.49,.21,1.47,.22,wood,0,0,.75)
  obstacle(cx,cz,16.2,11.2,base+10.21,ca)
  perches.push({x:cx,z:cz,y:base+10.2})
  finish('Santurce • Casa consistorial de 1827')
}
