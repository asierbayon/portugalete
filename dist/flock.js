import {movingParts} from './motion.js'
import {wash,tide} from './weather.js'
import {round} from './market.js'
const {sin,cos,PI,hypot}=Math

export function perchAt(points,x,y,z){
  let best=null,d=1.22
  for(const p of points){
    if(Math.abs(p.x-x)>d||Math.abs(p.z-z)>d||y<p.y-.02||y>p.y+2.6)continue
    const r=hypot(p.x-x,p.z-z)
    if(r<d){best=p;d=r}
  }
  return best
}

export function flock(scene,state,surface){
  const prints=Array.from({length:44},()=>({until:0}))
  let next=0,step=-1
  movingParts(scene,'El Salto • huellas',(t,{place,b})=>{
    const {pos:{x,z},walking,stride,yaw}=state()
    const foot=Math.floor(2*stride)
    if(walking&&foot!==step&&x< -91&&z< -242&&z> -401&&surface(x,z)<1.3){
      const s=foot%2?.062:-.062,u=x+s*cos(yaw),v=z+s*sin(yaw)
      prints[next]={x:u,z:v,y:surface(u,v),yaw,until:t+32}
      next=(next+1)%prints.length
    }
    step=walking?foot:-1
    for(const p of prints){
      if(p.y<=wash(t))p.until=0
      if(t>=p.until)place(0,-10,0)
      else place(p.x,p.y+.008,p.z,-p.yaw)
      for(const j of [-1,0,1])b(j*.019,0,0,.022,.005,.083,0x81593d,-j*.48)
    }
  })
  // Crumbs on the walk beside the stalls disappear under the bill.
  const crumbs=Array.from({length:30},(_,i)=>({x:-113+cos(i*4)*.45,z:118+sin(i*7)*1.2,back:0}))
  movingParts(scene,'Solar • migas',(t,{place,add})=>{
    const {pos,walking,yaw}=state()
    for(const p of crumbs){
      const y=surface(p.x,p.z)
      if(walking&&Math.abs(t%15-3)<.14&&hypot(pos.x+.43*sin(yaw)-p.x,pos.z-.43*cos(yaw)-p.z)<.22)p.back=t+70
      place(p.x,t<p.back?-8:y+.018,p.z)
      add(round,0,0,0,.064,.045,.061,0xb57533)
    }
  })
  const birds=Array.from({length:12},(_,i)=>({
    x:i<6?-119-i%3*1.1:-85-(i%3)*.88,z:i<6?-322+sin(i*4)*1.6:128+sin(i*3.7)*2,alarm:-20
  }))
  movingParts(scene,'Bandadas • playa y paseo',(t,{place,add,b})=>{
    const {pos,swimming,yaw}=state()
    for(const [i,p] of birds.entries()){
      const y=surface(p.x,p.z)
      if(hypot(pos.x-p.x,pos.z-p.z,pos.y-y)<3.8&&t>p.alarm+7)p.alarm=t-i*.014
      const a=Math.min(1,(t-p.alarm)/7),lift=sin(a*PI),arc=a*2*PI
      place(p.x+4*(1-cos(arc)),Math.max(y,tide(t))+.21+lift*5,p.z-4*sin(arc),-arc+cos(i)*(1-lift))
      add(round,0,0,0,.28,.29,.61,0xefefdd)
      add(round,0,.15,-.23,.2,.22,.21,0xfffef0)
      b(0,.13,-.355,.055,.052,.151,0xe9a22b)
      for(const s of [-1,1]){
        const w=.23+lift*.49,r=sin(t*16+i)*lift
        add(round,s*(.092+cos(r)*w/2*lift),.058+sin(r)*w*.5,.04,w,.086,.45-lift*.24,0x8c939b,0,s*r)
        b(.05*s,-.155,0,.024,.129,.033,0xd79025)
        b(.087*s,.17,-.26,.025,.028,.021,0x282128)
      }
    }
    if(swimming)place(pos.x,tide(t)+.015,pos.z,-yaw)
    else place(0,-10,0)
    for(const s of [-1,1])for(let j=0;j<6;j++){
      const u=(j/6+t*.69)%1
      b(s*(.15+.22*u),0,u*.81,.036*(1-u),.013,.146,0xcce4df,s*.33)
    }
  })
}
