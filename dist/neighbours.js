import * as T from './three.js'
import {fixedParts,movingParts,movingObstacle,shuttle} from './motion.js'
import {villager,round} from './market.js'
import {walker} from './people.js'
const {sin,cos,PI}=Math
const oak=0x804d30,iron=0x353532,brass=0xd49949,white=0xead6b7
const wheel=new T.TorusGeometry(.46,.052,5,18)
const kids=[villager(1,false),villager(2,true)]
const workers=[3,4].map(i=>({...villager(i,false),workshirt:true,coat:white}))

function cart(scene,surface,obstacle){
  const move=movingObstacle(obstacle,2.1,5.7)
  movingParts(scene,'Muelle Nuevo • carro',(t,p)=>{
    const {b,add,place,disk}=p
    const {distance,pace,turn,travelled}=shuttle(t+9,108,1.72,6,1.4)
    const z=-144+distance,x=-95,y=surface(x,z),step=travelled*4.8
    place(x,y,z,turn)
    move(x,z,y+2.42,turn)
    const hide=0x864831
    add(round,0,1.26,1.2,.84,.96,1.94,hide)
    add(round,0,1.73,1.97,.53,1.3,.67,hide,0,0,.53)
    add(round,0,2.09,2.29,.435,.53,.86,hide,0,0,.43)
    add(round,0,1.91,2.6,.39,.35,.41,iron)
    b(0,1.92,1.88,.2,.96,.16,iron,0,0,.56)
    b(0,1.08,.22,.155,1,.21,iron,0,0,.22)
    for(const s of [-1,1]){
      b(.137*s,2.35,2.11,.086,.24,.09,hide,0,-.18*s)
      add(round,s*.19,2.175,2.34,.05,.06,.065,iron)
      for(const k of [-1,1]){
        const a=step+(s===k?PI:0),h=.19*Math.max(0,sin(a))*pace,d=.32*cos(a)*pace
        b(s*.224,.62+h/2,1.23+.54*k+d/2,.165,1.12-h,.204,hide,0,0,-d)
        b(s*.224,.083+h,1.26+.54*k+d,.19,.16,.253,iron)
      }
      b(s*.48,1.02,.66,.065,.075,2.37,oak)
      b(s*.42,1.24,1.48,.048,.52,.106,iron)
      b(s*.67,.95,-1.39,.12,.73,2.17,oak)
      add(wheel,s*.79,.525,-1.43,1,1,1,iron,PI/2)
      for(let j=0;j<6;j++)b(s*.79,.525,-1.43,.063,.92,.048,oak,0,0,j*PI/6+travelled/.525)
      add(disk,s*.8,.525,-1.43,.19,.21,.19,brass,0,PI/2)
    }
    b(0,.61,-1.39,1.47,.2,2.22,oak)
    b(0,.93,-2.43,1.38,.64,.11,oak)
    for(const k of [-1,1])add(disk,k*.31,1.05,-1.85,.58,.76,.58,0xbd8750)
    place(x-.66*sin(turn),y+.7,z-.66*cos(turn),turn,0,.86)
    walker(p,workers[0],0,0,0,.2*sin(t),.16)
  })
}

export function neighbours(scene,surface,obstacle){
  cart(scene,surface,obstacle)
  const fx=-110,fz=144,fy=surface(fx,fz)
  obstacle(fx,fz,2.35,2.6,fy+2.1)
  fixedParts(scene,'Solar • fuente',({add,disk,b,place})=>{
    place(fx,fy,fz)
    add(disk,0,.011,0,3.46,.021,3.29,0x987f68)
    add(disk,0,.19,0,2.11,.38,2.11,0xb9a48b)
    add(disk,0,.411,0,2.22,.11,2.22,white)
    add(disk,0,.469,0,1.88,.018,1.88,0x598881)
    add(disk,0,1.16,0,.37,1.52,.37,0x33544c)
    for(const h of [.55,1.68,1.86])add(disk,0,h,0,.53,.119,.53,brass)
    add(round,0,2.04,0,.35,.37,.35,0x355149)
    for(const side of [-1,1]){
      b(-side*.245,1.46,.42*side,.095,.095,.91,brass)
      b(-side*.245,1.415,.83*side,.1,.18,.1,brass)
    }
  })
  const women=[villager(4,true),villager(5,true)]
  movingParts(scene,'Solar • agua y juegos',painter)
  function painter(t,p){
    const {place,add,disk,b}=p
    for(let j=0;j<2;j++){
      const s=j?1:-1,q=t*1.15+j*PI
      place(fx,fy,fz+1.39*s,j?PI:0)
      walker(p,women[j],0,0,0,.3*sin(q),0,{
        reach:.88+.16*cos(q),bend:1.78,
        hold({add,disk},u,h,v){
          add(round,u,h-.114,v+.057,.319,.362,.31,0xab582e)
          add(disk,u,h+.065,v+.057,.18,.105,.18,0xc07c53)
        }
      })
      for(let k=0;k<10;k++){
        const u=(k/10+t*2.6)%1
        add(round,.245,1.36-.186*u*u,.56,.04,.046+.024*u,.04,0xaed8cd)
      }
      const x=-109+s*2.67
      place(x,surface(x,104),104,-s*PI/2,0,.67)
      walker(p,kids[j],0,0,0,0,.4*cos(t*PI+j*PI))
    }
    const u=t%2,v=u<1?u:2-u
    place(-111.38+v*4.76,surface(-109,104),104)
    add(round,0,.73+v*(1-v)*5,0,.23,.23,.23,0x9d4032)
    b(0,.73+v*(1-v)*5,0,.22,.037,.22,white,0,t*4)
  }

  // Mend a suspended mesh at one end of the bench and sort the catch at the other.
  const x=-85,z=-109,y=surface(x,z)
  obstacle(x,z,1.8,3.6,y+1.86)
  fixedParts(scene,'Muelle • redes',({place,add,b})=>{
    place(x,y,z,PI/2)
    b(0,.75,0,3.58,.13,.94,oak)
    for(const s of [-1,1])b(1.53*s,.39,0,.14,.78,.81,oak)
    for(const s of [-1,1])b(-.84+s*.77,1.12,0,.05,.81,.05,oak)
    for(let i=0;i<13;i++)b(-1.61+i*.127,1.155,0,.012,.68,.012,iron)
    for(let i=0;i<6;i++)b(-.84,.84+i*.13,0,1.54,.014,.014,iron)
    for(let i=0;i<7;i++){
      add(round,.37+i*.19,.873,.09,.135,.115,.45,0x9aacb1)
      b(.37+i*.19,.87,.32,.126,.035,.108,0x526067)
    }
    for(const s of [-1,1])b(1.3,.92,s*.37,.73,.22,.04,0xb7804c)
  })
  movingParts(scene,'Muelle • pescadores',(t,p)=>{
    for(let j=0;j<2;j++){
      const q=sin(t*(j?2:3)),z0=z+(j?-.93:.96)
      p.place(x-.59,y,z0,PI/2+.31*q)
      walker(p,workers[j],0,0,0,.19*q,0,{reach:1.1+.33*q,bend:j?1.18:1.67,
        hold({add,b},u,h,v){
          if(j)add(round,u,h,v+.03,.14,.11,.44,0x829498)
          else b(u,h,v+.04,.033,.03,.24,brass,0,0,q)
        }})
    }
  })
}
