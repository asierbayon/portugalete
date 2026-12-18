import {tide} from './weather.js'
import * as T from './three.js'
import {movable} from './motion.js'
import {beachStart} from './terrain.js'

// Small groups along the waterline in AHFB AL0014/0130. Movement, pastimes,
// textiles and colour are interpretive. All joint coordinates are in metres.
export function bathers(scene,ground,bathingSurface=ground){
  const {sin,cos,PI,hypot}=Math
  let seed=1900
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pick=a=>a[Math.floor(rand()*a.length)]
  const linen=0xf4ead1, navy=0x202d43, sand=0xe9c584, foam=0xdff9ef
  const cloth=[navy,0x314353,0x354e67,0x394a47,0x84392c,0x553331,0x27272b]
  const mat=new T.MeshLambertMaterial({flatShading:true})
  const pose=new T.Object3D(),base=new T.Matrix4(),axis=new T.Vector3(0,1,0)
  const tint=new T.Color()
  const ball=new T.IcosahedronGeometry(.5), rod=new T.CylinderGeometry(.45,.5,1,7)
  const skirt=new T.CylinderGeometry(.31,.5,1,8), fabric=new T.BoxGeometry()
  const spray=new T.OctahedronGeometry(.5)
  function group(name,animated,bounds=[-110,1,-318,72]){
    const batches=new Map()
    let ready=false
    function part(geo,color){
      pose.updateMatrix()
      let batch=batches.get(geo)
      if(!batch){batch={list:[],n:0};batches.set(geo,batch)}
      const matrix=pose.matrix.premultiply(base)
      if(ready)batch.mesh.setMatrixAt(batch.n++,matrix)
      else batch.list.push([matrix.clone(),color])
    }
    function end(){
      for(const [geometry,batch] of batches){
        if(!ready){
          const mesh=batch.mesh=new T.InstancedMesh(geometry,mat,batch.list.length)
          mesh.name=name
          mesh.castShadow=!animated;mesh.receiveShadow=true
          if(animated){
            movable(mesh).userData.bathers=true
            mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
            const [x,y,z,r]=bounds
            mesh.boundingSphere=new T.Sphere(new T.Vector3(x,y,z),r)
          }
          batch.list.forEach(([matrix,c],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,tint.setHex(c))})
          scene.add(mesh);batch.list=[]
        }else{
          batch.mesh.instanceMatrix.needsUpdate=true
          batch.n=0
        }
      }
      ready=true
    }
    return {part,end}
  }
  const beach=group('El Salto • towels',false),active=group('El Salto • swimmers and games',true)
  const guests=[],shore=group('El Salto • bathing parties',true)
  let batch=beach
  function origin(x,y,z,a,s=1){
    base.makeRotationY(a).scale(pose.scale.setScalar(s)).setPosition(x,y,z)
  }
  function form(g,c,x,y,z,w,h,d,tilt=0){
    pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(tilt,0,0)
    batch.part(g,c)
  }
  function limb(c,a,b,d,g=rod){
    const [x,y,z]=a,[u,v,w]=b,l=hypot(u-x,v-y,w-z)
    pose.position.set((x+u)/2,(y+v)/2,(z+w)/2)
    pose.scale.set(d,l+.025,d)
    pose.quaternion.setFromUnitVectors(axis,pose.up.set((u-x)/l,(v-y)/l,(w-z)/l))
    batch.part(g,c)
  }
  function visitor(){
    return {skin:pick([0xb87550,0xdb9666,0xe6a77f,0xc78864]),suit:pick(cloth),
      cap:pick([linen,0xab4232,navy,0x563c2d,sand]),scale:.89+.18*rand(),phase:rand()*PI*2}
  }
  function head(p,y,z,hat){
    const hair=p.phase<2?0x673e28:0x35251f
    form(ball,p.skin,0,y,z,.264,.333,.293)
    form(ball,p.skin,0,y-.013,z+.124,.058,.075,.064)
    for(const side of [-1,1]){
      form(ball,navy,side*.047,y+.014,z+.111,.029,.039,.028)
      form(ball,p.skin,side*.109,y-.014,z,.05,.084,.06)
    }
    form(ball,hat&&p.phase<2?hair:0x904837,0,y-.057,z+.113,.091,.026,.029)
    form(ball,hat?hair:p.cap,0,y+.088,z-.023,.303,.221,.309)
    if(hat){
      form(ball,hair,0,y+.013,z-.093,.238,.225,.176)
      form(rod,sand,0,y+.12,z,.61,.034,.61)
      form(rod,sand,0,y+.198,z,.36,.157,.36)
      form(rod,p.suit,0,y+.168,z,.365,.045,.365)
      for(const side of [-1,1])form(ball,p.suit,side*.051,y+.164,z-.167,.155,.097,.094)
    }else{
      form(rod,p.cap===linen?navy:linen,0,y+.069,z-.017,.309,.033,.315)
    }
  }
  function person(p,seated,dressed,gesture,t=0){
    const pelvis=seated?.21:.876, shoulder=pelvis+.531+.018*sin(t*1.78)
    const {skin,suit}=p,shirt=dressed?linen:suit
    for(const s of [-1,1]){
      const hip=[s*.095,pelvis,0],knee=[s*.142,seated?.43:.46,seated?.354:.065+.075*s]
      const ankle=[s*.14,.09,seated?.715:.115*s]
      limb(suit,hip,knee,.19)
      limb(dressed?suit:skin,knee,ankle,.124)
      form(ball,dressed?navy:skin,ankle[0],.069,ankle[2]+.065,.148,.113,.28)
      const arm=[s*.205,shoulder,0]
      const lift=gesture==='catch'?.74+.24*cos(t):
        gesture==='chat'?.22+.22*sin(1.84*t+s)*(.6+.4*cos(t*.65)):0
      const wave=gesture==='wave'&&s===1
      const elbow=wave?[.463,shoulder+.133,.11]:
        [s*(.264+.09*lift),shoulder-.294+.46*lift,.08+.12*lift]
      const angle=.112+.51*sin(5*t)
      const hand=wave?[elbow[0]+.249*sin(angle),elbow[1]+.249*cos(angle),.145]:
        [s*(.237-.112*lift),shoulder-.446+.89*lift,.22+.07*lift]
      limb(shirt,arm,elbow,.142)
      limb(dressed?shirt:skin,elbow,hand,.1)
      const cuff=dressed?hand:elbow,from=dressed?elbow:arm
      limb(dressed?suit:linen,from.map((v,i)=>v+.82*(cuff[i]-v)),cuff,dressed?.107:.146)
      form(ball,skin,...hand,.116,.148,.119)
    }
    if(dressed&&p.phase>3&&!seated)form(skirt,suit,0,.595,0,.79,.975,.69)
    form(rod,shirt,0,pelvis+.25,0,.43,.6,.29)
    form(ball,shirt,0,shoulder-.045,0,.569,.25,.32)
    if(dressed){
      form(rod,suit,0,pelvis+.116,0,.45,.079,.316)
      for(const s of [-1,1])limb(suit,[s*.138,shoulder,.112],[0,shoulder-.128,.157],.044)
      form(ball,p.cap,0,shoulder-.145,.158,.082,.099,.063)
    }else{
      const stripes=p.phase<3?[.107,.22,.333,.446]:[.107,.373]
      for(const dy of stripes)form(rod,linen,0,pelvis+dy,0,.443,.053,.307)
    }
    form(rod,skin,0,shoulder+.093,0,.14,.144,.138)
    head(p,shoulder+.216,.026+.038*cos(t*1.3),dressed)
  }
  // Leave open corridors between each party and the cabins.
  const parties=[[-110,-268,5],[-115,-277,5],[-120,-288,4],[-118,-297,5],
    [-121,-315,7],[-116,-326,4],[-124,-333,6],[-113,-340,4],[-109,-253,4]]
  for(const [x,z,n] of parties){
    const r=.97+n*.127
    for(let i=0;i<n;i++){
      const a=i*2*PI/n+rand()*.29,p=visitor()
      const u=x+r*sin(a),v=z+r*cos(a),sit=rand()<.34
      const y=ground(u,v),angle=PI+a+rand()*.58-.29
      origin(u,y,v,angle,p.scale)
      if(sit)form(fabric,p.cap,0,.015,.17,.88,.041,1.48)
      guests.push({p,x:u,y,z:v,angle,sit,dressed:rand()<.52,gesture:rand()<.21?'wave':'chat'})
    }
  }
  for(let i=0;i<13;i++){
    const z=-265-i*6+rand()*2,x=beachStart(z)+rand()*3.6
    guests.push({x,y:-.24-rand()*.62,z,angle:rand()*PI*2,p:visitor(),gesture:i%3?'chat':'wave'})
  }
  // The shore turns sharply west under Saltillo. Follow it into the cove.
  for(const z of [-348,-354,-357]){
    guests.push({x:beachStart(z)+1.82,y:-.48,z,angle:.56,p:visitor(),gesture:z===-354?'wave':'chat'})
  }
  beach.end()
  const swimmers=Array.from({length:10},(_,i)=>({...visitor(),x:-92.5-i%3*4.3,z:-275-i*6.2,pace:.143+.035*rand()}))
  for(const [x,z] of [[-97,-337],[-91,-345],[-102,-351],[-109,-358]]){
    swimmers.push({...visitor(),x,z,pace:.15+.025*rand()})
  }
  const players=[visitor(),visitor()]
  function swim(p,t){
    // Elongated loops parallel to the beach. Alternate the recovery stroke
    // with an underwater pull and sink the hips below the shoulders.
    const a=t*p.pace+p.phase,x=p.x+1.43*cos(a),z=p.z+4.24*sin(a)
    const phase=t*4.6+p.phase
    origin(x,tide(t)+.027+.044*sin(phase*2),z,Math.atan2(-1.43*sin(a),4.24*cos(a)),p.scale)
    form(ball,p.suit,0,-.071,.04,.52,.33,.927,-.14)
    head(p,.116,.583,false)
    for(const side of [-1,1]){
      const q=phase+(side>0?PI:0), lift=sin(q), sweep=cos(q)
      const arm=[side*.202,0,.308],elbow=[side*.337,.306*lift,.31-.28*sweep]
      const hand=[side*.36,.236*lift-.175,.31-.566*sweep]
      limb(p.suit,arm,elbow,.138);limb(p.skin,elbow,hand,.104)
      limb(p.skin,[side*.117,-.13,-.299],[side*.143,-.088+.146*sin(q*3),-1.06],.133)
      for(let j=0;j<6;j++){
        const u=(t*1.83+j*.174+p.phase)%1
        form(spray,foam,side*(.135+u*.29+.072*sin(j*7+a)),.026,-.32-u*1.39,.071+.032*sin(q+j),.039,.19+.061*cos(q+j))
        const k=(u*2)%1
        form(spray,foam,side*(.42+.22*k),.017+.154*(1-k)*Math.max(0,lift),.78-.46*k,.052,.053,.094)
      }
    }
  }
  // Reuse the bathing costumes and strokes, but give Lo Liso its own
  // bounding sphere. The two shores are more than a kilometre apart.
  const partiesLiso=group('Lo Liso • Baños de ola',true,[-543,2,-1349,66])
  const walkers=[
    [-575,-1334.4,-2.58,true],[-575.7,-1335.65,.36,false],
    [-578.4,-1346.2,1.91,true],[-569,-1345,.4,true],[-568.38,-1343.9,-2.5,false],
    [-560.8,-1328.9,.48,true],[-556.24,-1310.7,.91,true],
    [-552,-1328.66,1.32,false],[-546.84,-1341,-2.57,false],
    [-535,-1331.18,1.42,false],[-534,-1328.88,-.09,false]
  ].map(([x,z,angle,dressed])=>({x,z,y:bathingSurface(x,z),angle,dressed,p:visitor()}))
  const offshore=[[-512,-1323],[-517,-1336],[-509,-1353],[-511,-1364],
    [-504,-1340],[-519,-1351]].map(([x,z])=>({...visitor(),x,z,pace:.12+.08*rand()}))
  function update(t){
    batch=shore
    for(const {p,x,y,z,angle,sit,dressed,gesture} of guests){
      const phase=t*(.87+.046*p.phase)+p.phase
      const wade=y<0?.32*sin(phase*.83):0
      origin(x+wade*cos(angle),y+(y<0?tide(t):0),z-wade*sin(angle),angle+.16*sin(phase),p.scale)
      person(p,sit,dressed,gesture,phase)
    }
    shore.end()
    batch=active
    for(const p of swimmers)swim(p,t)
    // Short parabolic throws, reversing hands on each catch.
    const u=t/1.41%2,v=u<1?u:2-u,x=-119.7
    for(let j=0;j<2;j++){
      const z=-309+j*6.6
      origin(x,ground(x,z),z,j*PI)
      person(players[j],false,false,'catch',PI*(u-j))
    }
    const z=-308.73+v*6.06
    origin(x,ground(x,z)+1.99+v*(1-v)*9.75,z,0)
    form(ball,0xb64127,0,0,0,.335,.335,.335)
    form(rod,linen,0,0,0,.314,.077,.314,t*3)
    active.end()
    batch=partiesLiso
    for(const {x,z,y,angle,dressed,p} of walkers){
      const a=p.phase+t
      origin(x,y,z,angle+.13*sin(.87*a),p.scale)
      person(p,false,dressed,p.phase>4?'wave':'chat',a)
    }
    for(const p of offshore)swim(p,t)
    batch.end()
  }
  update(0)
  return update
}
