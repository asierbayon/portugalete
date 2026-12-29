import {fields} from './zierbena-fields.js'
import {lucero} from './lucero.js'
import * as T from './three.js'
import {quay,slip,luceroTrail} from './zierbena-plan.js'
import {walkway} from './walkway.js'
import {planking,fittings,oars} from './lanchas.js'
import {vessel} from './vessels.js'
import {tide,minutes} from './weather.js'
import {onFrame,movingParts,fixedParts} from './motion.js'
import {walker,passenger} from './people.js'
import {villager,round} from './market.js'

const {sin,cos,hypot,PI,atan2}=Math
const yaw=PI/2, oak=0x663e29,iron=0x333632,stone=0xb69c7b,lime=0xecd9b3
const coats=[0x23565a,0x964132,0x39516c,0x55724e,0x654730]
const plaster=[0xead6ac,0xe9e0ca,0xd3986f,0xc0c1a8,0xf2e5bc]
const tiles=[0xa95336,0xc26c4d,0x8e4a3c,0xb26242]

// The local villages share joinery and masonry. Wide double doors, a
// sheltered loft and open galleries face the lane or the landing stage.
function house({scene,ground,place,offset,add,b,wall,rock,H,G,inlay,glass,obstacle},x,z,a,i,w=9,d=10,gallery=false){
  const y=ground(x,z),h=i%3===0?9.3:6.5,paint=coats[i%5]
  place(x,y,z,a)
  add(rock(w,3,d),0,-.96,0,w+.12,3,d+.12,stone)
  add(wall,0,h/2,0,w,h,d,plaster[i%5])
  const overhang=gallery ? .55 : 0
  b(0,h,overhang,w+.72,.24,d+.76+2*overhang,oak)
  add(gallery?G:H,0,h+.1,overhang,w+.85,2.1,d+.93+2*overhang,tiles[i%4])
  b(w*.23,h+1.91,-d*.22,.8,2.42,.73,0xd6bb92)
  b(w*.23,h+3.15,-d*.22,1.02,.18,.95,0x84533d)
  obstacle(x,z,w,d,y+h+2.2,a)
  scene.userData.perches.push({x,z,y:y+h+2.2})
  for(let side=0;side<4;side++){
    const width=side%2?d:w,face=(side%2?w:d)/2
    offset(0,0,0,side*yaw)
    for(const s of [-1,1])b(s*(width/2-.2),h/2,face,.38,h,.08,stone)
    for(let k=0;k<3;k++){
      const u=(k-1)*width*.295
      if(k===1&&side===0){
        b(u,1.33,face,2.19,2.74,.19,0xc39e71)
        b(u,1.22,face+.105,1.84,2.46,.1,paint)
        for(let l=-2;l<=2;l++)b(u+l*.31,1.23,face+.166,.028,2.43,.04,oak)
        for(const s of [-1,1])b(s*.46,1.17,face+.18,.84,.11,.08,iron)
      }else inlay(u,1.66,face+.04,1.05,1.29,glass)
      for(let j=1;j*3<h-1;j++){
        const v=1.5+3*j
        inlay(u,v,face+.025,1.38,1.98,paint)
        inlay(u,v,face+.05,1.09,1.71,glass)
        b(u,v-1,face+.095,1.55,.14,.27,lime)
        if(side===0)for(const s of [-1,1])b(u+s*.92,v,face+.09,.49,1.74,.115,paint)
      }
    }
    if(side===0){
      b(0,3.33,face+.53,w-.74,.23,1.29,oak)
      for(const v of [3.58,4.36])b(0,v,face+1.12,w-.79,.094,.1,paint)
      for(let u=-w*.5+.44;u<w*.5-.3;u+=.34)b(u,3.94,face+1.12,.066,.83,.07,paint)
      for(let k=-2;k<=2;k++)b(k*w*.196,2.98,face+.5,.14,.14,1.39,oak,0,0,-.58)
      if(gallery)balcony(b,face,w,h,i)
    }
  }
}

