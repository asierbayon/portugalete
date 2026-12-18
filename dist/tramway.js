// A continuous metre-scale alignment from the Bilbao road through El
// Cristo to the plaza in Santurce. The two cars keep to the same single
// track except at El Cambio and the corresponding passing place in Azeta.
import * as T from './three.js'
import {spine} from './azeta.js'
import {tramRoad} from './santurce-streets.js'
import {fixedParts} from './motion.js'
import {tram,tramSpec} from './traffic.js'

const {cos,sin,atan2,hypot,min,max,abs}=Math
const iron=0x324344,cap=0xb69b66
const via=[...spine.slice(1).reverse(),...tramRoad]
const mix=([x,z],[X,Z],t)=>[x+(X-x)*t,z+(Z-z)*t]
const length=([x,z],[X,Z])=>hypot(X-x,Z-z)
const loop=242
const {speed,pause,ramp,buffer,wireHeight,gauge}=tramSpec
// Round off each change in direction with a tangent arc rather than
// pivoting the whole tram on top of a street corner.
function centreline(){
  const points=[via[0]]
  function straight(p){
    const from=points.at(-1),n=Math.ceil(length(from,p)/1.14)
    for(let k=1;k<=n;k++)points.push(mix(from,p,k/n))
  }
  for(let i=1;i<via.length-1;i++){
    const v=via[i],a=via[i-1],b=via[i+1]
    const cut=min(7.8,.38*length(a,v),.38*length(v,b))
    const p=mix(v,a,cut/length(v,a)),q=mix(v,b,cut/length(v,b))
    straight(p)
    for(let k=1;k<=16;k++){
      const t=k/16
      points.push(mix(mix(p,v,t),mix(v,q,t),t))
    }
  }
  straight(via.at(-1))
  return points
}

// Both routes use the same distance scale. In particular, unequal lengths
// through the switches cannot accumulate a timing error over repeated trips.
function alignment(surface){
  const positions=centreline()
  let distance=0
  const centre=positions.map(([x,z],i)=>{
    const [u,v]=positions[max(i-1,0)],[X,Z]=positions[min(i+1,positions.length-1)]
    if(i)distance+=hypot(x-u,z-v)
    const a=atan2(X-u,Z-v)
    return {x,z,d:distance,c:cos(a),s:sin(a)}
  })
  function section(side){
    const plan=centre.map(({x,z,d,c,s})=>{
      const separation=abs(min(d,distance-d)-loop)
      const u=min(1,max(0,(34-separation)/23))
      const shift=side*1.44*u*u*(3-2*u)
      return [x+c*shift,z-s*shift]
    })
    return plan.map(([x,z],i)=>{
      const [u,v]=plan[max(i-1,0)],[X,Z]=plan[min(i+1,plan.length-1)]
      const a=atan2(X-u,Z-v),c=cos(a),s=sin(a),d=centre[i].d
      const point=w=>[x+c*w,z-s*w]
      const at=w=>{
        const [x,z]=point(w)
        return [x,surface(x,z)+.043,z]
      }
      const left=at(-gauge/2),right=at(gauge/2)
      const y=(left[1]+right[1])/2
      return {x,y,z,d,c,s,left,right}
    })
  }
  const run=distance-2*buffer
  const half=run/speed+pause+ramp
  // Each encounter is halfway through the time between departures,
  // accounting for the half-ramp lost reaching full speed and the layover.
  const shift=2*(loop-buffer)/speed+ramp+pause
  return {routes:[section(1),section(-1)],distance,half,shift}
}

export function tramway(scene,register,surface){
  const {routes,distance,half,shift}=alignment(surface)
  const positions=[],colors=[]
  const steel=new T.Color(0x45433d),shine=new T.Color(0xadb5ae),wire=new T.Color(iron)
  function strip(a,b,c,d,color){
    for(const v of [a,b,c,a,c,d]){
      positions.push(...v)
      colors.push(color.r,color.g,color.b)
    }
  }
  function shifted([x,y,z],p,u,h=0){return [x+p.c*u,y+h,z-p.s*u]}
  for(const [n,path] of routes.entries()){
    for(let i=1;i<path.length;i++){
      const p=path[i-1],q=path[i]
      if(n&&min(abs(p.d-loop),abs(distance-loop-p.d),abs(q.d-loop),abs(distance-loop-q.d))>=34)continue
      for(const rail of ['left','right']){
        const a=p[rail],b=q[rail]
        strip(shifted(a,p,-.089),shifted(b,q,-.089),shifted(b,q,.089),shifted(a,p,.089),steel)
        strip(shifted(a,p,-.068,.009),shifted(b,q,-.068,.009),shifted(b,q,-.014,.009),shifted(a,p,-.014,.009),shine)
      }
      // Crossed ribbons keep the thin overhead contact wire visible
      // from below, overhead and side-on without any gaps in the bends.
      const a=[p.x,p.y+wireHeight,p.z],b=[q.x,q.y+wireHeight,q.z]
      strip(shifted(a,p,-.027),shifted(b,q,-.027),shifted(b,q,.027),shifted(a,p,.027),wire)
      strip(shifted(a,p,0,-.027),shifted(b,q,0,-.027),shifted(b,q,0,.027),shifted(a,p,0,.027),wire)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const rails=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  rails.name='Bilbao–Santurce • carriles y línea aérea'
  rails.receiveShadow=true
  scene.add(rails)
  fixedParts(scene,'Bilbao–Santurce • postes',({place,add,disk,b})=>{
    let next=2
    const route=routes[0]
    for(const [i,p] of route.entries()){
      if(p.d<next&&i<route.length-1)continue
      if(p.d>distance-14&&i<route.length-1)continue
      next=p.d+26
      const q=routes[1][i]
      const x=(p.x+q.x)/2,z=(p.z+q.z)/2
      const gap=hypot(p.x-q.x,p.z-q.z)/2
      const a=atan2(p.s+q.s,p.c+q.c)
      const side=z>388?-1:1
      const width=z>388?4.35:z< -747?3.53:z>=178&&z<=220?2.06:2.99
      const u=x+side*width*cos(a),v=z-side*width*sin(a)
      const h=surface(u,v),top=(p.y+q.y)/2+wireHeight+.43-h
      place(u,h,v,a)
      add(disk,0,top*.5,0,.159,top+.91,.159,iron)
      add(disk,0,.48,0,.33,1.14,.33,iron)
      for(const y of [1.05,top-.68,top+.24])add(disk,0,y,0,.233,.1,.233,cap)
      b(-side*(width+gap)/2,top,0,width+gap+.66,.124,.13,iron)
      b(-side*.74,top-.55,0,1.88,.079,.091,iron,0,-side*.62)
      for(const offset of gap?[gap,-gap]:[0]){
        add(disk,-side*width+offset,top-.194,0,.174,.39,.174,cap)
        b(-side*width+offset,top-.4,0,.36,.077,.11,iron)
      }
      register(u,v,.21,.21,h+top+.51)
    }
  })
  // Start just before the two cars meet at the Santurce passing place.
  const trams=routes.map((line,i)=>tram(scene,register,line,half+(i-.5)*shift-4,i))
  return {trams,routes,half,shift}
}
