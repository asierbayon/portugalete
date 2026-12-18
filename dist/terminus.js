// Portugalete passenger terminus. Nine bays, two-window end elevations,
// roof clock and platform arrangement after Gillman and the Zubiaurre view.
// See docs/portugalete-1900.md. Train stock and track lengths are illustrative.
import * as T from './three.js'
export function terminus(scene,obstacle){
 const frame=new T.Object3D(), parts=new Map(), tint=new T.Color()
 const cube=new T.BoxGeometry(), disk=new T.CylinderGeometry(.5,.5,1,12)
 const dome=new T.SphereGeometry(.5,12,7,0,Math.PI*2,0,Math.PI/2)
 const plaster=0xd1b695,cream=0xe9d7b7,dark=0x312d2b,brick=0xa38268,slate=0x464e53
 const black=0x262d2e, iron=0x344440,oak=0x6c4233,glass=0x435663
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
   b(dark,X+cos(a)*1.65,19.18,Z-sin(a)*1.65,.08,.69,.083,a)
   b(dark,X+cos(a)*1.65+sin(a)*.23,18.88,Z-sin(a)*1.65+cos(a)*.23,.08,.09,.58,a)
 }
 b(cream,X,20.18,Z,3.54,.22,3.54)
 add(dome,slate,X,20.31,Z,3.27,2.97,3.27)
 b(iron,X,22.41,Z,.093,1.84,.093)
 b(slate,-92.43,7.61,Z,4.31,.14,30.13,0,0,.12)
 b(slate,X,7.55,Z-15.86,9.23,.15,2.55,0,-.14)
 for(let j=0;j<10;j++)b(iron,-92.31,7.31,183.4+3.22*j,4.18,.12,.11,0,0,.19)
 obstacle(X,Z,9.74,30.4,17.53);obstacle(X,Z,3.6,3.6,23.45)
 obstacle(-92.43,Z,4.35,30.15,7.8)
 // Low goods shed beyond the waiting room.
 b(0xa18d77,X,5.73,250,8.19,4.15,62)
 for(const s of [-1,1])b(slate,X+s*2.37,8.55,250,5.06,.21,63,0,0,-s*.32)
 for(let i=0;i<15;i++){
   b(oak,X+4.16,5.69,221+i*4,.22,4.17,.18)
   b(glass,X+4.15,6.49,223+i*4,.17,1.18,2.51)
   b(cream,X+4.28,6.47,223+i*4,.09,.093,2.53)
 }
 obstacle(X,250,9.8,63,9.53)
 // Two terminal lines with a platform fence. Turn inland at the upstream end.
 const bend=z=>Math.max(0,z-397)**2*.0058
 for(let i=0;i<92;i++){
   const z=162+i*3.5, angle=Math.atan2(bend(z)-bend(z+3.5),3.5),x=bend(z+1.75)
   const len=3.5/cos(angle)+.07
   b(0x786858,-95.54-x,3.19,z+1.75,7.69,.22,len,angle)
   for(const rail of [-93.56,-97.58]){
     for(const s of [-1,1])b(black,rail-x+s*.824,3.49,z+1.75,.119,.13,len,angle)
     for(let k=0;k<4;k++)b(0x493427,rail-bend(z+k*.875),3.37,z+k*.875,2.66,.14,.24,angle)
   }
   if(i>=53)continue
   b(iron,-102.76,4.37,z,.11,1.38,.11)
   for(const h of [3.96,4.91])b(iron,-102.76,h,z+1.75,.07,.08,3.56)
   for(let j=1;j<7;j++)b(iron,-102.76,4.32,z+j*.5,.048,1.28,.048)
 }
 for(let i=0;i<4;i++){
   const z=200+13.8*i,x=-93.56
   b(black,x,4.33,z,2.82,.51,13.12)
   b(0x623626,x,5.84,z,2.68,2.54,12.65)
   b(slate,x,7.19,z,2.98,.34,13.05)
   for(const s of [-1,1]){
     for(const k of [-4.29,-3.05,3.05,4.29])add(disk,black,x+s*.99,3.97,z+k,.91,.2,.91,0,0,PI/2)
     for(let j=-4;j<=4;j++){
       b(0xbf9556,x+s*1.354,6.04,z+j*1.35,.06,1.22,1.08)
       b(0x303d42,x+s*1.4,6.04,z+j*1.35,.052,1.09,.93)
     }
   }
 }
 obstacle(-93.56,220.7,3.07,54.8,7.48)
 const mat=new T.MeshLambertMaterial()
 for(const [geometry,items] of parts){
   const group=new T.InstancedMesh(geometry,mat,items.length)
   items.forEach(([m,c],i)=>{group.setMatrixAt(i,m);group.setColorAt(i,tint.setHex(c))})
   group.castShadow=group.receiveShadow=true
   group.name='Bilbao–Portugalete • passenger terminus'
   scene.add(group)
 }
}