// Ciérvana, Casa de pescador, published in 1925. The roof shelters a
// timber gallery with laundry folded over its rail. An analogy for 1900.
// https://www.eusko-ikaskuntza.eus/PDFAnlt/mono/pesca1925/0391439.pdf#page=43
function balcony(b,face,w,h,i){
  const run=(w+.85)/2
  b(0,h-.19,face+1.12,w-.46,.22,.21,oak)
  for(const s of [-1,1]){
    b(s*run/2,h+1.15,face+1.56,hypot(run,2.1),.14,.15,oak,0,-s*atan2(2.1,run))
    const edge=s*(w/2-.45)
    for(const x of [edge,s*1.52])b(x,(h+3.16)/2,face+1.12,.14,h-3.68,.14,oak)
    for(const y of [3.58,4.36])b(edge,y,face+.56,.09,.09,1.14,oak)
    for(const k of [1,2,3])b(edge,3.95,face+.28*k,.06,.82,.06,oak)
  }
  const linen=0xffefd4,indigo=0x48576d
  const washing=i===1?[[-3.4,1.31,1.17,linen],[-2.15,.62,.75,indigo],[.26,1.68,1.43,linen]]:
    i===4?[[-.52,.81,.82,0x964132],[.58,.85,.9,linen],[2.98,1.87,1.25,indigo]]:
    [[-2.95,2.02,1.48,linen],[2.31,.86,.98,0x516961]]
  for(const [x,width,length,dye] of washing){
    b(x,4.42,face+1.12,width,.055,.23,dye)
    b(x,4.23,face+1.026,width,.38,.043,dye)
    for(let k=0;k<6;k++){
      const u=x+width*((k+.5)/6-.5),h=length+.035*sin(i+2*k)
      const fold=(k%2?1:-1)*.24
      b(u,4.42-h/2,face+1.234,width*.176,h,.036,dye,fold)
      b(u,4.51-h,face+1.256,width*.176,.046,.023,dye===linen?indigo:linen,fold)
    }
  }
}

// Galipos carried the crew's provisions out and their share of fish home.
// https://hiznet.asmoz.org/wp-content/uploads/2018/09/Sakontze-Egitasmoa_Izaskun-Barbarias_Zuntzunegi.pdf#page=8
const wicker=new T.CylinderGeometry(.5,.36,1,12)
function galipo({add,disk,b},x,y,z){
  add(wicker,x,y+.12,z,.47,.24,.31,0xc28b46)
  for(let j=0;j<=4;j++){
    const w=.36+j*.034
    add(disk,x,y+.021+.054*j,z,w,.024,w*.67,j%2?0xa16435:0xe1b56c)
  }
  add(disk,x,y+.254,z,.43,.013,.284,oak)
  for(let k=-1;k<=1;k++){
    const v=z+.076*k,s=k?1:-1
    add(round,x,y+.283,v,.298,.082,.084,0xd3ddd8)
    add(round,x,y+.305,v,.276,.051,.07,0x557483)
    for(const side of [-1,1])b(x+.145*s,y+.286,v+side*.019,.071,.022,.028,0x485e68,-side*s*.58)
  }
  for(let k=0;k<8;k++){
    const a=PI*(k+.5)/8
    b(x+.21*cos(a),y+.24+.21*sin(a),z,.029,.092,.03,0x946435,0,a)
  }
}
const carry={reach:.74,bend:1.41,hold(parts,x,y,z){galipo(parts,x,y-.45,z)}}

