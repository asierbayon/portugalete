// Open fishing launches at the foot of the village. The planking is
// shared by all boats of a colour. Each vessel has its own pose and load.
import * as T from './three.js'
import {onFrame,movingParts,fixedParts} from './motion.js'
import {vessel,circuit} from './vessels.js'
import {passenger} from './people.js'
import {villager} from './market.js'
import {slipHeight} from './santurce-quay.js'
import {tide} from './weather.js'
const {PI,sin,cos,abs,max,hypot,atan2}=Math
const ochre=0xbf8341,oak=0x784322,tar=0x362d25,linen=0xffe0a5
const coats=[0x853729,0x235454,0xbc6933,0x30445a,0x5a4137]
const beam=t=>1.08*max(0,1-abs(t)**2.18)**.77
const sheer=t=>.794+.368*t*t-.065*t
function planking(paint){
  const geometry=new T.BufferGeometry(),positions=[],colors=[],tint=new T.Color()
  function face(a,b,c,d,color,value=1){
    tint.setHex(color).multiplyScalar(value)
    for(const pt of [a,b,c,a,c,d]){
      positions.push(...pt);colors.push(tint.r,tint.g,tint.b)
    }
  }
  function shell(t,s,u){
    const [y,w]=[[-.41,.143],[-.29,.49],[-.062,.73],[.13,.874],
      [.29,.94],[.47,.996],[.61,1],[.686,1.013],[.74,1.012],[.794,1.021]][u]
    return [s*beam(t)*w,y+sheer(t)-.794,4.36*t]
  }
  const shades=[tar,0x58392c,0x9e5231,paint,paint,paint,linen,paint,oak]
  for(let i=0;i<20;i++){
    const a=i*.1-1,b=(i+1)*.1-1
    for(const s of [-1,1]){
      for(let j=0;j<9;j++)
        face(shell(a,s,j),shell(b,s,j),shell(b,s,j+1),shell(a,s,j+1),
          shades[j],(j%2?.85:1)*(.97+.035*sin(i)))
      const rim=t=>[s*beam(t)*.922,sheer(t)+.024,t*4.36]
      face(shell(a,s,9),shell(b,s,9),rim(b),rim(a),ochre)
      const bottom=t=>[s*beam(t)*.67,.017+.31*t*t,t*4.36]
      face(rim(a),rim(b),bottom(b),bottom(a),0xb07236,.81+.13*cos(i))
      face(shell(a,s,0),shell(b,s,0),[0,-.42,4.36*b],[0,-.42,4.36*a],tar)
    }
    for(let j=-3;j<=2;j++){
      const pt=(t,k)=>[k*beam(t)*.227,.018+.31*t*t,t*4.36]
      face(pt(a,j),pt(b,j),pt(b,j+1),pt(a,j+1),j%2?0x966033:0xa66e3c)
    }
  }
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.computeVertexNormals()
  return geometry
}
function fittings({place,b,add,disk},boat,rowing=false){
  place(0,0,0,0,0,1,boat)
  for(let i=-3;i<=3;i++){
    const z=i*.973,t=z/4.36,w=beam(t)
    for(const s of [-1,1]){
      b(s*w*.822,.415+.31*t*t,z,.076,.845,.085,oak,0,-s*.31)
      if(i%2===0)add(disk,s*w*.962,sheer(t)+.064,z,.068,.244,.068,oak)
    }
    b(0,.573+.13*t*t,z,w*1.935,.091,.329,i%2?ochre:0xc29155)
  }
  for(const s of [-1,1]){
    b(0,.59,s*4.315,.12,1.57,.126,oak,0,0,s*.174)
    b(0,1.268,s*4.438,.132,.21,.139,linen,0,0,s*.174)
  }
  b(0,-.357,0,.19,.157,5.17,tar)
  if(!rowing){
    for(const s of [-1,1]){
      b(s*.392,.742,0,.065,.066,4.92,oak,.043*s)
      b(s*.494,.754,2.21,.174,.056,1.06,ochre,.043*s)
    }
  }
}
// Resolve the blade from the moving palm through a fixed thole. As the
// rower leans back and lifts the handle, the outer end dips into the water.
function oars(phase){
  const lean=.073*sin(phase)
  return side=>({
    reach:.62+.56*sin(phase),bend:2.05+.46*cos(phase),
    hold({b},x,y,z){
      const X=side*1.015,Y=.84-.714,Z=.28
      const dx=X-x,dy=Y*cos(lean)+Z*sin(lean)-y,dz=-Y*sin(lean)+Z*cos(lean)-z
      const l=hypot(dx,dy,dz),a=atan2(dx,dz),p=-atan2(dy,hypot(dx,dz))
      function timber(t,w,h,length,color){
        b(x+t*dx/l,y+t*dy/l,z+t*dz/l,w,h,length,color,a,0,p)
      }
      timber(1.32,.062,.071,3.01,ochre)
      timber(2.966,.196,.058,.98,0x98552a)
      timber(3.35,.204,.067,.136,linen)
    }
  })
}
export function launches(scene,obstacle){
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const hulls=coats.map(planking)
  const afloat=[],dry=[]
  // The slip runs diagonally across the quay. Roll its boats with the
  // crossfall and leave the centre clear for bringing up the catch.
  for(const [x,z,a,s,i] of [[-626,-1257,-.41,.9,1],[-632,-1245,2.75,.83,2],
    [-637,-1232,-.48,.93,3],[-611.6,-1263,-.38,.84,4],[-615,-1252,2.71,.88,0],
    [-620,-1241,-.32,.83,2],[-624.6,-1231,-.32,.94,1]]){
    const boat=new T.Mesh(hulls[i],material)
    boat.position.set(x,slipHeight(z)+.45*s,z)
    boat.rotation.set(Math.atan(.06),a,.027*sin(z),'XYZ');boat.scale.setScalar(s)
    boat.name='Santurce • Lanchas varadas'
    boat.receiveShadow=boat.castShadow=true;boat.updateMatrix()
    scene.add(boat);dry.push(boat)
    obstacle(x,z,2.21*s,8.95*s,boat.position.y+1.48*s,a)
  }
  fixedParts(scene,'Santurce • Bancos y remos en la rampa',parts=>{
    for(const boat of dry){
      fittings(parts,boat)
      for(const k of [-1,1])parts.b(0,-.405,k*2.47,2.45,.189,.23,oak)
    }
  })
  function launch(x,z,a,s,i,row=false){
    const boat=new T.Mesh(hulls[i],material)
    boat.name=row?'Santurce • Bogadores':'Santurce • Lanchas amarradas'
    boat.receiveShadow=true;boat.scale.setScalar(s)
    scene.add(boat)
    const ship=vessel(boat,obstacle,2.22*s,8.87*s,(row?1.83:1.31)*s)
    const lane=row&&circuit([-591,-1246,-1166,7.75,2.38,17])
    onFrame(scene,t=>{
      if(row)lane(boat,t)
      else{
        const phase=x+z+t*1.68
        boat.position.set(x+.066*cos(phase*.8),tide(t)+.054*sin(phase),z+.102*sin(phase*.63))
        boat.rotation.set(.021*sin(phase*.9),a+.024*sin(phase*.52),.046*cos(phase),'YXZ')
      }
      ship.sync()
    })
    if(!row)afloat.push(boat)
    return boat
  }
  for(const row of [[-574.6,-1248,-.04,1,1],[-575.5,-1234,3.09,.89,0],
    [-576.2,-1222,-.056,.94,2],[-586,-1270,1.52,.92,3],[-598.8,-1267,1.56,.81,4],
    [-625,-1207,1.41,.98,0],[-638,-1208,-1.65,1.02,1],[-615,-1213,-.45,.9,2],
    [-609.6,-1232,-.35,.92,3],[-611.4,-1224,-.26,.79,0]])launch(...row)
  const outbound=launch(0,0,0,1.04,3,true)
  const crew=[1,2,4,5].map(i=>({...villager(i,false),workshirt:true,style:1,hat:coats[i%5],
    coat:i%2?0xf1e1bb:0x7691a3}))
  // Short lines tied to the quay. The lower ends move with the stems,
  // while the upper ends stay fixed to the stonework as the tide rises.
  const ties=[[-571.1,-1243,3.43],[-571.8,-1238,3.43],[-572.4,-1218,3.43],
    [-582,-1271.5,3.42],[-595,-1273.5,3.42],[-632,-1214,.11],[-642,-1214,.11],
    [-613,-1206],[-607,-1239],[-615,-1229]]
  const end=new T.Vector3(),buoy=new T.SphereGeometry(.5,8,5)
  movingParts(scene,'Santurce • Amarras',(t,{place,b,add})=>{
    place(0,0,0)
    for(const [i,boat] of afloat.entries()){
      const [x,z,h]=ties[i],a=boat.rotation.y
      const y=h??tide(t)+.13+.03*sin(t*2+x)
      if(h===undefined)add(buoy,x,y-.08,z,.48,.47,.45,0xa2552b)
      const bow=(x-boat.position.x)*sin(a)+(z-boat.position.z)*cos(a)>0?1:-1
      end.set(0,1.12,4.398*bow).applyMatrix4(boat.matrix)
      const dx=x-end.x,dy=y-end.y,dz=z-end.z
      for(let k=0;k<5;k++){
        const u=(k+.5)/5,rise=(dy+1.1*(2*u-1))/5
        b(end.x+dx*u,end.y+dy*u-1.1*u*(1-u)+.011,end.z+dz*u,.036,.036,
          hypot(dx/5,dz/5,rise)+.012,0xb6854c,atan2(dx,dz),0,-atan2(rise,hypot(dx,dz)/5))
      }
    }
  })
  movingParts(scene,'Santurce • Tripulación y remos',(time,parts)=>{
    for(const boat of afloat)fittings(parts,boat)
    fittings(parts,outbound,true)
    const cycle=time*3.83
    const seats=[-1.946,0,1.946]
    for(const [i,z] of seats.entries()){
      const phase=cycle+i*.072
      passenger(parts,crew[i],0,.619,z,0,phase,outbound,oars(phase))
    }
    passenger(parts,crew[3],0,.674,2.919,PI,cycle*.42,outbound)
  })
}
