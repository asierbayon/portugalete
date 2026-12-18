import {tide} from './weather.js'
import {vessel} from './vessels.js'
import {hinge,onFrame} from './motion.js'
import * as T from './three.js'

// A small Cantabrian working boat. All its fittings share a single shaded mesh.
export function fishing(scene,ground,obstacle){
 const {sin,cos,PI,pow,abs,max,sqrt}=Math, tau=2*PI
 let seed=1900
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
 function timber(){
   if(typeof document==='undefined')return null
   const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128
   const g=canvas.getContext('2d'),img=g.createImageData(512,128)
   const f=Array.from({length:128},()=>rnd()*.13)
   for(let i=0;i<65536;i++){
     const x=i%512,y=i>>9,v=y+sin(x*.01227+y*.091)*1.1+sin(x*.02454)*.35
     const b=212+sin(v*3.1)*12+f[y]*180+12*sin(x*.07+sin(y*.24))+rnd()*32-22
     img.data.set([Math.min(b,255),Math.min(b-3,255),Math.min(b-8,255),255],i*4)
   }
   g.putImageData(img,0,0)
   for(let j=0;j<600;j++){
     const x=rnd()*512,y=rnd()*128
     g.strokeStyle=j%2?'rgba(57,35,16,.29)':'rgba(255,255,255,.56)'
     g.lineWidth=.4+rnd();g.beginPath();g.moveTo(x,y);g.lineTo(x+2+pow(rnd(),5)*90,y+rnd());g.stroke()
   }
   const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t
 }
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:timber()})
 const cream=0xffefc8,bronze=0xc28746,wood=0xaa693b,oak=0x69371e,rope=0xd6a975,
       dark=0x382824,teal=0x2a776e,sienna=0x984021,blue=0x294257,skin=0xcd8551
 const vec=(a)=>new T.Vector3(...a),c=new T.Color()
 const at=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u)
 function boat(x,z,yaw,s,hull,hero,load){
   const p=[],uv=[],rgb=[],crew=[]
   function face(col,a,b,d,e,U=0,V=0,u=1,v=1){
     c.set(col)
     function pt(k,i,j){p.push(...k);rgb.push(c.r,c.g,c.b);uv.push(i,j)}
     pt(a,U,V);pt(b,u,V);pt(d,u,v)
     if(e){pt(a,U,V);pt(d,u,v);pt(e,U,v)}
   }
   function line(col,a,b,r,t=r,n=4,caps=false){
     const m=vec(b).sub(vec(a)),len=m.length();m.normalize()
     const h=new T.Vector3()
     if(abs(m.y)>.992)h.set(1,0,0);else h.set(0,1,0)
     const j=h.cross(m).normalize(),k=m.clone().cross(j)
     const arc=(u,s,c)=>vec(u).addScaledVector(j,s*cos(c)).addScaledVector(k,s*sin(c)).toArray()
     let from=arc(a,r,0),to=arc(b,t,0)
     for(let i=1;i<=n;i++){
       const A=arc(a,r,tau*i/n),B=arc(b,t,tau*i/n)
       face(col,from,to,B,A,0,i/n,.2+len*.24,(i+1)/n)
       if(caps){face(col,a,A,from);face(col,b,to,B)}
       from=A;to=B
     }
   }
   function ring(col,X,Y,Z,rx,ry,rz,slices=10,rows=6){
     const pt=(i,j)=>{
       let a=i/slices*tau,b=j/rows*PI
       return [X+rx*sin(a)*sin(b),Y+ry*cos(b),Z+rz*cos(a)*sin(b)]
     }
     for(let a=0;a<slices;a++)for(let b=0;b<rows;b++)face(col,pt(a,b),pt(a+1,b),pt(a+1,b+1),pt(a,b+1),a/slices,b/rows,(a+1)/slices,(b+1)/rows)
   }
   const beam=t=>1.28*pow(max(.0003,1-abs(t)**2.38),.85)
   const sheer=t=>1.04+.42*t*t+.11*t
   const side=(a,t,h)=>[a*(beam(t)*(.67+.33*sqrt(h))),sheer(t)-1.64*(1-h),4.85*t]
   const count=hero?24:14, courses=hero?11:6
   for(let i=0;i<count;i++){
     const a=2*i/count-1,b=2*(i+1)/count-1
     function floor(t,f){return [beam(t)*f*.783,.38+.18*t*t,4.85*t]}
     face(wood,floor(a,1),floor(b,1),floor(b,-1),floor(a,-1),a*3,0,b*3,3)
     for(let sign of [-1,1]){
       const A=side(sign,a,1),B=side(sign,b,1)
       for(let j=0;j<courses;j++){
         const f=j/courses,g=(j+1)/courses
         let paint=g<.49?sienna:j===courses-2?cream:j===courses-1?hull:j%4===0?new T.Color(hull).multiplyScalar(.79):hull
         const A1=side(sign,a,f),B1=side(sign,b,f)
         face(paint,A1,B1,side(sign,b,g),side(sign,a,g),a*2,f*3,b*2,g*3)
         if(hero&&f>.35)line(dark,A1,B1,.008,.008,3)
       }
       line(bronze,A,B,.057,.057,hero?7:4)
       if(hero){
         line(oak,side(sign,a,.762),side(sign,b,.762),.039)
         for(let h of [.66,.84,.946]){
           let [u,v,w]=side(sign,a,h)
           line(dark,[u,v,w],[u+.02*sign,v,w],.016,.016,4,true)
         }
       }
       if(i%2===1)line(oak,floor(a,sign*.99),side(sign*.98,a,1),.046)
     }
   }
   for(let j=-3;j<=3;j++){
     let t=j*.214,u=beam(t)*.96,v=.88+.15*t*t
     for(let b of [-.125,.125])line(j%2?wood:bronze,[-u,v,t*4.85+b],[u,v,t*4.85+b],.14,.14,4,true)
   }
   for(let a of [-1,1]){
     line(oak,[0,-.16,a*4.35],[0,sheer(a)+.28,a*4.93],.098,.065,6,true)
     line(cream,[0,sheer(a)+.12,a*4.88],[0,sheer(a)+.22,a*4.92],.077,.079,6)
   }
   // Stowed lug sail, wooden yard, tiller, hides for the oarlocks and tarred stays.
   const mz=1.36,peak=[0,6.94,mz]
   line(wood,[0,.47,mz],peak,.095,.042,8,true)
   for(const a of [-1,1]){
     line(dark,[a*1.23,1.1,.08],peak,.018,.011)
     line(rope,[a*.97,1.1,2.7],[0,5.7,mz],.013,.013)
     line(dark,[0,sheer(a)+.17,a*4.87],peak,.017,.013)
     if(hero){
       // Lay the oars across the thwarts while the crew fish.
       const u=-.55+.115*a
       line(wood,[u,1.11,-2.67],[u,1.11,1.49],.039,.054,7,true)
       line(bronze,[u,1.11,1.49],[u,1.11,2.47],.064,.093,6,true)
     }else{
       const oar=p.length
       line(wood,[a*.75,1.22,-1.43],[a*1.63,1.05,.17],.041)
       line(wood,[a*1.63,1.05,.17],[a*2.77,.19,2.52],.048,.033)
       line(bronze,[a*2.77,.19,2.52],[a*3.23,-.14,3.32],.079,.11,5,true)
       const dip=hinge(p,oar,[a*1.63,1.05,.17],[1,-.68,-.52*a])
       crew.push((position,t)=>dip(position,.113*sin(1.87*t+z-.91)))
     }
     for(let u of [-.047,.047])line(oak,[a*1.28,.99,u],[a*1.28,1.24,u],.028)
   }
   const A=[-.18,1.53,-2.26],B=[-.18,2.48,3.69]
   line(oak,A,B,.066,.046,7,true)
   for(let i=0;i<16;i++){
     const a=at(A,B,.04+i*.057),b=at(A,B,.04+(i+1)*.057)
     a[1]+=.12;b[1]+=.12
     line(i%3===0?0xe2c397:cream,a,b,.128+rnd()*.03,.139,7,true)
     if(i%2===0)line(rope,a,at(a,b,.081),.17,.17,8)
   }
   line(wood,[0,.42,-4.86],[0,1.48,-4.88],.135,.055)
   line(oak,[0,1.48,-4.88],[.36,1.15,-2.79],.04)
   face(sienna,peak,[0,6.56,mz],[.63,6.63,mz-.8],[.38,6.82,mz-.44])
   // Keep the close crew in the hull's draw call. Pose each rigid section from
   // its bind pose, including its normals so the light follows the sleeves.
   function part(start,pivot){
     const rest=new Float32Array(p.slice(start)),matrix=new T.Matrix4()
     for(let i=0;i<rest.length;i++)rest[i]-=pivot[i%3]
     let normals
     return (point,rotation,length=1)=>{
       normals??=normal.array.slice(start,start+rest.length)
       const m=matrix.makeRotationFromQuaternion(rotation).setPosition(point).elements
       const dst=position.array,n=normal.array
       for(let i=0,j=start;i<rest.length;i+=3,j+=3){
         const x=rest[i],y=rest[i+1],z=rest[i+2]*length
         const u=normals[i],v=normals[i+1],w=normals[i+2]
         for(let k=0;k<3;k++){
           dst[j+k]=m[k]*x+m[k+4]*y+m[k+8]*z+m[k+12]
           n[j+k]=m[k]*u+m[k+4]*v+m[k+8]*w
         }
       }
     }
   }
   function cord(col=rope,r=.016){
     const start=p.length,axis=new T.Vector3(0,0,1),delta=new T.Vector3(),q=new T.Quaternion()
     line(col,[0,0,0],[0,0,1],r,r,5)
     const place=part(start,[0,0,0])
     return (a,b)=>{
       const len=delta.subVectors(b,a).length()
       place(a,q.setFromUnitVectors(axis,delta.normalize()),len)
     }
   }
   function fisher(X,Y,Z,yaw,coat,hat,seated){
     let local=false
     const pt=(u,v,w)=>local?[u,v,w]:[X+u*cos(yaw)+w*sin(yaw),Y+v,Z+w*cos(yaw)-u*sin(yaw)]
     const limb=(col,a,b,r,t)=>line(col,pt(...a),pt(...b),r,t,hero?9:5,true)
     const ball=(col,a,w,h,d)=>ring(col,...pt(...a),w,h,d,hero?10:6,hero?6:4)
     const h=seated?.46:.85
     const wool=seated?cream:sienna,hair=load?0x654b3c:dark
     for(let a of [-1,1]){
       let foot=[a*.19,.09,.26*a],knee=[a*.16,.48,.11+.16*a]
       if(seated){foot=[a*.18,.04,.4];knee=[a*.17,.49,.42]}
       limb(blue,[a*.09,h,0],knee,.131,.094)
       limb(blue,knee,foot,.108,.072)
       ball(dark,foot,.085,.077,.165)
     }
     local=hero
     const waist=p.length
     limb(coat,[0,h-.035,0],[0,h+.53,.105],.216,.245)
     limb(sienna,[0,h+.06,.03],[0,h+.117,.04],.222,.221)
     ball(coat,[0,h+.509,.111],.29,.113,.217)
     for(const dy of [.18,.264,.348])ball(bronze,[0,h+dy,.228+.23*dy],.019,.019,.02)
     ball(wool,[0,h+.6,.13],.166,.083,.17)
     limb(wool,[0,h+.592,.274],[.124,h+.407,.305],.044,.024)
     limb(wool,[0,h+.592,.274],[-.046,h+.544,.334],.039,.037)
     limb(wool,[-.046,h+.544,.334],[-.077,h+.439,.346],.037,.027)
     const torso=hero&&part(waist,[0,h,0]),neck=p.length
     ball(skin,[0,h+.744,.183],.113,.158,.116)
     ball(hair,[0,h+.742,.124],.122,.134,.093)
     for(const a of [-1,1]){
       ball(dark,[a*.047,h+.766,.286],.014,.018,.015)
       ball(skin,[a*.107,h+.732,.168],.021,.041,.025)
       limb(hair,[0,h+.703,.301],[a*.063,h+.689,.271],.016,.012)
     }
     if(!seated)ball(hair,[0,h+.646,.216],.108,.078,.091)
     ball(skin,[0,h+.745,.278],.041,.05,.055)
     ball(hat,[0,h+.854,.178],.176,.07,.178)
     ball(hat,[0,h+.891,.177],.137,.054,.133)
     limb(hat,[0,h+.93,.177],[0,h+.972,.177],.017,.014)
     if(!hero){
       for(let a of [-1,1]){
         const elbow=[a*.33,h+.25,.28],hand=[a*.18,h+.32,.55]
         limb(coat,[a*.216,h+.54,.1],elbow,.102,.078)
         limb(coat,elbow,hand,.085,.061)
         limb(wool,at(elbow,hand,.72),at(elbow,hand,.9),.072,.069)
         ball(skin,hand,.065,.061,.084)
         ball(skin,[a*.139,h+.352,.558],.033,.033,.041)
       }
       const bend=hinge(p,waist,pt(0,h,0),[cos(yaw),0,-sin(yaw)])
       crew.push((position,t)=>{
         const q=t*(seated?1.42:1.87)+X+Z+z
         bend(position,.07+(seated?.112:.23)*sin(q)+.036*sin(q*2))
       })
       return
     }
     const head=part(neck,[0,h+.59,.13])
     const hip=vec([X,Y+h,Z]),heading=new T.Quaternion().setFromAxisAngle(vec([0,1,0]),yaw)
     const angles=new T.Euler(),body=new T.Quaternion(),look=new T.Quaternion(),chin=new T.Vector3()
     const {lerp,smoothstep}=T.MathUtils
     function arm(side){
       const shoulder=[side*.216,h+.53,.1],elbow=[side*.216,h+.21,.1],hand=[side*.216,h+.21,.41]
       const start=p.length
       limb(coat,shoulder,elbow,.105,.078)
       ball(coat,elbow,.082,.082,.082)
       const upper=part(start,shoulder),joint=p.length
       limb(coat,elbow,hand,.085,.061)
       limb(wool,at(elbow,hand,.72),at(elbow,hand,.9),.072,.069)
       const waves=!seated&&side<0
       ball(skin,hand,.067,waves?.047:.062,waves?.068:.084)
       ball(skin,[hand[0]-side*.048,hand[1]+.035,hand[2]],.033,.033,.041)
       const lower=part(joint,elbow)
       let fingers
       if(waves){
         const start=p.length
         for(let i=0;i<4;i++){
           const x=hand[0]+(i-1.5)*.029
           const tip=[x+(i-1.5)*.004,hand[1],hand[2]+(i===0?.109:i===2?.142:.131)]
           limb(skin,[x,hand[1],hand[2]+.025],tip,.019,.014)
           ball(skin,tip,.014,.014,.014)
         }
         fingers=part(start,[hand[0],hand[1],hand[2]+.025])
       }
       const base=new T.Vector3(),bend=new T.Vector3(),grip=new T.Vector3(),q=new T.Quaternion()
       if(seated){
         // Solve both elbows from the grips on the same rigid handle.
         const down=vec([0,-1,0]),forward=vec([0,0,1]),axis=new T.Vector3()
         return target=>{
           base.set(side*.216,.53,.1).applyQuaternion(body).add(hip)
           const d=axis.subVectors(target,base).length()
           axis.normalize()
           const along=(d*d+.32**2-.31**2)/(2*d)
           bend.set(side*.58,-1,0).applyQuaternion(body)
           bend.addScaledVector(axis,-bend.dot(axis)).setLength(sqrt(max(0,.32**2-along**2)))
           bend.addScaledVector(axis,along).add(base)
           upper(base,q.setFromUnitVectors(down,grip.subVectors(bend,base).normalize()))
           lower(bend,q.setFromUnitVectors(forward,grip.subVectors(target,bend).normalize()))
         }
       }
       return (pull,lift=0,swing=0,open=0)=>{
         base.set(side*.216,.53,.1).applyQuaternion(body).add(hip)
         const reach=lerp(-.88+.99*pull,-.26,lift)
         const raise=lerp(.23+.18*pull,2.07,lift)
         q.setFromEuler(angles.set(reach,0,side*raise,'ZXY')).premultiply(body)
         upper(base,q)
         bend.set(0,-.32,0).applyQuaternion(q).add(base)
         const curl=lerp(.42-1.45*pull,-1.43,lift)
         q.setFromEuler(angles.set(curl,-side*.51*(1-lift),swing,'ZYX')).premultiply(body)
         lower(bend,q)
         grip.set(0,0,.31).applyQuaternion(q).add(bend)
         if(fingers){
           base.set(0,0,.025).applyQuaternion(q).add(grip)
           q.setFromEuler(angles.set(curl+1.74*(1-open),-side*.51*(1-lift),1.42*swing,'ZYX')).premultiply(body)
           fingers(base,q)
         }
         return grip
       }
     }
     function pose(lean,twist,roll,nod,turn,tilt){
       body.setFromEuler(angles.set(lean,twist,roll,'YXZ')).premultiply(heading)
       torso(hip,body)
       chin.set(0,.59,.13).applyQuaternion(body).add(hip)
       look.setFromEuler(angles.set(nod,turn,tilt,'YXZ')).premultiply(body)
       head(chin,look)
     }
     const left=arm(1),right=arm(-1)
     if(seated){
       const start=p.length
       line(oak,[0,0,-.36],[0,0,.32],.037,.032,8,true)
       for(const z of [-.31,0,.27])line(bronze,[0,0,z],[0,0,z+.04],.039,.039,8)
       const handle=part(start,[0,0,0])
       // Bend the cane progressively towards the tip under tension.
       const cane=Array.from({length:6},(_,i)=>{
         const start=p.length,r=.032-.0034*i
         line(wood,[0,0,0],[0,0,.42],r,r-.0034,6)
         if(i%2===0)line(dark,[0,0,.36],[0,0,.42],r+.002,r+.002,6)
         return part(start,[0,0,0])
       })
       const thread=cord(cream,.009),cork=p.length
       ring(cream,0,.014,0,.078,.11,.078)
       ring(0xe2421a,0,.088,0,.072,.08,.072)
       line(dark,[0,-.16,0],[0,.19,0],.012,.01)
       const float=part(cork,[0,0,0])
       const center=new T.Vector3(),axis=new T.Vector3(),tip=new T.Vector3(),bob=new T.Vector3()
       const q=new T.Quaternion(),up=vec([0,1,0]),vertical=new T.Vector3()
       crew.push((_,t)=>{
         const cycle=(t+.24*sin(.71*t))%9.7
         const tug=smoothstep(cycle,3.2,3.54)*(1-smoothstep(cycle,3.72,4.1))
         const lift=smoothstep(cycle,3.66,4.24)*(1-smoothstep(cycle,4.63,6.28))
         const glance=smoothstep(t,1,1.8)*(1-smoothstep(t,2.32,2.97))
         pose(.08+.07*tug-.19*lift,-.09,.026*sin(t*1.6),.14-.24*lift-.2*glance,-.35+1.32*glance,0)
         const elevation=.38+.042*sin(t*1.87)-.09*tug+.64*lift
         const bearing=.79+.035*sin(.92*t)
         center.set(.02,.42+.13*lift,.5-.06*lift).applyQuaternion(body).add(hip)
         function aim(angle){
           q.setFromEuler(angles.set(-angle,bearing,0,'YXZ'))
           axis.set(0,0,1).applyQuaternion(q)
         }
         aim(elevation)
         handle(center,q)
         left(tip.copy(center).addScaledVector(axis,-.122))
         right(tip.copy(center).addScaledVector(axis,.122))
         tip.copy(center).addScaledVector(axis,.32)
         for(let i=0;i<cane.length;i++){
           aim(elevation-(.18+.37*tug+.54*lift)*((i+1)/cane.length)**2)
           cane[i](tip,q)
           tip.addScaledVector(axis,.416)
         }
         // Express the water plane in hull space so roll and heave don't
         // carry the float out of the river.
         vertical.copy(up).applyQuaternion(q.copy(mesh.quaternion).invert())
         bob.set(3.02+.06*sin(1.24*t)-.31*lift,0,4.28+.08*cos(t)-.28*lift)
         bob.y=((tide(t)-mesh.position.y)/s-bob.dot(vertical))/vertical.y+.018*sin(4*t)-.23*tug
         float(bob,q.setFromUnitVectors(up,vertical))
         thread(tip,bob)
       })
       return
     }
     const lead=cord(),span=cord(),rail=vec(knot(2,.08))
     const basketRim=vec([.64,1.46,-3.1])
     crew.push((_,t)=>{
       // Stagger the grips. Take the weight with the back, then recover
       // more slowly while the other hand reaches down for the line.
       const phase=2.04*t+.28*sin(1.17*t)
       const haul=.5+.5*sin(phase-.31*cos(phase))
       // The fisherman at the stern spots the gull, drops the line into
       // the creel and gives two waves before going back to work.
       const attention=smoothstep(t,.18,.8)*(1-smoothstep(t,3.16,3.87))
       const release=smoothstep(t,.47,.83)*(1-smoothstep(t,3.14,3.54))
       const lift=smoothstep(t,.82,1.42)*(1-smoothstep(t,2.6,3.15))
       const swing=.47*sin((t-1.38)*9.1)*lift
       const lean=lerp(.31*(1-haul)-.07,-.14,attention)
       pose(lean,.14*sin(phase-.7)*(1-attention),.043*cos(phase),
         lerp(.24-.13*haul,-.12,attention),.23*sin(phase+.6)*(1-attention),-.08*attention)
       const a=left(lerp(haul,.31,attention))
       const b=right(.5+.45*sin(phase-2.35),lift,swing,release)
       lead(rail,a);span(a,b.lerp(basketRim,release))
     })
   }
   const knot=(i,j)=>{
     const z=-2.53+i*.113+.03*sin(i*.542)+.01*j
     return [beam(z/4.85)+.062-.122*j+.047*sin(i*.49+j),sheer(z/4.85)+.064-.78*j+.062*cos(i*.43),z]
   }
   const crewStart=p.length
   fisher(.44,.38,-2.49,2.39,load?0xf3d09e:0xd59a39,blue,false)
   if(hero)fisher(.49,.61,2.17,1.35,blue,0x852e1c,true)
   else if(load)fisher(.34,.51,2.17,.24,blue,0x852e1c,true)
   const crewSize=p.length-crewStart
   // Wicker creels, a rolled hawser, cork floats and a net drying over the rail.
   function basket(a,b,y,r){
     line(wood,[a,y,b],[a,y+.45,b],r*.74,r,10)
     line(dark,[a,y+.4,b],[a,y+.41,b],r*.97,r*.97,10,true)
     for(let i=0;i<10;i++){
       const u=cos(i*tau/10)*r,v=sin(i*tau/10)*r
       line(bronze,[a+u*.74,y,b+v*.74],[a+u,y+.46,b+v],.017,.017,3)
     }
     for(let j=0;j<=4;j++){
       const h=y+.108*j,R=r*(.76+.065*j)
       line(rope,[a,h,b],[a,h+.028,b],R,R,10)
     }
   }
   basket(.35,-3.17,.99,.31);basket(-.38,-3.17,.99,.29)
   if(hero){
     basket(-.47,2.85,.91,.27)
     for(let j=0;j<6;j++)for(let i=0;i<20;i++){
       const r=.18+j*.028
       const arc=a=>[.57+r*cos(a),1.06+r*.085*sin(a),1+r*sin(a)]
       line(rope,arc(i*tau/20),arc((i+1)*tau/20),.017,.017,4)
     }
     for(let i=0;i<17;i++){
       if(i%3===0)ring(bronze,...knot(i,.08),.08,.08,.085,6,4)
       for(let j=0;j<7;j++)for(let a of [-1,1])line(0x423f2b,knot(i,(j+(a<0))/7),knot(i+1,(j+(a>0))/7),.009,.009,3)
     }
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals()
   const mesh=new T.Mesh(geo,mat)
   mesh.rotation.y=yaw;mesh.position.set(x,0,z);mesh.scale.setScalar(s)
   mesh.castShadow=mesh.receiveShadow=true;mesh.name='Arrantzaleak'
   scene.add(mesh)
   const ship=vessel(mesh,obstacle,2.56*s,9.7*s,2.28*s)
   ship.mast(mz,.5,.5,6.94)
   const perch=new T.Vector3()
   ;(scene.userData.perches??=[]).push(perch)
   ship.attach(6.94,mz,(x,z,y)=>perch.set(x,y,z))
   const {position,normal}=geo.attributes
   if(hero)normal.setUsage(T.DynamicDrawUsage)
   position.setUsage(T.DynamicDrawUsage)
   onFrame(scene,t=>{
     const q=t*1.66+x+z
     const drift=(hero?.67:2.24)*sin(.23*t+z)+.17*sin(q)
     mesh.position.set(x+drift*sin(yaw),tide(t)+.105*sin(q),z+drift*cos(yaw))
     mesh.rotation.set(.027*sin(q*.81),yaw+(hero?.068:.129)*sin(.37*t+z),.058*cos(q),'YXZ')
     for(const work of crew)work(position,t)
     if(hero){
       for(const attribute of [position,normal]){
         attribute.clearUpdateRanges()
         attribute.addUpdateRange(crewStart,crewSize)
         attribute.needsUpdate=true
       }
     }
     ship.sync()
   })
 }
 // Keep the two fishermen on opposite sides of the mast in the opening view.
 boat(-50.2,-162.4,1.42,1.09,teal,true,false)
 boat(-71,-136,.18,.99,0x883b24,false,true)
 boat(-66,65,2.73,.95,0x385b73,false,false)
 boat(61,122,.21,.98,teal,false,true)
 boat(-64,259,3.01,1.01,0x8d3e2b,false,false)
}