function harbour(kit){
  const {scene,obstacle,place,add,b,rock,cylinder,finish,cutStone,tree,ground}=kit
  const path=walkway(scene,'Zierbena • Muelle y varadero',cutStone)
  const pt=(u,v,h)=>[-2510+v,h,-5596-u]
  place(-2510,0,-5596,yaw)
  function pier(u,v,w,d,h){
    add(rock(w,h+3,d),u,(h-3)/2-.06,v,w,h+3,d,0xa48d6d)
    b(u,h-.09,v,w+.12,.15,d+.12,0xdbbc91)
    path.quad(pt(u-w/2,v-d/2,h),pt(u-w/2,v+d/2,h),pt(u+w/2,v+d/2,h),pt(u+w/2,v-d/2,h))
  }
  path.quad(pt(-54,-8.6,3.038),pt(-54,-4.5,3.038),pt(54,-4.5,3.038),pt(54,-8.6,3.038))
  pier(0,-2.16,108,4.68,3.04)
  pier(48,21,5.5,42,3.04)
  pier(31,42,39.5,5,3.04)
  for(const [u,v] of [[48,11],[48,22],[48,33],[34,42],[18,42]]){
    cylinder(u,3.34,v,.43,.69,iron)
    cylinder(u,3.66,v,.62,.15,iron)
  }
  for(let u=-51;u<44;u+=6)if(Math.abs(u+19)>5){
    cylinder(u,3.28,-.43,.34,.52,iron)
    cylinder(u,3.53,-.43,.47,.12,iron)
  }
  path.quad(pt(-24,0,slip(0)),pt(-24,27,slip(27)),pt(-14,27,slip(27)),pt(-14,0,slip(0)))
  for(const u of [-23.8,-14.2]){
    add(rock(.45,3,28),u,slip(13.5)-1.44,13.5,.45,3,27.7,stone,0,0,Math.atan(.145))
  }
  for(let j=0;j<20;j++)b(-19,slip(j+.5)+.013,j+.5,9.42,.038,.16,oak,0,0,Math.atan(.145))
  path.finish()
  // The straight section is kept free for unloading and hauling boats.
  for(const [i,u] of [-47,-36,-25,-14,-3,8,19,30,41].entries()){
    house(kit,...quay(u,u>15?-28.4:-15-.82*cos(i)),yaw,i,9.52,10,[1,4,7].includes(i))
  }
  for(const [i,u] of [-46,-34,-22,4].entries())house(kit,...quay(u,-29),yaw+.08,i+2,10,9)
  for(let i=0;i<34;i++){
    const [x,z]=quay(54+16*sin(i*9.31),-5-i*2.7)
    if(i<14&&i%3)continue
    place(x,ground(x,z),z);tree(0,-.2,0,5+i%5)
  }
  place(-2510,3,-5596,yaw)
  for(let j=0;j<3;j++){
    const v=-19+j*4.4
    for(const u of [20,27,34,41])cylinder(u,1.41,v,.129,2.86,oak)
    for(let k=0;k<3;k++){
      const u=23.5+7*k
      b(u,2.44,v,7,.045,.045,oak)
      for(let n=0;n<27;n++){
        const t=(n+.5)/27
        const rise=.44*sin(PI*t)
        const x=u+7*(t-.5)
        for(const side of [-1,1])b(x,1.51-rise,v,.026,1.86,.027,0x4c4940,0,.136*side)
        if(n%2===0)b(x,2.42-rise,v,.18,.108,.11,0xd3a16a)
      }
      for(let l=0;l<=6;l++)for(let m=0;m<6;m++){
        const sag=.44*sin(PI*(m+.5)/6)
        b(u+7*((m+.5)/6-.5),2.42-sag-l*.294,v,1.19,.027,.028,0x504437,0,-.196*cos(PI*(m+.5)/6))
      }
    }
  }
  for(const [u,v] of [[-42,-3],[-38,-5],[2,-3],[7,-5],[24,-6],[29,-6]]){
    for(let i=0;i<3;i++){
      const x=u+.83*(i-1),z=v+i%2*.52
      cylinder(x,.46,z,.74,.92,0xa16a39)
      for(const y of [.12,.72,.92])cylinder(x,y,z,.77,.07,iron)
    }
  }
  finish('Zierbena • Puerto y campa de los Bolintxes')
  fixedParts(scene,'Zierbena • El desembarco',parts=>{
    for(const [i,[u,v,a]] of [[-42,-4,1],[-40.5,-4,-1],[-12,-2,1.7],[1,-4,.4],[8,-6,-2],[21,-8,2],[31,-9,3],[38,-14,2],[-17,6,0],[-16,6,-1.7]].entries()){
      const [x,z]=quay(u,v)
      parts.place(x,v>0?slip(v)+.02:v< -8.6?3:3.04,z,yaw+a)
      const person=villager(i,i%3!==0)
      walker(parts,{...person,style:1,workshirt:true,headscarf:coats[i%5]},0,.08,0,.22,0,i%2?null:carry)
    }
  })
}

