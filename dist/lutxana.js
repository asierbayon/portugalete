import * as T from './three.js'
import {barakaldoBank,desiertoTrack} from './barakaldo-plan.js'
import {collier} from './collier.js'
import {walkway} from './walkway.js'
import {walker,outfit} from './people.js'

const {PI,sin,cos,hypot,atan2}=Math
const sides=[-1,1],wood=0x654230,oak=0x98633e,tar=0x432f26,iron=0x343b3e,
  rim=0x756b5a,rust=0xa4492d,stone=0xaf9c83
// BOE-A-2023-8036, ETRS89 30N. No. 5's shore end (502162,4793231)
// projects to (956,4851). Fit the bank to this surviving abutment
// and use the 1877 spacing, before the 1918 changes to the middle pair.
const z0=4851,x0=barakaldoBank(z0),a=atan2(barakaldoBank(5376)-barakaldoBank(4800),5376-4800)
const step=95.4,c=cos(a),s=sin(a)
const point=(u,v)=>[x0+u*c+v*s,z0-u*s+v*c]
function stop(id,name,u,v,r,text,[U,h,V,pitch],label,url){
  const [x,z]=point(u,v),[X,Z]=point(U,V)
  return [name,x,z,r,text,[X,h,Z,atan2(x-X,Z-z),pitch],label,url,id]
}

export const lutxanaPoints=[
  stop('lutxana','Lutxana · Los cinco cargaderos de la Orconera',12,step,37,
    'Sigue la hilera de embarcaderos de madera. La Orconera los inauguró en diciembre de 1877, el mismo día que su ferrocarril minero. Entre un cargadero y el siguiente hay 95,4 metros. El trazado de las vías en tierra es aproximado.',
    [65,42,-39,-.21],'Los cargaderos y el ferrocarril · K Barakaldo (PDF)','https://ezagutubarakaldo.barakaldo.eus/wp-content/uploads/2021/02/HERANDEZ-Antonio-El-cargadero-de-La-Orconera-Iron-Ore.pdf#page=4'),
  stop('vertedera','El castillete y la vertedera',24,3*step,15,
    'Busca el embudo suspendido sobre la escotilla del vapor. Las poleas del castillete permitían levantar el tramo móvil para dar paso al barco. Durante la carga se podía acortar el tubo a medida que subía el mineral en la bodega.',
    [50,19,3*step+29,-.21],'El mecanismo de carga · Inventario del BOE','https://boe.es/diario_boe/txt.php?id=BOE-A-2023-8036&lang=es')
]

