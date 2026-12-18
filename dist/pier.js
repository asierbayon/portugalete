// Interpretive dock furniture for the 1900 iron training pier. Keeps the existing
// five-metre bays, deck levels and tide gauge in harbour.js intact.
import {fixedParts,hinge,movable,movingObstacle,onFrame,shuttle} from './motion.js'
import * as T from './three.js'

export function pier(scene,ground,register){
  const obstacle=(x,z,...rest)=>register(x,z-135,...rest)
  const {cos,sin,PI,floor}=Math, tau=PI*2
  let seed=171191
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
  const pick=arr=>arr[floor(arr.length*rand())]
  const iron=0x403c37, patina=0x627067, rust=0x814c32
  const bronze=0x786344, hemp=0xbc9560, oak=0x8b6849, kelp=0x3f4736, shadow=0x282924
  const linear=new T.Color(), v=new T.Vector3(), transform=new T.Matrix4(), rotation=new T.Quaternion(), size=new T.Vector3()
  const upright=new T.Vector3(0,1,0), identity=new T.Quaternion()
  const materials={}
  const groups={}
  // Timber, masonry, and intertidal surfaces are painted on site. The strakes
  // and tie bolts have the scale of the 5 m bay rather than the entire pier.
  function finish(type){
    if(typeof document==='undefined'||!type)return null
    const c=document.createElement('canvas')
    c.width=1024;c.height=type==='deck'?1024:256
    const p=c.getContext('2d'),w=c.width,h=c.height
    const fill=(c,...a)=>{p.fillStyle=c;p.fillRect(...a)}
    const gradient=(...colors)=>{
      const g=p.createLinearGradient(0,0,0,h)
      colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c))
      fill(g,0,0,w,h)
    }
    if(type==='deck'||type==='beam'){
      const n=type==='deck'?26:2,H=h/n
      fill('#483427',0,0,w,h)
      for(let i=0;i<n;i++){
        const y=i*H
        fill(pick(['#98816a','#927963','#aa8768','#a88f77','#b1997c','#b09982','#b59674']),0,y+1.5,w,H-2.5)
        fill('#efdeba88',0,y+2,w,1.5)
        for(let j=0;j<76;j++){
          const yy=y+rand()*H,x=rand()*w
          fill(pick(['#40342632','#e6cdaa38','#33272c1a']),x,yy,rand()*220+2,rand()*1.9+.5)
        }
        for(const x of [27,208,513,815,997]){
          fill('#594332ba',x,y+H*.5,5,5)
          fill('#dec492a0',x+.5,y+H*.5+3.7,3,.9)
        }
      }
      if(type==='beam')gradient('#44332888','#70533330','#2c231ac4')
    }else if(type==='stone'||type==='wet'){
      fill('#493f31',0,0,w,h)
      for(let i=0;i<2;i++){
        const y=i*128
        for(let j=-1;j<4;j++){
          const x=j*256+(i?128:0),delta=rand()*30
          fill('rgb('+(153+delta)+','+(137+delta)+','+(114+delta)+')',x+4,y+4,249,121)
          fill('#fff5dc9e',x+5,y+4,242,4)
          for(let k=0;k<69;k++)fill(pick(['#534b3922','#ddc38936','#332c1e32']),x+6+rand()*230,y+5+rand()*112,2+rand()*9,rand()*6+1)
        }
      }
      if(type==='wet')gradient('#4d472d88','#243828af','#142823de','#172a27ef')
      else gradient('#3c322a93','#574b3252','#293725af')
      for(let i=0;i<200;i++)fill('#30342330',w*rand(),0,rand()*6+1,rand()*144)
    }else{
      fill('#88664b',0,0,w,h)
      for(let i=0;i<700;i++)fill(pick(['#422e2973','#341b1d4a','#e2b08c34','#eed0a657']),w*rand(),rand()*h-50,rand()*7+2,rand()*h+5)
      gradient('#d8c5ab57','#73564633','#3b332ebb','#1c3125e9')
    }
    const pixels=p.getImageData(0,0,w,h)
    for(let i=0;i<pixels.data.length;i+=4){
      const d=(rand()-.5)*46
      pixels.data[i]+=d;pixels.data[i+1]+=d;pixels.data[i+2]+=d
    }
    p.putImageData(pixels,0,0)
    const map=new T.CanvasTexture(c)
    map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.anisotropy=4
    return map
  }
  let bin
  function layer(name=''){
    if(!groups[name]){
      groups[name]={p:[],u:[],c:[]}
      materials[name]=new T.MeshLambertMaterial({map:finish(name),vertexColors:true,side:T.DoubleSide})
    }
    bin=groups[name]
  }
  layer()
  function vertex(x,y,z,u=0,w=0){
    bin.p.push(x,y,z);bin.u.push(u,w);bin.c.push(linear.r,linear.g,linear.b)
  }
  function face(color,a,b,c,d){
    linear.set(color);vertex(...a,0,0);vertex(...b,1,0);vertex(...c,1,1)
    if(d){vertex(...a,0,0);vertex(...c,1,1);vertex(...d,0,1)}
  }
  const geometry={}
  function shape(type,color,x,y,z,w,h,d,rotation=identity){
    if(!geometry[type]){
      const src=type===0?new T.BoxGeometry():type===-1?new T.IcosahedronGeometry(1,0):
        type<0?new T.CylinderGeometry(1,1,1,-type,1,true):new T.CylinderGeometry(1,1,1,type)
      geometry[type]=src.index?src.toNonIndexed():src
    }
    const {position:P,uv:U}=geometry[type].attributes
    transform.compose(v.set(x,y,z),rotation,size.set(w,h,d))
    linear.set(color)
    for(let i=0;i<P.count;i++){
      v.fromBufferAttribute(P,i).applyMatrix4(transform)
      vertex(v.x,v.y,v.z,U.getX(i),U.getY(i))
    }
  }
  const box=(...args)=>shape(0,...args)
  const pill=(c,x,y,z,r,h,n=8)=>shape(n,c,x,y,z,r,h,r)
  function bar(c,r,a,b,n=-5){
    v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2])
    const len=v.length()
    rotation.setFromUnitVectors(upright,v.normalize())
    shape(n,c,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,r,len,r,rotation)
  }
  function rope(c,r,a,b,sag,n=8){
    let p=a
    for(let i=1;i<=n;i++){
      const u=i/n,q=a.map((v,k)=>v+(b[k]-v)*u-(k===1?4*sag*u*(1-u):0))
      bar(c,r,p,q,-4);p=q
    }
  }
  handrails(scene)
  const widthX=-76.065
  // Long boards run parallel to the handrails for all 100 bays.
  layer('deck')
  for(let z=-60;z>-560;z-=5){
    face(0xffffff,[-77.30,3.049,z],[-77.30,3.049,z-5],[-82.70,3.049,z-5],[-82.70,3.049,z])
  }
  for(let i=0;i<31;i++){
    const z=-60-i*5,t=z-5
    layer('beam')
    face(0xd4ba9c,[-77.247,2.74,z],[-77.247,2.74,t],[-77.247,3.052,t],[-77.247,3.052,z])
    layer('stone')
    face(0xffffff,[-76.867,.31,z],[-76.867,.31,t],[-76.867,.92,t],[-76.867,.92,z])
    layer('wet')
    const y=.385+.165*sin((i%20)*16),A=z+2.5,B=t+2.5
    face(0xffffff,[widthX,-.26,A],[widthX,-.26,B],[widthX,y,B],[widthX,y,A])
    face(0xfff1d2,[-76.84,y,A],[widthX,y,A],[widthX,y,B],[-76.84,y,B])
    face(0xfde3ba,[-76.84,-.11,A],[widthX,-.11,A],[widthX,y,A],[-76.84,y,A])
    face(0xfde3ba,[-76.84,-.11,B],[widthX,-.11,B],[widthX,y,B],[-76.84,y,B])
    layer()
    box(0x9e8a73,-76.798,1.01,z-2.5,.118,.16,4.96)
    box(0x41352b,-77.30,2.69,z-2.5,.15,.12,4.98)
    // Gussets and their rivets against the old diagonal cross-members.
    for(const Y of [1.3,2.64]){
      const sign=Y<2?1:-1
      box(rust,-77.28,Y,z,.104,.19,.376)
      for(const off of [-.101,.101])box(patina,-77.207,Y,z+off,.067,.043,.055)
      if(i)face(iron,[-77.25,Y,z-.48],[-77.25,Y,z+.48],[-77.25,Y+sign*.29,z])
    }
    if(i%2===1){
      const X=-75.924
      const H=2.37+rand()*.29
      layer('timber')
      pill(0xffffff,X,(H-.55)/2,z,.259,H+.55,10)
      layer()
      for(const Y of [.38,1.17,H-.09])pill(Y<1?kelp:iron,X,Y,z,.274,.152,8)
      for(let j=0;j<3;j++)pill(j===1?0x946e44:hemp,X,H-.30-j*.082,z,.30,.078,-10)
      pill(0xb09776,X,H+.01,z,.248,.061,9)
      box(iron,-76.69,1.17,z,1.18,.19,.166)
      bar(iron,.079,[X,.80,z],[-77.39,2.75,z])
      if(i<30&&i%8!==7&&i<29)rope(0x917952,.039,[X,H-.42,z],[X,2.05,z-10],.76+rand()*.46)
      if(i%4===1)rope(hemp,.035,[X,H-.34,z],[-77.42,3.61,z+1.7],.28,6)
    }
    if(i%8===4){
      for(const a of [-1,1])bar(0x775640,.063,[-75.92,-.22,z+.297*a],[-76.51,1.46,z+.297*a])
      for(let j=0;j<6;j++)bar(iron,.046,[-75.98-j*.105,.101+j*.28,z-.37],[-75.98-j*.105,.101+j*.28,z+.37])
    }
  }
  // Tapered cast-iron lamps, glazed four-sided lanterns and copper finials.
  function lamp(x,z){
    const dark=0x344440,light=0x7d7461
    for(const [y,r,h,c] of [[3.146,.186,.20,dark],[3.58,.127,.71,dark],[3.94,.14,.11,light],
      [4.04,.101,.105,dark],[5.07,.058,2.15,dark],[6.16,.121,.1,dark],[6.247,.077,.109,light]]){
      pill(c,x,y,z,r,h,8)
    }
    box(dark,x,6.306,z,.394,.055,.394)
    for(let k=0;k<4;k++){
      const a=PI/4+k*PI/2
      const glass=(a,r,y)=>[x+r*sin(a),y,z+r*cos(a)]
      face(k%2?0xe1bd81:0xf6dda4,glass(a,.23,6.33),glass(a+PI/2,.23,6.33),
        glass(a+PI/2,.33,6.907),glass(a,.33,6.907))
      bar(dark,.025,glass(a,.24,6.305),glass(a,.346,6.937))
      face(k===2?patina:dark,glass(a,.40,6.94),glass(a+PI/2,.40,6.94),[x,7.189,z])
    }
    box(dark,x,6.922,z,.581,.067,.581)
    pill(dark,x,7.20,z,.082,.146,7)
    pill(0xc5a164,x,7.314,z,.042,.094,6)
    obstacle(x,z,.48,.48,7.4)
  }
  for(const z of [-64,-92,-120,-148,-176,-204])lamp(-77.91,z)
  function ring(x,y,z){
    for(let i=0;i<24;i++){
      const pt=k=>[x,y+.368*cos(k*tau/24),z+.368*sin(k*tau/24)]
      bar(i%6<2?0xe3d2a4:0xbd4829,.083,pt(i),pt(i+1),-6)
    }
    box(0x685238,x-.086,y+.36,z,.22,.096,.08)
    bar(hemp,.027,[x,y+.41,z],[-77.42,4.16,z+.04])
  }
  for(const z of [-86,-135,-189])ring(-77.189,3.57,z)
  // The deck stays baked. Each walker carries a small local mesh with
  // joints cut at the hip, shoulder and neck as the triangles are emitted.
  const fabric=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true})
  function actor(name){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(bin.p,3).setUsage(T.DynamicDrawUsage))
    g.setAttribute('color',new T.Float32BufferAttribute(bin.c,3))
    g.computeVertexNormals();g.computeBoundingSphere()
    g.boundingSphere.radius+=.65
    const mesh=movable(new T.Mesh(g,fabric))
    mesh.name='Muelle de Hierro • '+name
    scene.add(mesh)
    return mesh
  }
  const cartRoute=t=>shuttle(t+4,10,.85,4,.88)
  // A small ship chandlery handcart and two oak casks.
  function supplies(x,z){
    bin={p:[],u:[],c:[]}
    const wheels=[]
    box(oak,x,3.497,z,1.07,.144,1.78)
    for(const a of [-1,1]){
      const X=x+.61*a
      for(let j=0;j<3;j++)box(0xa17c55,x+.512*a,3.65+j*.143,z,.069,.127,1.71)
      const start=bin.p.length
      for(let j=0;j<14;j++){
        const p=i=>[X,3.43+.376*sin(tau*i/14),z+.376*cos(tau*i/14)]
        bar(iron,.047,p(j),p(j+1),-4)
        if(j%2)bar(oak,.034,[X,3.43,z],p(j),-4)
      }
      wheels.push(hinge(bin.p,start,[X,3.43,z],[1,0,0]))
      bar(0x73573b,.054,[x+.435*a,3.58,z+.77],[x+.435*a,3.87,z+2.34])
    }
    for(const j of [-1,1]){
      const Z=z+.417*j
      pill(0xb78955,x,3.977,Z,.373,.789,10)
      for(const h of [3.677,4.197,4.331])pill(iron,x,h,Z,.387,.042,-10)
    }
    const cart=actor('carretilla'),move=movingObstacle(register,1.4,3.34)
    onFrame(scene,t=>{
      const {turn,distance,travelled}=cartRoute(t)
      cart.rotation.y=turn
      cart.position.set(-80.38,0,-244+distance)
      move(cart.position.x,cart.position.z,4.38,turn)
      for(const rotate of wheels)rotate(cart.geometry.attributes.position,travelled/.376)
    })
  }
  supplies(0,-1.04)
  // Visitors and anglers. Coordinates below are relative to the top of the walkway.
  function visitor(x,z,dir,kind,coat,walk,scale=1){
    bin={p:[],u:[],c:[]}
    const porter=kind==='porter',joints=[]
    const pivot=(start,point,axis,angle)=>{
      const rotate=hinge(bin.p,start,origin(...point),axis)
      joints.push((position,q,swing)=>rotate(position,angle(q,swing)))
    }
    const skin=pick([0xbb7a55,0xcf916d,0xd9a180]),hair=pick([0x43312a,0x251f20,0x65412c])
    const lady=kind==='parasol'||kind==='lady', fisher=kind==='angler', shoes=0x292323
    const trouser=lady?coat:pick([0x35424b,0x3a2a23,0x2a2b2d,0x594632])
    const brim=kind==='boater'||lady?0xd4ad70:fisher?0x3c3b33:0x322e2c
    const origin=(side,y,f)=>[side*scale,3.055+y*scale,f*scale]
    const joint=(c,r,p,q)=>bar(c,r*scale,origin(...p),origin(...q),-6)
    const disc=(c,r,h,p)=>pill(c,...origin(...p),scale*r,h*scale,8)
    const ball=(c,w,h,d,p)=>shape(-1,c,...origin(...p),w*scale,h*scale,d*scale)
    const section=(c,rows)=>{
      for(let n=0;n<rows.length-1;n++){
        const q=(j,[h,w,d,f=0])=>origin(w*cos(j*PI/4),h,f+d*sin(j*PI/4))
        for(let j=0;j<8;j++)face(c,q(j,rows[n]),q(j+1,rows[n]),q(j+1,rows[n+1]),q(j,rows[n+1]))
      }
    }
    for(const a of [-1,1]){
      const start=bin.p.length
      const foot=[a*.109,.086,0],knee=[a*.09,.488,.028]
      ball(shoes,.074,.067,.147,[a*.109,.066,.046])
      if(!lady){joint(trouser,.086,foot,knee);joint(trouser,.108,knee,[a*.08,.923,0])}
      if(walk)pivot(start,[a*.08,.923,0],[1,0,0],(q,swing)=>-a*swing)
    }
    if(lady)section(coat,[[.109,.337,.361,-.037],[.52,.238,.243,-.039],[1.03,.149,.134]])
    section(coat,[[lady?.93:.709,.197,.14],[1.073,lady?.14:.184,.125],[1.345,.219,.154,.016],[1.423,.091,.097,.012]])
    disc(0xf3e7ca,.105,.086,[0,1.44,.016])
    const linen=0xf3e7ca,scarf=fisher||porter?0x9c402d:0x693139
    if(lady){
      section(linen,[[.148,.336,.358,-.037],[.184,.327,.347,-.037]])
      section(scarf,[[1.015,.168,.142],[1.092,.153,.136]])
      ball(hemp,.045,.055,.027,[0,1.056,.144])
      for(const a of [-1,1])joint(linen,.023,[0,1.294,.172],[a*.134,1.381,.103])
    }else{
      for(const h of [1.113,1.203,1.293])ball(hemp,.019,.019,.019,[0,h,.139+(h-1.11)*.14])
      if(fisher||porter){
        disc(scarf,.133,.067,[0,1.405,.018])
        joint(scarf,.036,[0,1.389,.136],[.088,1.235,.158])
      }else{
        for(const a of [-1,1])joint(linen,.025,[a*.126,1.366,.114],[0,1.211,.164])
        joint(scarf,.029,[0,1.404,.124],[0,1.263,.173])
      }
    }
    const head=bin.p.length
    ball(skin,.104,.153,.121,[0,1.573,.029])
    ball(hair,.116,.131,.099,[0,1.613,-.012])
    ball(skin,.035,.033,.036,[0,1.568,.14])
    for(const a of [-1,1]){
      ball(shoes,.014,.019,.016,[a*.043,1.59,.119])
      ball(skin,.023,.041,.029,[a*.086,1.56,.025])
    }
    if(lady)ball(hair,.087,.076,.082,[0,1.546,-.084])
    ball(lady?0x914331:hair,lady?.031:.063,lady?.01:.021,.018,[0,1.521,.12])
    if(fisher)ball(hair,.095,.065,.072,[0,1.49,.079])
    disc(brim,lady?.256:.175,.028,[0,1.68,.026])
    for(const a of [-1,1]){
      ball(shoes,.014,.019,.016,[a*.043,1.59,.119])
      ball(skin,.023,.041,.029,[a*.086,1.56,.025])
    }
    if(lady)ball(hair,.087,.076,.082,[0,1.546,-.084])
    ball(lady?0x914331:hair,lady?.031:.063,lady?.01:.021,.018,[0,1.521,.12])
    if(fisher)ball(hair,.095,.065,.072,[0,1.49,.079])
    disc(brim,lady?.157:.127,.108,[0,1.735,.02])
    disc(lady?0x85402f:0x212629,lady?.168:.13,.032,[0,1.716,.02])
    if(lady)ball(0xc6a170,.10,.066,.057,[.129,1.786,.08])
    pivot(head,[0,1.44,.016],[0,1,0],q=>.45*sin(q))
    const arms=bin.p.length
    for(const a of [-1,1]){
      const start=bin.p.length
      const parasol=kind==='parasol'&&a===1
      const elbow=[a*.253,1.103,parasol?.075:fisher?.111:porter?-.09:.026]
      const hand=parasol?[.237,1.373,.166]:fisher?[a*.036,1.146+a*.037,.388+a*.079]:porter?[a*.435,.815,-.12]:[a*.252,.857,.084]
      joint(coat,.079,[a*.174,1.34,0],elbow)
      joint(coat,.061,elbow,hand)
      joint(fisher||porter?oak:linen,.066,elbow.map((v,i)=>v+.77*(hand[i]-v)),hand)
      ball(skin,.059,.076,.062,hand)
      if(!parasol&&!fisher&&!porter)pivot(start,[a*.174,1.34,0],[1,0,0],
        (q,swing)=>walk?a*1.21*swing:.22*sin(q*1.5+a)-.27)
    }
    if(kind==='parasol'){
      joint(bronze,.019,[.237,1.25,.166],[.285,2.312,.064])
      const pt=(k,r,y)=>origin(.27+r*cos(tau*k/12),y,.08+r*sin(tau*k/12))
      for(let j=0;j<12;j++){
        const c=j%2?0xe8c392:0xf5e3bf
        face(c,pt(j,.617,1.953),pt(j+1,.617,1.953),pt(j+1,.369,2.141),pt(j,.369,2.141))
        face(c,pt(j,.369,2.141),pt(j+1,.369,2.141),pt(j,0,2.234))
      }
    }
    if(fisher){
      const tip=origin(0,2.43,3.61)
      joint(oak,.016,[0,1.068,.22],[0,2.093,2.43])
      joint(0x755233,.011,[0,2.093,2.43],[0,2.43,3.61])
      // The reel and crank move with the angler's grip.
      joint(iron,.012,[0,1.157,.418],[0,1.062,.459])
      for(const a of [-1,1])ball(bronze,.017,.061,.061,[a*.025,1.062,.459])
      joint(hemp,.021,[-.025,1.062,.459],[.025,1.062,.459])
      joint(iron,.009,[.026,1.096,.459],[.074,1.096,.459])
      bar(0xb9b19f,.005,tip,[tip[0]+.23,-.69,tip[2]+.12],-3)
      pivot(arms,[0,1.34,0],[1,0,0],q=>.096*sin(q)+.042*sin(q*3))
      disc(0x6f706a,.149,.311,[-.534,.153,-.09])
      disc(0x303b3c,.123,.014,[-.534,.318,-.09])
    }
    const mesh=actor(kind),move=movingObstacle(register,.46,.46)
    onFrame(scene,t=>{
      const q=t*(1.27+.21*cos(x))+z
      const route=walk&&walk(t)
      const angle=route?route.turn:dir
      const swing=route ? .311*sin(route.travelled*5.71+x)*route.pace : 0
      const reach=porter?1.42:0
      const u=x+reach*sin(angle),v=z+(route?route.distance:0)+reach*cos(angle)-135
      mesh.position.set(u,0,v)
      mesh.rotation.y=angle
      move(u,v,kind==='parasol'?5.44:4.94,angle)
      for(const bend of joints)bend(mesh.geometry.attributes.position,q,swing)
    })
  }
  const black=0x242635, cream=0xd6c5a1
  const pair=t=>shuttle(t+21,16,1,2,.68)
  visitor(-77.96,-141.32,1.69,'angler',0x4c493e)
  visitor(-79.48,-142,0,'parasol',0x964a38,pair,.977)
  visitor(-80.73,-141.66,0,'boater',black,pair,1.02)
  visitor(-78.11,-115.1,1.16,'boater',cream)
  visitor(-78.41,-114.16,1.973,'lady',0x454552,null,.96)
  visitor(-78.21,-94.4,1.26,'angler',0x293642,null,.987)
  visitor(-79.95,-91,0,'boater',0x423325,t=>shuttle(t+6,10,1.21,1.3,.6))
  visitor(-79.35,-78,0,'parasol',cream,t=>shuttle(t+16,12,.82,2.7,.63),.99)
  visitor(-78.26,-163,1.52,'boater',0x383e46,null,1.04)
  visitor(-80.34,-191,0,'lady',0x6c5150,t=>shuttle(t+32,22,.97,2.1,.72))
  visitor(-78.44,-194,1.62,'angler',0x5e5146)
  visitor(-80.38,-109,0,'porter',0x445467,cartRoute)
  for(const [name,batch] of Object.entries(groups)){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(batch.p,3))
    g.setAttribute('color',new T.Float32BufferAttribute(batch.c,3))
    if(name)g.setAttribute('uv',new T.Float32BufferAttribute(batch.u,2))
    g.computeVertexNormals();g.computeBoundingSphere()
    const obj=new T.Mesh(g,materials[name]);obj.name='Muelle de Hierro • '+(name||'1900')
    obj.castShadow=obj.receiveShadow=true
    obj.position.z=-135
    scene.add(obj)
  }
}