// One crew rows out between the end of the breakwater and the landing.
// Use the same ribs, sheer, stroke and tidal datum as the Santurce fleet.
function boats({scene,obstacle}){
  const paint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const hulls=coats.map(planking)
  // Boat on chocks, leaving the middle of the slip clear down to the sea.
  const repair=new T.Mesh(hulls[2],paint)
  const [rx,rz]=quay(-22,8)
  repair.position.set(rx,slip(8)+.53,rz)
  repair.rotation.set(Math.atan(.145),yaw,.056,'YXZ')
  repair.name='Zierbena • En reparación'
  repair.castShadow=repair.receiveShadow=true
  repair.updateMatrix()
  scene.add(repair)
  obstacle(rx,rz,2.18,8.94,repair.position.y+2.03,yaw)
  fixedParts(scene,'Zierbena • Carpintería de ribera',parts=>{
    fittings(parts,repair)
    for(const z of [-2.4,0,2.4])parts.b(0,-.453,z,2.52,.23,.33,oak)
    for(let i=0;i<2;i++){
      const [x,z]=quay(-25.8-i*4.4,-5.7)
      parts.place(x,3.04,z,yaw)
      for(const s of [-1,1])for(const d of [-1,1])parts.b(s*1.12,.46,d*.35,.14,1,.14,oak,0,s*.14)
      parts.b(0,1.02,0,3.22,.19,1.07,0xbb854a)
      for(let j=0;j<4;j++)parts.b(0,1.15+.062*j,0,3.45,.058,.34,j%2?oak:0xa87849,.05*j)
      parts.b(.79,1.44,.14,.08,.09,.67,oak,.36)
      parts.b(.69,1.47,-.15,.42,.14,.135,iron,.36)
    }
  })
  const route=new T.CatmullRomCurve3([
    [6,14],[6,33],[2,62],[-9,106],[-25,122],[-41,114],[-39,88],
    [-17,55],[-6,29],[-4,13],[1,9]
  ].map(([u,v])=>new T.Vector3(-2510+v,0,-5596-u)),true)
  const length=route.getLength(),heading=new T.Vector3()
  const fleet=[]
  for(const [i,u] of [0,-47,-43,-39,-35,-31,-10,13,17,21,25,29,33,37,41].entries()){
    const boat=new T.Mesh(hulls[i%5],paint)
    boat.name=i?'Zierbena • Lanchas de pesca':'Zierbena • Salida al Abra'
    scene.add(boat)
    const ship=vessel(boat,obstacle,2.2,8.94,i?1.38:1.9)
    const [x,z]=quay(u,6+.5*sin(u))
    onFrame(scene,t=>{
      if(!i){
        const f=((t+6)*2.22%length)/length
        route.getPointAt(f,boat.position)
        route.getTangentAt(f,heading)
        boat.rotation.set(0,atan2(-heading.x,-heading.z),.018*sin(t*1.74),'YXZ')
      }else{
        boat.position.set(x,0,z+.08*sin(t+u))
        boat.rotation.set(.019*cos(t+i),yaw+.08*sin(i)+.016*sin(t),.039*sin(t*1.8+u),'YXZ')
      }
      boat.position.y=tide(t)+.046*sin(i+1.67*t)
      ship.sync()
    })
    fleet.push(boat)
  }
  const crew=[0,1,2,3].map(i=>({...villager(i,false),workshirt:true,style:1,coat:i%2?lime:0x66919c,hat:coats[i]}))
  movingParts(scene,'Zierbena • Boga y amarras',(t,parts)=>{
    for(const [i,boat] of fleet.entries()){
      fittings(parts,boat,!i)
      if(!i)continue
      // fittings leaves the frame on the hull. Rest the basket on a thwart.
      if(i%4===0)galipo(parts,0,.625,.973)
      const {x,y,z}=boat.position
      const height=3.48-y-1.13,run=-2510.43-x+4.4
      parts.place(x-4.4,y+1.13,z)
      parts.b(run*.5,height*.5,0,.045,hypot(run,height),.045,0xbd9866,0,-atan2(run,height))
    }
    for(let i=0;i<3;i++){
      const phase=t*3.55+i*.068
      passenger(parts,crew[i],0,.62,(i-1)*1.946,0,phase,fleet[0],oars(phase))
    }
    passenger(parts,crew[3],0,.674,2.919,PI,t*1.48,fleet[0])
  })
}

