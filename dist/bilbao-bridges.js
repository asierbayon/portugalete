import * as T from './three.js'
import {pavement} from './bilbao-quays.js'
import {walkway} from './walkway.js'
import {viewParts} from './motion.js'
import {walker} from './people.js'
import {villager} from './market.js'

const {PI,sin,cos,hypot,atan2,abs,ceil}=Math
const limestone=0xd1bb93,keystone=0xb19a79,iron=0x30403a,oak=0x895430
// Arenal is still the 1878 masonry bridge with a stone balustrade.
// The widening approved in the 1890s did not begin until 1903.
// Lengths match the reconstructed channel; u runs towards the old town.
export const crossings=[
  {x:2180,z:9950,a:-.925,r:38,w:12.4,spans:3,rise:2.2},
  {x:1937,z:10140,a:-.728,r:33,w:10,spans:2,rise:1.75},
  {x:1872,z:10335,a:.149,r:29,w:4,spans:1,rise:1.18,metal:true},
  {x:1960,z:10578,a:.626,r:29,w:10.5,spans:2,rise:2.14}
]
export function bridgePoint({x,z,a},u,v=0){
  return [x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]
}
function stop(i,id,name,text,u,v,y,label,url){
  const site=crossings[i],[x,z]=bridgePoint(site,u,v)
  return [name,site.x,site.z,16,text,[x,y,z,atan2(site.x-x,z-site.z),atan2(5.1-y,hypot(u,v))],label,url,id]
}
export const bridgePoints=[
  stop(0,'puente-arenal','Puente del Arenal','Cuenta los tres arcos rebajados del puente de 1878. Los peatones se asoman a una balaustrada de piedra. En 1903 empezaron las obras para ensanchar el paso con nuevos arcos de hierro a los lados.',-12,-77,16,
    'El puente antes de la ampliación · Iñaki Uriarte (PDF)','https://www.bilbao.eus/bld/bitstream/handle/123456789/18908/pag44.pdf'),
  stop(1,'merced','Puente de la Merced','Dos arcos de piedra y ladrillo se encuentran sobre la pila del centro. Aguas abajo se abre el muelle de la Naja. La calle de la Merced queda al otro extremo del tablero.',4,59,14,
    'Calle, puente y muelle de la Merced · Periódico Bilbao (PDF)','https://www.bilbao.eus/bld/bitstream/handle/123456789/27843/23.pdf?sequence=1'),
  stop(2,'san-francisco','Pasarela de San Francisco','Asómate a la barandilla de hierro y sigue el arco de una orilla a otra. La pasarela de Pablo de Alzola salvaba 43 metros en un solo vano. Aquí se ha alargado para alcanzar los dos muelles.',7,-41,10,
    'La maqueta del puente · Museo Virtual del CEDEX','https://museovirtual.cedex.es/detalle-maqueta-cedex.html?id=32'),
  stop(3,'puente-san-anton','Puente de San Antón','El nuevo puente se inauguró el día de Navidad de 1877, aguas arriba del paso medieval. Mira hacia la torre de San Antón para ver detrás del templo las cubiertas del mercado.',-10,52,13,
    'San Antón y el mercado · Fotografía de Eulalia Abaitua','https://museotik.euskadi.eus/autoria-abaitua-allende-salazar-eulalia/titulo-iglesia-y-puente-de-san-anton-con-el-mercado-de-la-ribera-/objeto-fotografia/museotik-ca-193067/webmus00-contenedor/es/')
]
export const roadHeight=(site,u)=>pavement+.023+site.rise*Math.max(0,1-(u/(site.r+10))**2)

