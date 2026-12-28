import * as T from './three.js'
import {luceroPoint as point,luceroYaw as yaw} from './zierbena-plan.js'
import {fixedParts,movingParts} from './motion.js'
import {villager} from './market.js'
import {walker} from './people.js'
import {wind} from './weather.js'

const {PI,sin,cos}=Math
const limestone=0xb9ae91,edge=0xded1ae,iron=0x383936,steel=0x52534e,oak=0x77472d

// The six open positions precede the concrete emplacements now on the
// mountain. No modern observation post or Civil War bunkers on the crest.
export function lucero({scene,ground,place,b,add,rock,coat,cutStone,offset,cylinder,
  opening,obstacle,finish,S,H}){
  const pitch=.29
  const tube=new T.CylinderGeometry(.39,.5,1,16)
  const circle=new T.CylinderGeometry(.5,.5,1,32)
  const drum=coat(circle.clone(),cutStone,8,.6)
  function local(u,v,a=0){
    const [x,z]=point(u,v)
    place(x,307,z,yaw+a)
  }
  function block(u,v,w,d,h,a=0){
    obstacle(...point(u,v),w,d,307+h,yaw+a)
  }
  function perch(u,v,h){
    const [x,z]=point(u,v)
    scene.userData.perches.push({x,z,y:307+h})
  }
  for(let i=0;i<6;i++){
    const u=(i-2.5)*16,v=8-.0019*u*u
    local(u,v)
    add(drum,0,-.18,0,13.4,.51,13.4,limestone)
    // The stone facing stops short of the service path behind each piece.
    for(let k=-8;k<=8;k++){
      const a=k*.235,x=6*sin(a),z=6*cos(a)
      add(rock(1.5,1.26,1),x,.61,z,1.54,1.26,1,limestone,a)
      b(x,1.26,z,1.57,.14,1.09,edge,a)
      if(k%2===0)block(u+x,v+z,2,.81,1.33,a)
      if(k===0)perch(u+x,v+z,1.33)
    }
    const a=(i-2.5)*.064
    offset(0,0,0,a)
    add(circle,0,.24,0,4.87,.34,4.87,iron)
    add(circle,0,.53,0,3.8,.26,3.8,steel)
    for(let k=0;k<16;k++){
      const r=PI*k/8
      cylinder(2.15*sin(r),.45,2.15*cos(r),.12,.12,limestone)
    }
    for(const s of [-1,1]){
      b(s*.91,1.21,-.19,.25,1.18,2.9,steel)
      b(s*.91,1.85,.1,.26,.38,1.87,iron)
      add(circle,s*1.08,1.89,0,.56,.27,.56,iron,0,PI/2)
      b(s*.81,.82,-1.9,.18,.27,2.26,iron,0,0,-.18)
    }
    const barrel=(t,d,l,c,g=circle)=>add(g,0,1.94+t*sin(pitch),t*cos(pitch),d,l,d,c,0,0,PI/2-pitch)
    barrel(.93,1.1,4.31,iron,tube)
    barrel(-.74,1.23,1.45,steel)
    barrel(-1.54,.87,.27,iron)
    for(const t of [-1.25,-.28,.97,2.94])barrel(t,t<0?1.32:t<2?1.08:.95,.17,steel)
    barrel(3.094,.62,.03,0x141818)
    block(u,v+.32,2.32,5.51,3.25,a)
    perch(u+sin(a)*2.92,v+cos(a)*2.92,3.25)
    for(let j=0;j<3;j++){
      const x=-5+j*.79
      b(x,.43,-4.57,.74,.72,1.15,oak)
      for(const s of [-1,1])b(x,.43,-4.57+s*.38,.76,.76,.076,iron)
    }
    block(u-4.21,v-4.57,2.34,1.18,.81)
  }
  for(const [u,v,w] of [[-30,-17,13],[0,-19,23],[30,-17,13]]){
    local(u,v)
    add(rock(w,4.4,8),0,2.08,0,w,4.4,8,limestone)
    add(H,0,4.28,0,w+.8,1.68,8.52,0x875441)
    opening(0,.01,4.08,2.43,3.41,oak)
    for(const s of [-1,1])for(let i=3.63;i<w/2-1;i+=3.22){
      opening(s*i,1.33,4.07,1.17,1.66,iron,true)
    }
    block(u,v,w,8,5.96);perch(u,v,5.96)
  }
  local(16,-10)
  cylinder(0,5.7,0,.19,11.44,oak)
  cylinder(0,11.48,0,.26,.21,edge)
  block(16,-10,.2,.2,11.58);perch(16,-10,11.58)
  // Low gorse and exposed stone along the bare summit, clear of the track.
  for(let i=0;i<345;i++){
    const u=137*sin(i*13.85),v=89*cos(i*3.47)
    if(Math.abs(u)<55&&Math.abs(v)<27||u<0&&Math.abs(v)<14)continue
    const [x,z]=point(u,v)
    place(x,ground(x,z)-.13,z,i)
    const w=2.63+1.24*cos(i*7.38)
    add(S,0,0,0,w,w*.56,w*.86,i%3?0x788047:0xafa782)
    add(S,.81,.21,.23,w*.8,w*.41,w*.72,i%3?0xa69242:0x857a63)
  }
  finish('Zierbena • La batería de Punta Lucero')
  fixedParts(scene,'Zierbena • Guardia de costa',parts=>{
    for(const [i,[u,v,a]] of [[-30,-11,.14],[-8,-5,1.3],[15,-8,2.43],[38,1,-1.7],[20,5,0]].entries()){
      const [x,z]=point(u,v)
      parts.place(x,307.08,z,yaw+a)
      walker(parts,{...villager(i,false),style:0,coat:0x2e4149,hat:0x27323a,trousers:0x394147},0,.04,0,.14,0)
      parts.b(0,1.1,0,.49,.09,.38,oak)
      parts.b(.28,.92,.17,.069,1.8,.069,oak,0,0,-.04)
    }
  })
  movingParts(scene,'Zierbena • Pabellón del puesto',(t,{place,b})=>{
    const [x,z]=point(16,-10)
    place(x,317.25,z,yaw-.3)
    const ripple=i=>(.09+.21*wind(t))*sin(.52*i-3.1*t)*i/14
    for(let i=0;i<14;i++){
      const a=ripple(i),c=ripple(i+1)
      for(const s of [-1,0,1])b(.11+.22*i,.59*s-i*.014,(a+c)/2,.23,s?.4:.8,.032,
        s?0xa9332a:0xe9ac3a,-Math.atan((c-a)/.22),-.06)
    }
  })
}
