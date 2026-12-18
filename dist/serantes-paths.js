import * as T from './three.js'
import {ridgeTrails,paradeGround} from './serantes-plan.js'
import {walkway} from './walkway.js'
const {sin,cos,hypot,PI}=Math

// Keep the crossroads on the control points even where the paths curve.
// Sample by distance along the track, so the cutbacks get as much detail
// as the long straight section on the ridge.
export const tracks=ridgeTrails.map(([width,line])=>{
  const curve=new T.CatmullRomCurve3(line.map(([x,z])=>new T.Vector3(x,0,z)))
  curve.arcLengthDivisions=24*line.length
  const length=curve.getLength(),n=Math.ceil(length/.82)
  return {width,step:length/n,points:curve.getSpacedPoints(n)}
})
export function nearTrail(x,z,margin){
  for(const {points,width} of tracks){
    const d2=(margin+width/2)**2
    for(const p of points)if((p.x-x)**2+(p.z-z)**2<d2)return true
  }
  return false
}
export function ridgePaths({scene,ground,paint,place,add,rock,tree,S,finish}){
  let seed=7251
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const earth=paint(128,(fill,grey,shade,patch)=>{
    shade(0,0,128,128,[[0,'#717646'],[.1,'#a78e60'],[.24,'#ccb386'],[.36,'#b39d71'],
      [.52,'#ac985e'],[.65,'#baa077'],[.76,'#c9ad80'],[.92,'#ac9165'],[1,'#757642']],true)
    for(let i=0;i<270;i++){
      const x=random()*128,y=random()*128
      patch(x,y,1+random()*5,'#70532f38')
      fill(x,y,.5+random()*2,.5+random()*1.2,i%3?'#eed3a481':'#66442f67')
    }
  },23)
  const material=new T.MeshLambertMaterial({map:earth.map,side:T.DoubleSide,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
  const path=walkway(scene,'Serantes • Caminos de la ladera',material)
  for(const [index,{points,width,step}] of tracks.entries()){
    let last
    for(let i=0;i<points.length;i++){
      const {x,z}=points[i],a=points[i-1]||points[i],b=points[i+1]||points[i]
      const dx=b.x-a.x,dz=b.z-a.z,span=width*.5/hypot(dx,dz)
      // The two wheel marks and centre strip turn with the track.
      const row=[]
      for(let j=-2;j<=2;j++){
        const t=span*j*.5*(1+.05*sin(.55*i+j)+.073*sin(.152*i))
        const u=x-dz*t,v=z+dx*t
        row.push([u,ground(u,v)+.042+.004*(index%3),v,.5+j*.25,i*step/4])
      }
      if(last)for(let j=0;j<4;j++)path.quad(last[j],last[j+1],row[j+1],row[j])
      last=row
    }
  }
  path.finish()

  // Open pasture on the crest. Hazel and small oaks shelter in hollows,
  // with clumps of low gorse and scattered limestone above the tree line.
  for(const [x,z,r,count,trees] of [
    [-1005,-1855,57,30,7],[-1104,-1781,81,42,11],[-1122,-1939,55,50,9],
    [-1311,-1998,72,42,6],[-1362,-1781,94,50,4],[-1425,-1906,47,25,5],
    [-1560,-1857,85,46,5],[-1418,-2096,39,44,11],[-1473,-2195,70,56,8],
    [-1714,-1991,75,44,5],[-1666,-2108,64,27,4],[-1607,-2310,67,39,4],
    [-1718,-2250,63,23,3],[-1812,-2436,90,57,4],[-1907,-2466,80,45,2],
    [-1981,-2612,93,61,0],[-2098,-2612,75,41,0],[-2247,-2751,96,55,0],
    [-2298,-2956,68,30,0],[-2249,-3050,84,59,0]
  ]){
    for(let i=0;i<count;i++){
      const angle=random()*PI*2,rad=r*Math.sqrt(random())
      const u=x+rad*cos(angle),v=z+rad*sin(angle)
      if(paradeGround(u,v)>.04||nearTrail(u,v,i<trees?4:2.2))continue
      const h=ground(u,v),w=1.8+random()*3.33
      place(u,h,v,angle)
      if(i<trees)tree(0,-.14,0,w+3)
      else{
        add(S,0,.04,0,w,w*.41,w*.73,0x65723c)
        add(S,w*.2,w*.14,.21,w*.67,w*.34,w*.47,i%6?0x85853e:0xb7963e,.46)
      }
    }
    if(x===-1425||x===-1718||x===-2249)finish('Serantes • Pastizales')
  }
  // Rough stone markers outside the bends and at the main junctions.
  for(const [x,z] of [[-957,-1761],[-1080,-1837],[-1209,-1927],[-1225,-2045],
    [-1303,-1958],[-1427,-1851],[-1490,-1882],[-1547,-1993],[-1747,-2113],
    [-1663,-2267],[-1701,-2307],[-1762,-2395],[-1907,-2497],[-2078,-2647],
    [-2198,-2715],[-2222,-2842],[-2216,-2923],[-2283,-3031]]){
    if(nearTrail(x,z,.8))continue
    place(x,ground(x,z),z,random()*PI)
    add(rock(.49,1,.4,true),0,.21,0,.49,1,.4,0xb8aa90,0,.09)
  }
  finish('Serantes • Mojones')
}
