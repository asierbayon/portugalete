import {movingParts} from './motion.js'
import {minutes} from './weather.js'
// Portugalete passenger terminus. Nine bays, two-window end elevations,
// roof clock and platform arrangement after Gillman and the Zubiaurre view.
// See docs/portugalete-1900.md. Train stock and track lengths are illustrative.
import {passengerTrain} from './traffic.js'
import {railway} from './railway.js'
import * as T from './three.js'
export function terminus(scene,obstacle,chimneys=[]){
 const frame=new T.Object3D(), parts=new Map(), tint=new T.Color()
 const cube=new T.BoxGeometry(), disk=new T.CylinderGeometry(.5,.5,1,12)
 const dome=new T.SphereGeometry(.5,12,7,0,Math.PI*2,0,Math.PI/2)
 const plaster=0xd1b695,cream=0xe9d7b7,dark=0x312d2b,brick=0xa38268,slate=0x464e53
 const iron=0x344440,oak=0x6c4233,glass=0x435663
 const {PI,cos,sin}=Math
 function add(g,c,x,y,z,w,h,d,a=0,pitch=0,roll=0){
   frame.position.set(x,y,z);frame.rotation.set(pitch,a,roll,'YXZ')
   frame.scale.set(w,h,d);frame.updateMatrix()
   if(!parts.has(g))parts.set(g,[])
   parts.get(g).push([frame.matrix.clone(),c])
 }
 const b=(...args)=>add(cube,...args)
 const X=-86,Z=198
 b(0x998370,X,3.39,258,11.4,.67,190)
 b(cream,-91.56,3.71,258,.34,.12,190)
 b(0xb2a085,-101.14,3.39,258,3.22,.67,190)
 b(cream,-99.62,3.71,258,.31,.12,190)
 b(plaster,X,9.16,Z,8.92,10.96,29.55)
 for(const [h,w,c] of [[3.97,.62,brick],[7.98,.35,cream],[8.22,.14,brick],[12.56,.29,cream],[14.43,.32,brick],[14.68,.3,cream]]){
   b(c,X,h,Z,9.33,w,30.06)
 }
 for(let k=0;k<4;k++){
   const a=k*PI/2, count=k%2?2:9, span=k%2?8.92:29.55, depth=k%2?14.775:4.46
   function wall(c,q,y,out,w,h,d){
     add(cube,c,X+(depth+out)*cos(a)+q*sin(a),y,Z-(depth+out)*sin(a)+q*cos(a),d,h,w,a)
   }
   for(let i=0;i<count;i++){
     const q=span*((i+.5)/count-.5)
     for(let j=0;j<2;j++){
       const y=j?10.37:5.61,w=j?1.46:1.88,h=j?2.45:3.59
       wall(cream,q,y,.044,w+.35,h+.3,.16);wall(dark,q,y,.14,w,h,.11)
       wall(glass,q,y+.06,.21,w-.2,h-.3,.05)
       wall(cream,q,y+.32,.25,.075,h-.6,.05);wall(cream,q,y+.6,.26,w-.16,.069,.07)
       wall(cream,q,y+h/2+.19,.12,w+.62,.19,.39)
       if(!j)wall(oak,q,4.43,.26,w-.14,1.03,.08)
     }
     const circle=(q,h,out,size,c)=>add(disk,c,X+(depth+out)*cos(a)+q*sin(a),h,Z-(depth+out)*sin(a)+q*cos(a),size,.1,size,a,0,PI/2)
     circle(q,13.35,.05,1.19,cream);circle(q,13.35,.13,.86,dark)
     wall(plaster,q,12.99,.22,1.38,.41,.08)
   }
   for(const q of [-span/2+.26,span/2-.26])for(let j=0;j<21;j++)wall(cream,q,4.04+j*.493,.11,.67,.44,.27)
 }
 // Tiled hip roof, finials and the four-face clock.
 for(let i=0;i<16;i++)b(i%2?0x69544a:0x755c51,X,14.9+i*.162,Z,9.82-i*.564,.19,30.48-i*.55)
 for(const s of [-1,1]){
   b(brick,X,17,Z+10.8*s,.67,2.26,.87)
   b(cream,X,18.11,Z+10.8*s,.93,.27,1.05)
 }
 b(iron,X,18.59,Z,3.02,3.28,3.02)
 for(let k=0;k<4;k++){
   const a=k*PI/2
   add(disk,cream,X+cos(a)*1.54,18.88,Z-sin(a)*1.54,1.95,.16,1.95,a,0,PI/2)
   for(let j=0;j<12;j++){
     const t=j*PI/6
     b(dark,X+cos(a)*1.649+sin(a)*.8*sin(t),18.88+.8*cos(t),Z-sin(a)*1.649+cos(a)*.8*sin(t),.052,.125,.06,a,t)
   }
 }
 movingParts(scene,'Estación • reloj',(t,{place,b})=>{
   for(let k=0;k<4;k++){
     const a=k*PI/2
     place(X+cos(a)*1.65,18.88,Z-sin(a)*1.65,a+PI/2)
     for(const [period,length] of [[60,.7],[720,.47]]){
       const theta=minutes(t)*2*PI/period
       b(sin(theta)*length/2,cos(theta)*length/2,period===60?.02:0,.07,length,.04,dark,0,-theta)
     }
   }
 })
 b(cream,X,20.18,Z,3.54,.22,3.54)
 add(dome,slate,X,20.31,Z,3.27,2.97,3.27)
 b(iron,X,22.41,Z,.093,1.84,.093)
 b(slate,-92.43,7.61,Z,4.31,.14,30.13,0,0,.12)
 b(slate,X,7.55,Z-15.86,9.23,.15,2.55,0,-.14)
 for(let j=0;j<10;j++)b(iron,-92.31,7.31,183.4+3.22*j,4.18,.12,.11,0,0,.19)
 obstacle(X,Z,9.74,30.4,17.53);obstacle(X,Z,3.6,3.6,23.45)
 obstacle(-92.43,Z,4.35,30.15,7.8)
 // The goods shed shares the passenger building's stone trim. Keep the
 // platform edge and both tracks clear along the full length of the shed.
 function goodsShed(){
   const z=250,half=4.1,length=62,bay=5.1
   const clay=0x995744,stone=0x8a7564,paint=0x355851,wood=0x92583a
   const gable=new T.Shape()
   gable.moveTo(-half,0);gable.lineTo(half,0);gable.lineTo(0,1.42);gable.closePath()
   const roofEnd=new T.ExtrudeGeometry(gable,{depth:length,bevelEnabled:false})
   b(plaster,X,5.76,z,half*2,4.22,length)
   add(roofEnd,plaster,X,7.85,z-length/2,1,1,1)
   b(stone,X,4.06,z,8.38,.72,62.18)
   b(cream,X,4.46,z,8.43,.12,62.23)
   b(clay,X,7.52,z,8.44,.32,62.24)
   b(cream,X,7.36,z,8.46,.1,62.26)
   // Folded seams run down each slope. Raised roof lights sit over the
   // four pairs of loading doors, with a separate flight clearance apiece.
   const zinc=0x69777a,lightGlass=0x789299
   for(const s of [-1,1]){
     const roll=-s*.34
     b(slate,X+s*2.41,8.5,z,5.14,.19,63,0,0,roll)
     for(let i=-24;i<=24;i++)b(0x556064,X+s*2.45,8.6,z+i*bay/4,5.04,.074,.056,0,0,roll)
     b(iron,X+s*4.82,7.61,z,.15,.23,63)
     b(zinc,X+s*4.85,7.74,z,.14,.064,63)
     for(let i=-2;i<=2;i++){
       const drain=z+i*3*bay
       b(iron,X+s*4.49,5.52,drain,.14,3.6,.14)
       b(iron,X+s*4.65,7.44,drain,.49,.14,.14,0,0,s*.74)
       for(const h of [4.21,6.85])b(zinc,X+s*4.47,h,drain,.23,.1,.2)
     }
   }
   b(iron,X,9.42,z,.32,.2,63.1)
   obstacle(X,z,9.84,63.1,9.53)
   for(const i of [-1.5,-.5,.5,1.5]){
     const center=z+i*3*bay
     b(paint,X,9.16,center,2.94,.76,7.2)
     add(roofEnd,paint,X,9.53,center-3.6,1.47/half,.44,7.2/length)
     for(const s of [-1,1]){
       const roll=-s*.4
       b(lightGlass,X+s*.77,9.89,center,1.69,.1,7.26,0,0,roll)
       b(iron,X+s*1.53,9.54,center,.12,.16,7.4)
       for(let j=-4;j<=4;j++)b(iron,X+s*.79,9.94,center+j*.9,1.73,.1,.08,0,0,roll)
     }
     b(zinc,X,10.27,center,.19,.14,7.45)
     obstacle(X,center,3.22,7.45,10.35)
   }

   // Work in the plane of each elevation, with positive depth facing out.
   for(let k=0;k<4;k++){
     const a=k*PI/2,side=k%2,depth=side?half:length/2
     function face(c,u,y,out,w,h,d,roll=0){
       b(c,X+u*cos(a)+(depth+out)*sin(a),y,z-u*sin(a)+(depth+out)*cos(a),w,h,d,a,0,roll)
     }
     function windowBay(u,w){
       face(clay,u,6.04,.05,w+.55,1.93,.18)
       face(cream,u,6.91,.13,w+.69,.18,.23)
       face(cream,u,5.08,.14,w+.7,.16,.31)
       face(paint,u,6,.15,w+.16,1.61,.11)
       face(glass,u,6,.21,w,1.42,.04)
       face(cream,u,6.16,.24,w,.066,.05)
       for(const q of (w>2?[-.25,0,.25]:[0]))face(cream,u+q*w,6,.24,.063,1.45,.06)
     }
     function loadingDoor(u){
       face(clay,u,5.43,.07,3.74,3.48,.19)
       face(dark,u,5.34,.18,3.32,3.24,.08)
       face(cream,u,7.07,.17,3.97,.2,.27)
       face(iron,u,6.84,.28,4.33,.11,.12)
       for(const s of [-1,1]){
         const q=u+s*.8
         face(wood,q,5.25,.23,1.56,2.96,.09)
         for(const v of [-.7,.7])face(oak,q+v,5.25,.3,.13,2.97,.08)
         for(const h of [3.92,5.25,6.59])face(oak,q,h,.3,1.34,.14,.09)
         for(const j of [-1,1])face(oak,q,5.25+j*.66,.29,1.79,.13,.07,s*j*.76)
         face(iron,q-s*.51,5.19,.38,.09,.39,.11)
       }
     }
     if(side){
       for(let i=0;i<=12;i++){
         const u=(i-6)*bay
         face(clay,u,5.68,.09,.45,3.95,.27)
         face(stone,u,4.06,.13,.61,.72,.33)
         for(const h of [4.48,7.29])face(cream,u,h,.14,.62,.17,.35)
         if(i===12)break
         if(i%3===1)loadingDoor(u+bay/2)
         else windowBay(u+bay/2,2.64)
       }
     }else{
       loadingDoor(0)
       for(const s of [-1,1]){
         windowBay(s*2.79,.85)
         face(clay,s*3.96,5.68,.04,.56,3.95,.4)
         face(stone,s*3.96,4.06,.08,.71,.72,.43)
         for(const h of [4.48,7.29])face(cream,s*3.96,h,.1,.73,.17,.45)
         face(cream,s*2.37,8.41,.46,5.13,.22,.16,-s*.34)
       }
       // A louvred oculus below each bargeboard echoes the station attic.
       for(const [out,size,c] of [[.1,1.23,clay],[.18,1,cream],[.25,.8,dark]])
         add(disk,c,X,8.26,z+cos(a)*(depth+out),size,.12,size,a,PI/2)
       for(let j=-1;j<=1;j++)face(paint,0,8.26+j*.17,.33,.76-.1*Math.abs(j),.08,.08)
     }
   }

   // Enamel signs on the two gables share one painted surface.
   if(typeof document!=='undefined'){
     const board=document.createElement('canvas')
     board.width=512;board.height=128
     const ctx=board.getContext('2d')
     ctx.fillStyle='#21423f';ctx.fillRect(0,0,512,128)
     ctx.fillStyle=ctx.strokeStyle='#ffe5ae'
     ctx.lineWidth=5;ctx.strokeRect(9,9,494,110)
     ctx.textAlign='center';ctx.font='bold 82px Georgia, serif'
     ctx.fillText('MERCANCÍAS',256,94,455)
     const map=new T.CanvasTexture(board)
     map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
     const signs=new T.InstancedMesh(new T.PlaneGeometry(3.56,.63),new T.MeshLambertMaterial({map}),2)
     for(const [i,s] of [[0,1],[1,-1]]){
       b(iron,X,7.25,z+s*31.34,3.64,.7,.16)
       signs.setMatrixAt(i,new T.Matrix4().makeRotationY(i*PI).setPosition(X,7.25,z+s*31.43))
     }
     signs.name='Estación • mercancías'
     scene.add(signs)
   }

   // Leave each door clear. Stow cases beneath the windows and casks
   // alongside the jambs, within the narrow strip behind the platform edge.
   function crate(x,y,v,a){
     const c=cos(a),s=sin(a)
     b(0xbb8650,x,y+.36,v,.93,.72,.67,a)
     for(const j of [-1,1]){
       b(oak,x+j*.34*c,y+.37,v-j*.34*s,.086,.74,.71,a)
       b(0xe0b577,x,y+.36+j*.29,v,.97,.083,.72,a)
     }
   }
   function cask(x,v){
     add(disk,wood,x,4.18,v,.65,.91,.65)
     for(const h of [3.81,4.12,4.53])add(disk,iron,x,h,v,.68,.064,.68)
     add(disk,0xc49763,x,4.64,v,.58,.027,.58)
   }
   for(const s of [-1,1]){
     const end=z+s*31.76
     crate(X-2.75,3.725,end,.08*s)
     crate(X-2.69,4.465,end,-.18*s)
     cask(X+2.45,end);cask(X+3.2,end+.13*s)
     obstacle(X,end,7.32,1.2,5.21)
     const x=X+s*4.76
     for(const v of [z-5.5*bay,z+2.5*bay]){
       crate(x,3.725,v,PI/2+.05)
       cask(x,v+.96)
     }
   }
 }
 goodsShed()
 railway(scene,b,obstacle)
 for(let i=0;i<53;i++){
   const z=162+i*3.5
   b(iron,-102.76,4.37,z,.11,1.38,.11)
   for(const h of [3.96,4.91])b(iron,-102.76,h,z+1.75,.07,.08,3.56)
   for(let j=1;j<7;j++)b(iron,-102.76,4.32,z+j*.5,.048,1.28,.048)
 }
 passengerTrain(scene,obstacle,chimneys)
 const mat=new T.MeshLambertMaterial()
 for(const [geometry,items] of parts){
   const group=new T.InstancedMesh(geometry,mat,items.length)
   items.forEach(([m,c],i)=>{group.setMatrixAt(i,m);group.setColorAt(i,tint.setHex(c))})
   group.castShadow=group.receiveShadow=true
   group.userData.cullSmallParts=geometry===cube||geometry===disk
   group.name='Bilbao–Portugalete • passenger terminus'
   scene.add(group)
 }
}
