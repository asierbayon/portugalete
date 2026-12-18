import * as T from './three.js'
import {movingParts} from './motion.js'
import {magazinePoint,llanoPoint} from './serantes-plan.js'
const {sin,cos,atan2,hypot}=Math

// Each animal keeps four fixed footholds while it shifts its weight.
export function pasture({scene,ground,place,add,finish}){
  const round=new T.IcosahedronGeometry(.5,1)
  function herd(point,positions,stride,width){
    return positions.map(([u,v,yaw,coat,size=1])=>{
      const [x,z]=point(u,v),y=ground(x,z)
      function height(a,b){
        const foot=ground(x+size*(a*cos(yaw)+b*sin(yaw)),z+size*(b*cos(yaw)-a*sin(yaw)))
        return (foot-y)/size
      }
      const legs=[]
      for(const t of [-1,1])for(const s of [-1,1]){
        const a=stride*(t+s*(t>0?.19:.09)),b=s*width
        legs.push([t,s,a,b,height(a,b)])
      }
      return {x,y,z,yaw,coat,size,legs}
    })
  }
  const ponies=herd(magazinePoint,[
    [-16,10.5,.37,0xa95630],[-18,7.1,2.26,0x77422f,.84],
    [-22,.2,2.02,0x984527],[-14,-3.7,1.35,0x64392a,.99],
    [-22.1,12.8,-.75,0xb46a39,.98]
  ],.56,.205)
  const cattle=herd(llanoPoint,[
    [-18,-2,-.83,0xad6037],[-15,1,2.02,0x543328,1.04],
    [-18.5,2.2,-.46,0x974530],[-16,5.9,-.67,0xb66840,.64],
    [-14,9,-2.77,0x422e28],[-11,12,1.24,0xb16c40,.95]
  ],.59,.23)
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
  function graze(name,animals,draw){
    movingParts(scene,name,(time,{add,place,b})=>{
      function oval(...args){add(round,...args)}
      function link(x,y,u,v,z,w,d,color){
        oval((x+u)/2,(y+v)/2,z,hypot(x-u,y-v)+.07,w,d,color,0,atan2(v-y,u-x))
      }
      for(const [i,animal] of animals.entries()){
        const {x,y,z,yaw,size}=animal
        place(x,y,z,yaw,0,size)
        const phase=i*1.793+time*(.58+i*.024)
        const lift=((1+sin(phase))*.5)**4
        draw(animal,i,phase,lift,oval,link,b)
      }
    })
  }
  graze('El Llano • Vacas',cattle,({coat,legs,size},i,phase,lift,oval,link,b)=>{
    const cream=0xf0e3c8,dark=0x30231e
    const shift=.025*sin(phase)
    oval(shift,.98,0,1.94,.92,.83,cream)
    oval(-.55+shift,1.01,0,.93,.87,.84,coat)
    oval(.49+shift,1.04,0,.82,.81,.77,coat)
    for(const [t,s,a,d,foot] of legs){
      const knee=a-(t<0?.09:0)
      oval(t*.56+shift,.84,d,.46,.72,.34,coat)
      link(t*.56+shift,.8,knee,.45,d,.21,.19,coat)
      link(knee,.47,a,foot+.1,d,.13,.125,cream)
      b(a+.015,foot+.05,d,.16,.11,.137,dark)
    }
    // The poll rises first. The nose follows as the head turns up.
    const angle=-.85+1.17*lift+.028*sin(phase*5)
    const hx=.57+shift+.79*cos(angle),hy=1.17+.79*sin(angle)
    const jaw=-1.22+.6*lift,mx=hx+.42*cos(jaw),my=hy+.42*sin(jaw)
    link(.49,1.1,hx,hy,0,.54,.57,coat)
    oval(hx,hy,0,.47,.46,.49,coat)
    link(hx+.07,hy+.05,mx,my,0,.35,.35,cream)
    oval(mx,my,0,.29,.22,.38,0xc78b77,0,jaw)
    for(const s of [-1,1]){
      oval(-.12+.13*s,1.06,.32*s,.39,.5,.235,coat,0,.4*s)
      oval(hx+.121,hy-.043,s*.204,.069,.075,.046,0x181414)
      oval(mx+.101,my-.022,s*.109,.066,.047,.038,dark)
      oval(hx-.05,hy+.051,s*.29,.15,.113,.31,coat,0,0,.22*sin(4*phase+s))
      if(size>.8){
        oval(hx,hy+.17,s*.24,.097,.101,.29,cream,0,0,-s*.24)
        oval(hx+.025,hy+.261,s*.374,.064,.185,.067,cream,0,-.34,s*.33)
      }
    }
    const flick=.62*sin(3*phase)*(.61+.38*cos(phase))
    oval(-.99+shift,1.22-.42*cos(flick),-.42*sin(flick),.076,.91,.075,coat,0,-.12,flick)
    oval(-1.04+shift,1.22-.85*cos(flick),-.85*sin(flick),.131,.32,.126,dark,0,-.12,flick)
  })
  graze('El Mazo • Caballos en el pasto',ponies,({coat,legs},i,phase,lift,oval,link,b)=>{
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
  })
}