function sanRoman(kit){
  const {scene,obstacle,place,offset,add,b,rock,opening,cylinder,H,finish,tree,ground}=kit
  const x=-3379,z=-5467,y=96
  const square=walkway(scene,'Zierbena • Atrio de San Román',kit.cutStone)
  const pt=(u,v)=>[x+v,y+.042,z-u]
  for(const [a,b,c,d] of [[-22,22,10,26],[-23,-8,-21,10],[8,23,-21,10],[-23,23,-23,-21]]){
    square.quad(pt(a,c),pt(a,d),pt(b,d),pt(b,c))
  }
  square.finish()
  place(x,y,z,yaw)
  const block=(u,h,v,w,t,d,c)=>add(rock(w,t,d),u,h,v,w,t,d,c)
  block(0,5.6,-4,14,11.4,26,0xd4b997)
  add(H,0,11.3,-4,15.2,3.8,27.5,0x985139)
  obstacle(x-4,z,14,26,y+15.1,yaw)
  for(const v of [-10,-5,0])scene.userData.perches.push({x:x+v,y:y+15.1,z})
  block(0,10.3,10,6.6,20.8,6.6,0xdcbc96)
  for(const h of [1,9.3,14,20.7])block(0,h,10,7.24,.45,7.24,stone)
  for(const s of [-1,1]){
    for(let i=0;i<=5;i++)block(s*7,4.7,-16+4.8*i,1.38,9.6,.93,stone)
    for(let i=0;i<5;i++){
      offset(s*7,0,-13.6+4.8*i,s*yaw)
      opening(0,5.9,.05,1.4,3.8,0x3e5556,true)
    }
    offset(0,0,0)
    for(const v of [6.9,13.1])block(s*3.1,10.55,v,.6,20.9,.6,stone)
    for(let i=0;i<5;i++)cylinder(s*9.3,1.76,-13+i*5,.36,3.53,0xbda381)
    b(s*8.46,3.86,-3,3.9,.27,24,0xa8533d,0,-.31*s)
    obstacle(x-3,z-s*8.5,3.9,24,y+4.5,yaw,y+3.1)
  }
  const bell=new T.CylinderGeometry(.31,.77,1,12)
  for(let i=0;i<4;i++){
    offset(0,0,10,i*yaw)
    opening(0,15,3.34,2.81,4.77,0x38322f)
    b(0,18.64,3.46,2.11,.22,.21,oak)
    b(0,18,3.46,.17,1.25,.18,iron)
    add(bell,0,17.1,3.49,1,1.21,.69,0xb68746)
    b(0,16.35,3.49,.22,.3,.22,iron)
  }
  offset(0,0,0)
  opening(0,.02,13.39,3.35,5.48,oak)
  for(let i=-5;i<=5;i++)b(i*.287,1.95,13.47,.038,3.86,.04,0x39251d)
  for(const h of [.9,2.88])b(0,h,13.53,3.15,.17,.1,iron)
  opening(0,6.28,13.4,1.72,2.43,0x42545b,true)
  const disc=new T.CylinderGeometry(.5,.5,1,32)
  add(disc,0,11.64,13.37,3.07,.26,3.07,iron,0,0,yaw)
  add(disc,0,11.64,13.54,2.73,.11,2.73,lime,0,0,yaw)
  for(let i=0;i<12;i++){
    const a=PI*i/6
    b(1.13*sin(a),11.64+1.13*cos(a),13.622,.082,.29,.05,iron,0,-a)
  }
  add(new T.ConeGeometry(.5,1,4,1,false,PI/4),0,23.12,10,10.1,4.62,10.1,0x4d565b)
  b(0,26.06,10,.16,2.56,.16,iron)
  b(0,26.48,10,1.45,.16,.16,iron)
  obstacle(x+10,z,7,7,y+25.42,yaw)
  obstacle(x+10,z,.26,.26,y+27.34)
  scene.userData.perches.push({x:x+10,z,y:y+27.34})
  movingParts(scene,'Zierbena • Reloj de San Román',(t,{place,b})=>{
    place(x+13.68,y+11.64,z,yaw)
    for(const [period,length] of [[60,1.05],[720,.72]]){
      const a=minutes(t)*2*PI/period
      b(.5*length*sin(a),.5*length*cos(a),period===60?.06:0,.113,length,.07,iron,0,-a)
    }
  })
  for(const [i,[u,v,a]] of [[-33,-10,1.48],[-33,3,1.55],[-32,17,1.58],[-29,30,1.69],[-12,34,PI],[12,35,3.28],[31,22,-1.62],[31,6,-1.48],[30,-9,-1.44],[24,-25,-.6],[-8,-33,.13]].entries())
    house(kit,x+v,z-u,yaw+a,3+i,9.6,10.8)
  for(const s of [-1,1])for(let i=0;i<7;i++){
    const u=s*(14+i*.68),v=-19+7*i
    place(x+v,ground(x+v,z-u),z-u)
    tree(0,0,0,5+i%4,i%2===0)
  }
  finish('Zierbena • San Román y La Cuesta')
}

