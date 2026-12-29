import * as T from './three.js'
import {bilbaoReach} from './estuary.js'
import {walkway} from './walkway.js'
const {hypot,ceil,atan2}=Math
const iron=0x323d38,cap=0xc6b296
export const pavement=5.56
// Intersect the two offset lines at each bend. The stone face, coping,
// walkable apron and mooring fittings use these same corner positions.
export function bankLine(side,back=0){
  function normal(i){
    const [x,z]=bilbaoReach[i],[u,v]=bilbaoReach[i+1]
    const len=hypot(u-x,v-z)
    return [(v-z)/len,(x-u)/len]
  }
  return bilbaoReach.map(([x,z,r],i)=>{
    const [a,b]=normal(Math.max(0,i-1)),[c,d]=normal(Math.min(i,bilbaoReach.length-2))
    const offset=side*(r+back)/(1+a*c+b*d)
    return [x+offset*(a+c),z+offset*(b+d)]
  })
}
export function bilbaoQuays({scene,place,b,add,cylinder,rock,cutStone,finish}){
  const pavementMaterial=new T.MeshLambertMaterial({map:cutStone.map,color:0xd9c7aa,side:T.DoubleSide})
  const road=walkway(scene,'Bilbao • Muelles de la ría',pavementMaterial)
  for(const s of [-1,1]){
    const front=bankLine(s),rear=bankLine(s,17)
    for(let i=1;i<front.length;i++){
      const [x,z]=front[i-1],[u,v]=front[i],len=hypot(u-x,v-z)
      const [l,h]=rear[i-1],[r,t]=rear[i],a=atan2(u-x,v-z)
      const count=ceil(len/23)
      for(let j=0;j<count;j++){
        const d=(j+.5)/count,T=len/count
        const X=x+d*(u-x),Z=z+d*(v-z)
        const p=k=>[x+k*(u-x),pavement,z+k*(v-z)]
        const q=k=>[l+k*(r-l),pavement,h+k*(t-h)]
        road.quad(p(j/count),p((j+1)/count),q((j+1)/count),q(j/count))
        place(X,0,Z,a)
        add(rock(1.6,7.2,T),s*.8,1.76,0,1.6,7.2,T+1,0x927c66)
        b(s*.66,5.31,0,1.55,.47,T+.48,cap)
        b(s*.02,.48,0,.19,.98,T+.12,0x4d5543)
        if((i+j)%3!==0){
          cylinder(s*.55,5.88,0,.36,.66,iron)
          cylinder(s*.55,6.21,0,.51,.12,iron)
          cylinder(s*.55,5.61,0,.59,.12,iron)
        }else{
          for(const k of [-1,1])b(-s*.23,2.77,k*.36,.16,5.9,.079,iron)
          for(let k=0;k<15;k++)b(-s*.27,.42+k*.36,0,.065,.065,.73,iron)
        }
      }
    }
  }
  road.finish()
  finish('Bilbao • Cantiles de piedra, escalas y noráis')
}
