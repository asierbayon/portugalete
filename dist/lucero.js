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
  opening,obstacle,finish,S,H,gardenPath}){
  // Museo de Las Encartaciones, p. 34 (link in zierbena-plan.js): six
  // 1891 Ordóñez howitzers. 24 cm × 13 calibres, hoops and central pivot:
  // https://publicaciones.defensa.gob.es/media/downloadable/files/links/m/e/memorial_artilleria_160_2.pdf#page=86
  // The handwheel and carriage details follow the related 21 cm museum piece.
  // https://www.armaplaza.eus/images/PDF/Publicaciones/diccionariocastellano.pdf#page=253
  const pitch=.36
  const wheel=new T.TorusGeometry(.33,.033,6,18)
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
    // Gravel spurs from the crest track to the open backs of the barbettes.
    add(gardenPath,0,.005,-(v+9)/2,2.1,.07,v+1,0xdec294)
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
    add(circle,0,1.82,0,.33,1.85,.33,iron,0,PI/2)
    for(const s of [-1,1]){
      b(s*.66,1.08,-.14,.18,.89,2.14,steel)
      b(s*.66,1.63,.02,.2,.6,1.12,steel)
      add(circle,s*.78,1.82,0,.48,.2,.48,iron,0,PI/2)
      b(s*.66,.85,-.49,.21,.21,3.15,iron,0,0,.1)
      for(let j=-2;j<=2;j++)add(circle,s*.757,1.02,j*.39-.14,.07,.04,.07,iron,0,PI/2)
    }
    add(circle,.88,1.24,-.75,.15,.4,.15,iron,0,PI/2)
    add(wheel,1,1.24,-.75,1,1,1,iron,PI/2)
    for(let k=0;k<3;k++)b(1,1.24,-.75,.04,.66,.04,steel,0,0,k*PI/3)
    add(circle,1.09,1.54,-.75,.065,.2,.065,oak,0,PI/2)
    const barrel=(t,d,l,c,g=circle)=>add(g,0,1.82+t*sin(pitch),t*cos(pitch),d,l,d,c,0,0,PI/2-pitch)
    barrel(.5,.63,2.96,iron,tube)
    barrel(-.43,.83,1.28,steel)
    barrel(-1.09,.56,.1,iron)
    for(const t of [-1,-.72,-.44,-.16,.12,.28,1.92])barrel(t,t<.2?.87:t<1?.7:.55,.086,iron)
    barrel(1.983,.24,.012,0x141818)
    block(u-.09*sin(a),v-.09*cos(a),2.23,4.14,2.78,a)
    perch(u+sin(a)*1.79,v+cos(a)*1.79,2.78)
    offset(0,0,0)
    for(let j=0;j<3;j++){
      const x=-4.5+j*.79
      b(x,.43,-3.98,.74,.72,1.15,oak)
      for(const s of [-1,1])b(x,.43,-3.98+s*.38,.76,.76,.076,iron)
    }
    block(u-3.71,v-3.98,2.34,1.18,.81)
  }
  for(const [u,v,w] of [[-30,-17,13],[0,-19,23],[30,-17,13]]){
    local(u,v)
    add(gardenPath,0,.005,(4-v-5)/2,2.43,.07,-v-9,0xdec294)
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