export const coastRoad=[[-3363,-5467],[-3336,-5467],[-3270,-5417],[-3160,-5340],
  [-3060,-5305],[-2960,-5306],[-2860,-5354],[-2815,-5400],[-2720,-5493],
  [-2682,-5503],[-2630,-5502],[-2594,-5519],[-2567,-5551],[-2553,-5590],[-2555,-5632],[-2538,-5646],[-2516,-5645]]
function road({scene,ground,place,tree,finish,paint},route,width,woodland){
  const gravel=paint(64,(r,g,fade)=>{
    fade(0,0,64,64,[[0,'#908557'],[.24,'#dfc392'],[.49,'#b3a576'],[.77,'#eacda0'],[1,'#928857']],true)
  },35)
  const path=walkway(scene,'Zierbena • Camino del puerto',new T.MeshLambertMaterial({
    map:gravel.map,side:T.DoubleSide,color:gravel.map?0xffffff:0xd9bf8d,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
  const line=new T.CatmullRomCurve3(route.map(([x,z])=>new T.Vector3(x,0,z)))
  const n=Math.ceil(line.getLength()),tangent=new T.Vector3()
  let prev
  for(let i=0;i<=n;i++){
    const {x,z}=line.getPointAt(i/n)
    const {x:dx,z:dz}=line.getTangentAt(i/n,tangent)
    const row=[]
    for(let j=-1;j<=1;j++){
      const u=x-width*j*dz,v=z+width*j*dx
      row.push([u,ground(u,v)+.048,v,(j+1)*.5,i/4])
    }
    if(prev)for(let k=0;k<2;k++)path.quad(prev[k],prev[k+1],row[k+1],row[k])
    prev=row
    if(i>75&&i<woodland&&i<n-90&&i%13===0){
      const d=(i%2?1:-1)*(6+3*sin(i*.36))
      const u=x-d*dz,v=z+d*dx
      place(u,ground(u,v),v);tree(0,-.32,0,6+i%4,i%3===0)
    }
  }
  path.finish()
  finish('Zierbena • Arbolado del camino')
}
export function buildZierbena(kit){
  harbour(kit)
  fields(kit,house)
  boats(kit)
  sanRoman(kit)
  road(kit,coastRoad,1.9,Infinity)
  road(kit,luceroTrail,1.04,450)
  lucero(kit)
}