export function buildBridges({scene,place,b,add,rock,cylinder,finish,cutStone,obstacle}){
  const sides=[-1,1],lantern=new T.CylinderGeometry(.5,.32,1,6)
  const rail=new T.CylinderGeometry(.5,.5,1,8)
  const people=[]
  for(const [index,site] of crossings.entries()){
    const {x,z,a,r,w,spans,metal}=site
    const deck=walkway(scene,'Bilbao • '+bridgePoints[index][0],new T.MeshLambertMaterial({
      map:cutStone.map,color:metal?0xa57446:0xbda381,side:T.DoubleSide
    }))
    const top=u=>roadHeight(site,u)
    const point=(u,v)=>{const [x,z]=bridgePoint(site,u,v);return [x,top(u),z,u/4,v/5]}
    const solid=(u,v,width,depth,height,under=0)=>obstacle(...bridgePoint(site,u,v),width,depth,height,a,under)
    const perch=(u,v,y)=>{const [x,z]=bridgePoint(site,u,v);scene.userData.perches.push({x,y,z})}
    place(x,0,z,a)
    const length=r+10
    // Continuous walk surface. Each strip has a matching underside to
    // constrain ascent under the arch without blocking swimmers at low tide.
    for(let i=-length;i<length;i++){
      const u=i+.5,y=top(u),slope=atan2(top(i+1)-top(i),1)
      deck.quad(point(i,-w/2),point(i,w/2),point(i+1,w/2),point(i+1,-w/2))
      b(u,y-.23,0,1.016,.42,w,metal?oak:keystone,0,slope)
      for(const s of sides){
        const edge=s*(w/2-.095),c=metal?iron:limestone
        b(u,y+.96,edge,1.018,.133,.255,c,0,slope)
        b(u,y+.093,edge,1.014,.158,.29,c,0,slope)
        for(const t of [-.25,.25]){
          const height=top(u+t)+.506
          add(rail,u+t,height,edge,metal?.057:.124,.84,metal?.057:.124,c)
          if(!metal)cylinder(u+t,height-.16,edge,.192,.325,c)
        }
        if(i%4===0)b(i,top(i)+.52,edge,.31,1.11,.34,c)
        if(i%8===0)perch(i,edge,top(i)+1.08)
        if(i%2===0)solid(i+1,edge,2,.17,top(i+1)+1.05,top(i+1)-.37)
      }
    }
    deck.finish().userData.underside=4.91
    const step=2*r/spans
    for(let k=0;k<=spans;k++){
      const u=-r+k*step
      if(k>0&&k<spans){
        const h=top(u)-.4
        add(rock(2.7,h+2,w,true),u,h/2-1,0,2.7,h+2,w,0xa18b70)
        for(const s of sides){
          cylinder(u,1.13,s*w/2,2.74,5.5,keystone)
          cylinder(u,3.98,s*w/2,2.87,.22,limestone)
        }
        solid(u,0,2.77,w+2.7,h)
      }
      for(const side of sides){
        const v=side*(w/2-.09),h=top(u)
        b(u,h+.49,v,.64,1.2,.62,limestone)
        cylinder(u,h+1.32,v,.29,.62,iron)
        cylinder(u,h+2.54,v,.126,2.15,iron)
        add(lantern,u,h+3.89,v,.59,.78,.59,0xffdb94)
        add(lantern,u,h+4.38,v,.15,.26,.73,iron)
        cylinder(u,h+4.57,v,.082,.26,iron)
        for(let l=0;l<6;l++){
          const a=l*PI/3
          b(u+.24*sin(a),h+3.89,v+.24*cos(a),.038,.78,.039,iron)
        }
        solid(u,v,.41,.42,h+4.7,h-.4)
        perch(u,v,h+4.7)
      }
      if(k===spans)continue
      const center=u+step/2,n=ceil(step)
      const curve=t=>top(center)-1-(metal?3.5:3.88)*(t*2/step)**2
      for(let j=0;j<n;j++){
        const d=step/n,t=(j+.5)*d-step/2,l=curve(t-d*.5),h=curve(t+d*.5)
        const X=center+t,soffit=(l+h)*.5,angle=atan2(h-l,d)
        if(!metal){
          const height=top(X)-.32-soffit
          add(rock(1,height,w),X,soffit+height/2,0,d+.014,height,w-.14,0xb7a088)
        }
        for(const s of sides){
          const v=s*(w/2-.04)
          b(X,soffit+.27,v,hypot(d,h-l)+.012,.56,.38,metal?iron:j%2?limestone:keystone,0,angle)
          if(metal){
            const post=top(X)-soffit-.6
            b(X,soffit+.27+post/2,v,.093,post,.136,iron)
            b(X,soffit+.27+post/2,v,hypot(d,post),.065,.09,iron,0,(j%2?1:-1)*atan2(post,d))
          }
        }
        solid(X,0,d,w,top(X),Math.min(h,l))
      }
    }
    for(let i=0;i<(metal?4:12);i++)people.push({site,i,person:villager(i+3*index,i%3===0)})
  }
  finish('Bilbao • Arcos, pretiles y faroles')
  const pose=viewParts(scene,'Bilbao • Viandantes de los puentes',(t,parts)=>{
    for(const {site,i,person} of people){
      const run=2*(site.r+9),at=(t*(1+.051*i)+i*13.47)%(2*run)
      const u=(at>run?2*run-at:at)-run/2
      const [x,z]=bridgePoint(site,u,(i%2?1:-1)*(site.w/2-1.11))
      parts.place(x,roadHeight(site,u),z,site.a+(at>run?-1:1)*PI/2)
      const phase=at*4.9
      walker(parts,person,.022*abs(sin(phase)),.35*sin(phase),.099*cos(phase),.24*sin(phase*.15),.015)
    }
  })
  return (t,camera)=>pose(t,hypot(camera.position.x-2050,camera.position.z-10210)<1050)
}
