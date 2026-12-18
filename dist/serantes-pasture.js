import * as T from './three.js'
import {movingParts} from './motion.js'
import {magazinePoint} from './serantes-plan.js'
const {sin,cos,atan2,hypot}=Math

// A small group grazing on the level strip west of the powder store.
// Each animal keeps four fixed footholds while it shifts its weight.
export function pasture({scene,ground,place,add,finish}){
  const round=new T.IcosahedronGeometry(.5,1)
  const ponies=[
    [-16,10.5,.37,0xa95630,1],[-18,7.1,2.26,0x77422f,.84],
    [-22,.2,2.02,0x984527,1],[-14,-3.7,1.35,0x64392a,.99],
    [-22.1,12.8,-.75,0xb46a39,.98]
  ].map(([u,v,yaw,coat,size])=>{
    const [x,z]=magazinePoint(u,v),y=ground(x,z)
    const legs=[]
    for(const t of [-1,1])for(const s of [-1,1]){
      const a=t*.56+s*(t>0?.11:.052),b=s*.205
      const foot=ground(x+size*(a*cos(yaw)+b*sin(yaw)),z+size*(b*cos(yaw)-a*sin(yaw)))
      legs.push([t,s,a,b,(foot-y)/size])
    }
    return {x,y,z,yaw,coat,size,legs}
  })
  // Low tufts in the grazed sward. Each clump is one small instanced fan.
  const blades=[],tuft=new T.BufferGeometry()
  for(let i=0;i<7;i++){
    const x=.12*sin(i*7),z=.12*cos(i*7),h=.14+.09*sin(i*5)
    blades.push(x-.014,0,z,x+.014,0,z,x*1.7,h,z*1.7,
      x,0,z-.016,x,0,z+.016,x*1.7,h,z*1.7)
  }
  tuft.setAttribute('position',new T.Float32BufferAttribute(blades,3))
  tuft.computeVertexNormals()
  for(let j=0;j<310;j++){
    const [x,z]=magazinePoint(-20+8*sin(3.16*j),4+10*cos(7*j))
    place(x,ground(x,z),z,j*.38)
    add(tuft,0,0,0,1,j%7?.68:1.12,1,j%5?0x84913e:0xb2a45e)
  }
  finish('El Mazo • Hierba')
  movingParts(scene,'El Mazo • Caballos en el pasto',(time,{add,place,b})=>{
    function oval(...args){add(round,...args)}
    function link(x,y,u,v,z,w,d,color){
      oval((x+u)/2,(y+v)/2,z,hypot(x-u,y-v)+.07,w,d,color,0,atan2(v-y,u-x))
    }
    for(const [i,{x,y,z,yaw,coat,size,legs}] of ponies.entries()){
      place(x,y,z,yaw,0,size)
      const phase=i*1.793+time*(.58+i*.024)
      const dark=0x382722,tail=i===4?0x704129:dark
      const forward=.036*sin(phase*1.1)
      oval(forward,1,0,1.68,.755,.65,coat)
      oval(-.54+forward,1.06,0,.77,.78,.74,coat)
      oval(.48+forward,1.07,0,.66,.71,.65,coat)
      for(const [t,s,a,d,foot] of legs){
        const hip=t*.52+forward,jointX=t>0?a+.024:a-.093
        const jointY=t>0?.52:.47
        oval(hip,.883,d,.45,.73,.29,coat,0,t>0?-.18:.24)
        link(hip-t*.083,.68,jointX,jointY,d,.148,.153,coat)
        link(jointX,jointY,a,.128+foot,d,.11,.102,dark)
        oval(a,foot+.14,d,.13,.141,.13,i===1&&s>0?0xf2e1be:dark)
        b(a+.016,foot+.046,d,.158,.105,.133,0x271e1b,0,-.05)
      }
      // Lift the muzzle periodically and flick both ears independently.
      const lift=((1+sin(phase))*.5)**4
      const angle=-.87+1.56*lift+.022*sin(6*phase)
      const nx=.58+forward,ny=1.245,hx=nx+.83*cos(angle),hy=ny+.83*sin(angle)
      link(nx,ny,hx,hy,0,.46,.45,coat)
      link(nx-.11*sin(angle),ny+.186,hx-.16*sin(angle),hy+.13,0,.128,.16,tail)
      const jaw=-1.22+.5*lift+.044*cos(7*phase)
      const mx=hx+.496*cos(jaw),my=hy+.496*sin(jaw)
      oval(hx,hy,0,.385,.41,.35,coat)
      link(hx,hy,mx,my,0,.29,.28,coat)
      oval(mx,my,0,.25,.205,.25,0x50362d,0,jaw)
      for(const s of [-1,1]){
        oval(hx+.1,hy-.046,s*.157,.066,.065,.04,0x151215)
        oval(mx+.067,my+.018,s*.094,.052,.046,.027,dark)
        oval(hx-.028,hy+.211,.098*s,.083,.252,.075,coat,0,.13*cos(phase*3+s),.32*s)
      }
      const swing=.43*sin(3*phase+.54*sin(phase))*(.7+.26*cos(phase))
      oval(-.92+forward,.836,-.42*sin(swing),.174,1.006,.156,tail,0,-.19,swing)
    }
  })
}