// Churruca's open railing has one round handrail, a single flat lower rail
// and a sleeve at each upright. Coordinates here are already in world space.
function handrails(scene){
  const perches=scene.userData.perches??=[]
  const iron=0x303836,edge=0x525956,hand=4.13,mid=3.61
  const tube=new T.CylinderGeometry(.5,.5,1,8,1,true)
  fixedParts(scene,'Muelle de Hierro • barandilla',({place,add,b,disk})=>{
    // Pair of stepped castings at the transition from paving to timber.
    for(const x of [-82.58,-77.42]){
      place(x,3.05,-195)
      add(disk,0,.095,0,.52,.19,.52,iron)
      add(disk,0,.204,0,.45,.046,.45,edge)
      add(disk,0,.614,0,.398,.8,.398,iron)
      for(const h of [.254,.683,.713,.956])add(disk,0,h,0,.419,.021,.419,edge)
      add(disk,0,1.021,0,.464,.135,.464,iron)
      add(disk,0,1.103,0,.477,.032,.477,edge)
      add(disk,0,1.14,0,.385,.052,.385,iron)
      add(disk,0,1.177,0,.24,.032,.24,edge)
      add(disk,0,1.208,0,.128,.044,.128,iron)
      b(0,.554,.197,.211,.184,.021,edge)
      b(0,.554,.21,.19,.16,.012,iron)
      for(const h of [.51,.55,.59])b(0,h,.218,.138,.012,.007,edge)
    }
    function run(x,z,X,Z,n,paint=iron,trim=edge){
      const dx=X-x,dz=Z-z,length=Math.hypot(dx,dz),spacing=length/n
      place(x,0,z,Math.atan2(dx,dz))
      // Split the long runs to keep the software renderer's spatial bins small.
      for(let i=0;i<n;i+=6){
        const d=Math.min(n-i,6)*spacing,center=i*spacing+d/2
        add(tube,0,hand,center,.082,d,.082,trim,0,0,Math.PI/2)
        b(0,mid,center,.036,.061,d,paint)
      }
      // The first post belongs to the previous run or the entrance casting.
      for(let i=1;i<=n;i++){
        const u=i*spacing
        b(0,3.58,u,.079,1.10,.071,paint)
        add(disk,0,hand,u,.14,.095,.14,paint,0,0,Math.PI/2)
        b(0,3.107,u,.124,.132,.124,paint)
      }
      for(let i=0;i<n;i++){
        const t=(i+.5)/n
        perches.push({x:x+t*dx,y:hand+.041,z:z+t*dz})
      }
    }
    for(const x of [-82.58,-77.42])run(x,-195,x,-695,300)
    // Follow the wider stone head on the river side. The seaward edge has
    // a solid parapet. The 1900 view of La Punta shows pale painted rails.
    const light=0xd7d0b9,shade=0xb5ad99
    run(-82.58,-695,-83.78,-695,1)
    run(-77.42,-695,-76.1,-695,1,light,shade)
    run(-76.1,-695,-76.1,-832,82,light,shade)
    run(-76.1,-832,-73.4,-835,3,light,shade)
    run(-73.4,-835,-73.4,-841,4,light,shade)
    run(-73.4,-841,-76.1,-844.5,3,light,shade)
    run(-76.1,-844.5,-83.78,-844.5,5,light,shade)
  })
}