// One-metre mine wagons. The upper platform carries two tracks, with a
// sheltered towpath underneath. See Hernández Almaraz, K Barakaldo 3,
// pp. 96–98 (1885 yard and 1894 river views, after the 1884 refit).
function loaders(kit){
  const {scene,add,b,place,offset,obstacle,cylinder,rock,finish}=kit
  const disk=new T.CylinderGeometry(.5,.5,1,12)
  const funnel=new T.CylinderGeometry(.5,.19,1,10)
  const ore=new T.IcosahedronGeometry(.5)
  const perches=scene.userData.perches??=[]
  const road=walkway(scene,'Lutxana • Camino de sirga',new T.MeshLambertMaterial({map:kit.cutStone.map,color:stone}))
  const deck=walkway(scene,'Lutxana • Planchadas',new T.MeshLambertMaterial({color:oak}))
  function paving(mesh,x1,x2,z1,z2,y){
    function p(u,v){const [x,z]=point(u,v);return [x,y,z,u/7,v/7]}
    mesh.quad(p(x1,z1),p(x1,z2),p(x2,z2),p(x2,z1))
  }
  function block(u,v,w,d,h,under=0){obstacle(...point(u,v),w,d,h,a,under)}
  function stonework(x,y,z,w,h,d){
    add(rock(w,h,d),x,y,z,w,h,d,stone)
  }
  place(x0,0,z0,a)
  const end=step*4+41.2
  paving(road,-20,0,-41.2,end,5.18)
  stonework(-10,1.15,step*2,20,8,464)
  b(-.53,4.91,step*2,1.12,.52,464,0xd1bb97)
  block(-10,step*2,20,464,5.18)
  for(let i=0;i<5;i++){
    const v=i*step,[x,z]=point(0,v)
    place(x,0,z,a)
    // Stepped ashlar approaches stop short of the towpath.
    stonework(-45,6,0,74,10.6,8.2)
    block(-45,v,74,8.2,11.36)
    paving(deck,-82,21.5,v-4.1,v+4.1,11.36)
    b(6.75,11.14,0,29.5,.4,8.2,wood)
    block(6.75,v,29.5,8.2,11.36,10.54)
    b(10.75,4.92,0,21.5,.5,8.2,oak)
    paving(road,0,21.5,v-4.1,v+4.1,5.18)
    block(10.75,v,21.5,8.2,5.18,4.65)
    for(let j=0;j<=4;j++){
      const u=.4+5.1*j
      b(u,10.74,0,.39,.45,8.4,tar)
      for(const k of sides){
        for(const t of [1.32,3.8])b(u,4.1,t*k,.31,13.4,.31,tar)
        b(u,2.14,0,.21,.23,9.13,wood,0,0,k*.583)
        if(j<4)for(const y of [2.14,7.99])for(const t of sides)
          b(u+2.55,y,3.79*k+.075*t,.18,7.45,.15,wood,0,t*.752)
        b(u,11.8,3.93*k,.13,1.13,.14,wood)
      }
      block(u,v,.38,8,4.65)
    }
    for(const k of sides){
      b(6.75,10.73,3.6*k,29.5,.45,.32,tar)
      b(10.62,12.33,3.93*k,20.72,.13,.14,oak)
      block(10.62,v+3.83*k,20.8,.34,12.4,5.18)
      const lane=1.48*k
      for(const t of sides)b(-30.4,11.46,lane+t*.5,103.2,.2,.11,iron)
      for(let j=0;j<4;j++){
        const u=(k<0?15:-8)-3.13*j-i*.83
        b(u,12.12,lane,2.92,.22,1.69,tar)
        for(const t of sides){
          b(u,12.68,lane+t*.81,2.75,.97,.11,k<0?rust:wood)
          b(u+t*1.35,12.68,lane,.12,.97,1.63,oak)
          for(const q of sides){
            add(disk,u+.91*q,11.82,lane+t*.5,.53,.13,.53,iron,0,0,PI/2)
            b(u+q,12.68,lane+t*.88,.12,1.05,.08,iron)
          }
        }
        if(k<0)add(ore,u,13.08,lane,2.85,.94,1.72,j%2?0x733727:0x833e28)
        block(u,v+lane,2.93,1.8,k<0?13.5:13.21,11.36)
      }
      // Wooden headframe, sheaves and the two stays of the hinged arm.
      const t=3.19*k
      b(20.8,14.54,t,.41,7.22,.41,wood)
      b(18.47,14.51,t,.34,7.94,.34,oak,0,-.624)
      add(disk,20.8,17.92,t,1.03,.54,1.03,iron,0,0,PI/2)
      add(disk,20.8,17.92,t,.43,.57,.43,rim,0,0,PI/2)
      b(23.95,14.97,t,9.27,.086,.086,iron,0,-.823)
      b(24.28,11.52,t,7.15,.42,.26,tar)
      block(18.7,v+t,5,.44,18.43,11.36)
      block(24.2,v+t,7,.3,18.05,11.24)
    }
    b(20.8,17.43,0,.45,.43,6.8,tar)
    block(20.8,v,.46,6.85,17.67,17.2)
    b(24.42,11.18,0,6.3,.33,6.68,wood)
    b(27.5,11.47,0,.34,.45,6.68,iron)
    add(funnel,27.5,10.43,0,3.21,2.31,3.21,rust)
    cylinder(27.5,11.58,0,2.96,.07,tar)
    cylinder(27.5,8.15,0,1.22,2.4,iron)
    cylinder(27.5,7.04,0,1.43,.31,rim)
    if(i===3)cylinder(27.5,5.06,0,.99,4,iron)
    block(24.7,v,7.5,6.68,11.88,10.96)
    block(27.5,v,3.21,3.21,11.61,i===3?3:6.87)
    for(const k of sides){
      const U=21.5,V=9*k
      b(U,4.82,V,1.33,.62,10,oak)
      block(U,v+V,1.34,10,5.14)
      for(let j=0;j<=3;j++){
        const m=k*(4.15+3.18*j)
        b(U,1.45,m,.48,8.56,.53,tar)
        cylinder(U,5.76,m,.57,.16,iron)
      }
    }
    const [X,Z]=point(20.8,v)
    perches.push({x:X,y:17.65,z:Z})
    offset(18.45,11.36,.1,PI/2)
    walker({add,b,disk},{...outfit(i+2),hat:iron,coat:i%2?0xd4b283:0x607786,skin:0xc38d66,workshirt:true},0,0,0,.18,0)
    block(18.45,v+.1,.64,.64,13.19,11.36)
    if(i===3){
      // Turn the shared steamer downriver and position its open hold under the spout.
      const hold=collier(kit,{x,z,a:a+PI,lip:19.2})
      place(hold.x,0,hold.z,a)
      for(let j=-2;j<=2;j++)for(const k of sides)
        add(ore,1.33*k,1.23,j*1.73,4,2.94-.33*Math.abs(j),3.35,j%2?0x783322:0x99432c)
    }
  }
  road.finish()
  deck.finish().userData.underside=10.54
  finish('Lutxana • Cargaderos de la Orconera')
}

