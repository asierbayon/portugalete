import {Box3,Frustum,Matrix4,Sphere,Vector3} from './three.js'
import {shuttle,viewParts} from './motion.js'
import {walker} from './people.js'
import {villager} from './market.js'
import {townPoint} from './town.js'

const {sin,cos,hypot,atan2}=Math
// Each pair shares a pace and a turnaround, but keeps separate footfalls.
// Leave the junctions free between groups, especially on the short cantones.
function walk(from,to,...roles){return {from,to,roles}}
function talk(from,to,...roles){return {from,to,roles,talking:true}}
const lane=(v,u,end,...roles)=>walk(townPoint(u,v),townPoint(end,v),...roles)

export const districts={
  'Casco Viejo':[
    lane(-29,4,27,'basket','woman'),lane(-29,33,63,'worker'),lane(-29,73,109,'man','woman'),
    lane(-2,-20,-4,'woman'),lane(-2,5,38,'man','child'),lane(-2,44,63,'basket'),
    lane(-2,71,89,'worker'),lane(-2,94,110,'woman','woman'),
    lane(25,4,32,'worker','man'),lane(25,38,52,'woman'),lane(25,72,110,'basket','child'),
    lane(-46,7,58,'worker'),lane(-46,72,109,'basket'),
    walk(townPoint(67,-25),townPoint(67,-6),'woman'),
    walk(townPoint(0,2),townPoint(0,21),'man'),
    talk(townPoint(115,5),townPoint(115,6.5),'worker','basket')
  ],
  'Salazar y Santa María':[
    walk([-141,182],[-125,161],'woman','child'),
    walk([-144,216],[-150,227],'man'),
    talk([-162,245],[-162.5,246.5],'woman','woman'),
    walk([-166,267],[-169,279],'worker'),
    walk([-207,272.5],[-188,263],'basket'),
    walk([-222,304],[-210,320],'woman','man'),
    walk([-204,327],[-192,342],'man'),
    walk([-186,346],[-170,348],'woman','child'),
    walk([-132,323],[-130,283],'worker','man'),
    walk([-128,234],[-128.8,211],'basket')
  ],
  'El Cristo y Santa Clara':[
    walk([-300,225],[-305,242],'woman'),
    walk([-309,267],[-310,246],'man','woman'),
    talk([-314,254],[-314,255.5],'worker','man'),
    walk([-319,253],[-377,254],'basket'),
    walk([-306,284],[-285,321],'worker','child'),
    walk([-301,183],[-301,207],'man'),
    walk([-298,231],[-273,232],'basket','woman'),
    walk([-269,109],[-233,111],'woman','child'),
    walk([-242,64],[-226,62],'worker'),
    walk([-199,55],[-215,73],'woman'),
    walk([-221,110],[-165,102],'worker','man')
  ],
  'Calle de María Díaz de Haro':[
    walk([-132,-186],[-132,-121],'worker','man'),
    walk([-130,-107],[-130,-88],'basket'),
    walk([-134,-78],[-134,-24],'woman','child'),
    walk([-131,-47],[-131,-5],'man'),
    walk([-132,8],[-132,39],'woman','woman'),
    walk([-132,50],[-132,87],'worker'),
    walk([-103,-113.27],[-123,-113.27],'woman'),
    walk([-124,-54.27],[-102,-54.27],'man','woman'),
    walk([-122,0],[-101,0],'worker','child'),
    walk([-102,44.87],[-124,44.87],'basket'),
    walk([-143,20.5],[-189,48],'man','woman')
  ]
}

function resident(role,index){
  const p=villager(index,role==='woman'||role==='basket')
  p.scale=role==='child' ? .68:.9+.04*(index%4)
  p.phase=index*2.4
  p.coat=[0x564641,0x314044,0x774734,0x373343][index%4]
  if(role==='worker')Object.assign(p,{workshirt:true,style:1,coat:0xead8b9,hat:0x36353a})
  if(role==='child')Object.assign(p,{moustache:false,style:1,coat:0x43627c})
  if(role==='basket')p.arm={reach:.3,bend:1.52,hold({add,disk,b},x,y,z){
    for(const s of [-1,1])b(x,y-.1,z+s*.086,.027,.26,.028,0x87522e,0,0,-s*.74)
    add(disk,x,y-.28,z,.39,.22,.38,0xb57741)
    add(disk,x,y-.18,z,.42,.045,.41,0xe2ac65)
  }}
  return p
}

export function pedestrians(scene,surface){
  const frustum=new Frustum(),projection=new Matrix4(),batches=[]
  let index=0
  for(const [district,paths] of Object.entries(districts)){
    const bounds=new Box3()
    const groups=paths.map(({from:[x,z],to:[u,v],roles,talking})=>{
      const length=hypot(u-x,v-z),dx=(u-x)/length,dz=(v-z)/length
      const yaw=atan2(dx,dz),speed=.87+.09*(index%5),offset=(index*17.31)%(2*length)
      const people=roles.map(role=>resident(role,index++))
      for(let i=0;i<=4;i++){
        const a=x+(u-x)*i/4,b=z+(v-z)*i/4
        bounds.expandByPoint(new Vector3(a,surface(a,b),b))
      }
      return (t,parts)=>{
        const trip=talking?null:shuttle(t+offset,length,speed,2.4,.56)
        for(const [i,p] of people.entries()){
          const side=talking?0:(i-(people.length-1)/2)*1.16
          const along=trip?trip.distance:i*length
          const X=x+along*dx+side*dz,Z=z+along*dz-side*dx
          const turn=trip?trip.turn:i*Math.PI
          const step=(trip?.travelled??0)*5.48/p.scale+p.phase,pace=trip?.pace??0
          const wave=sin(t*1.42+p.phase)
          parts.place(X,surface(X,Z),Z,yaw+turn,0,p.scale)
          walker(parts,p,.034*pace*cos(step)**2,.33*pace*sin(step),.114*pace*cos(step),
            .32*wave,(talking ? .34:.08)*wave,p.arm)
        }
      }
    })
    const area=bounds.expandByScalar(3).getBoundingSphere(new Sphere())
    const pose=viewParts(scene,district+' • peatones',(t,parts)=>{
      for(const group of groups)group(t,parts)
    })
    batches.push({area,pose})
  }
  return (t,camera)=>{
    frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    for(const {area,pose} of batches)
      pose(t,area.distanceToPoint(camera.position)<260*camera.zoom&&frustum.intersectsSphere(area))
  }
}