// Broad-gauge passenger line, separate from the mineral railway. Match
// Desierto's single model track and fan out to both Alzola bridge tracks.
// The bend is fitted to the terrain, not a surveyed railway alignment.
function railway({scene,place,b,finish}){
  const end=110-146*Math.tan(-.15)
  const curve=new T.CubicBezierCurve3(...[
    [desiertoTrack(5150),5150],[desiertoTrack(5476),5476],
    [end-60*Math.tan(-.15),5525],[end,5585]
  ].map(([x,z])=>new T.Vector3(x,0,z)))
  const path=walkway(scene,'Lutxana • Terraplén',new T.MeshLambertMaterial({color:0x897a68}))
  const count=90
  function section(i){
    const t=i/count,p=curve.getPointAt(t),n=curve.getTangentAt(t)
    const f=Math.min(1,Math.max(0,(t-.41)/.16)),split=f*f*(3-2*f)
    const y=5.3125+.3875*t+.53*sin(PI*t)+.47*Math.max(0,Math.min(1,(t-.78)*7,(1-t)*26))
    const at=u=>[p.x+u*n.z,y,p.z-u*n.x]
    return {at,split}
  }
  function beam([x,y,z],[X,Y,Z],w,h,lift,color){
    const d=hypot(X-x,Z-z)
    place((x+X)/2,(y+Y)/2+lift,(z+Z)/2,atan2(X-x,Z-z))
    b(0,0,0,w,h,hypot(d,Y-y)+.065,color,0,0,-atan2(Y-y,d))
  }
  let prev=section(0)
  for(let i=1;i<=count;i++){
    const next=section(i),r=prev.split*2.52,R=next.split*2.52
    const width=2.35+r,W=2.35+R
    path.quad(prev.at(-width),next.at(-W),next.at(W),prev.at(width))
    beam(prev.at(0),next.at(0),width+W,4.2,-2.116,0x897a68)
    for(const k of sides){
      if(k<0&&R===0)continue
      for(const q of sides)beam(prev.at(k*r+q*.835),next.at(k*R+q*.835),.13,.155,.223,iron)
    }
    const [x,y,z]=prev.at(0),[X,Y,Z]=next.at(0)
    place((x+X)/2,(y+Y)/2,(z+Z)/2,atan2(X-x,Z-z))
    for(let j=-2;j<=2;j++){
      const v=hypot(X-x,Z-z)*j/5,u=(r+R)/2
      if(u<1.38)b(0,.075+(Y-y)*j/5,v,2.75+2*u,.15,.25,wood)
      else for(const k of sides)b(k*u,.075+(Y-y)*j/5,v,2.75,.15,.25,wood)
    }
    prev=next
  }
  path.finish()
  finish('Lutxana • Vías hacia el Cadagua')
}

export function buildLutxana(kit){
  loaders(kit)
  railway(kit)
}
