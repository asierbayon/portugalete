// Architectural details from the dated views and elevations in docs/portugalete-1900.md.
// Heights and colours are interpreted. Geometry is shared by the two renderers.
import * as T from './three.js'

export function heritage(scene,ground,obstacle){
 const batches=new Map(), mesh=new T.Object3D()
 const stone=0xd5be96,cream=0xf3e1bf,slate=0x4a5159,iron=0x303938,gilt=0xc09958
 const ash=0xa78a69, oak=0x71402b, glass=0x354851, lead=0x536b64
 const box=new T.BoxGeometry(), post=new T.CylinderGeometry(.5,.5,1,8)
 const cap=new T.ConeGeometry(.5,1,8), globe=new T.SphereGeometry(.5,10,6)
 const {cos,sin,PI}=Math
 function save(g,c){
   mesh.updateMatrix()
   if(!batches.has(g))batches.set(g,[])
   batches.get(g).push([mesh.matrix.clone(),c])
 }
 function add(g,c,x,y,z,w,h,d,a=0){
   mesh.position.set(x,y,z);mesh.rotation.set(0,a,0)
   mesh.scale.set(w,h,d);save(g,c)
 }
 const b=(...p)=>add(box,...p)
 // A solid pediment closes the dormer. The roof planes used to float over
 // each bay, leaving a slit of sky or the hillside visible from the river.
 const gable=new T.BufferGeometry()
 gable.setAttribute('position',new T.Float32BufferAttribute([
   0,0,1.32, 0,0,-1.32, 0,.94,0
 ],3))
 gable.computeVertexNormals()
 const up=new T.Vector3(0,1,0), dir=new T.Vector3()
 function beam(c,r,a,e){
   dir.set(e[0]-a[0],e[1]-a[1],e[2]-a[2])
   mesh.position.set(...a).addScaledVector(dir,.5)
   mesh.scale.set(r,dir.length(),r)
   mesh.quaternion.setFromUnitVectors(up,dir.normalize());save(box,c)
 }
 function rail(x,y,z,length,alongX=false){
   const at=(d,h,w,t,c)=>b(c,x+(alongX?d:0),y+h,z+(alongX?0:d),alongX?w:t,t,alongX?t:w)
   for(const h of [.09,.69,.91])at(0,h,length,.068,iron)
   const n=Math.ceil(length/.32)
   for(let j=0;j<=n;j++){
     const d=(j/n-.5)*length
     b(iron,x+(alongX?d:0),y+.45,z+(alongX?0:d),.056,.92,.056)
   }
 }
 // Achúcarro's 1899 terrace and five timber bays. The third block has
 // pavilion, triangular and domed terminations instead of five identical roofs.
 function bay(z,dome=false){
   const cx=-99.86,r=dome?1.87:1.43
   for(let j=0;j<5;j++){
     const a=(j-2)*PI/5,x=cx+cos(a)*r*.95,q=z-sin(a)*r*.95,w=.62*r
     // Local X follows the outward normal. The old width along X drove
     // glazing through the backing and exposed the edges of all five panels.
     b(cream,x,9.43,q,.19,11.14,w+.04,a)
     for(let f=0;f<3;f++){
       const y=5.55+f*3.98
       const pane=(d,h,W,H,c)=>b(c,x+d*cos(a),h,q-d*sin(a),.066,H,W,a)
       pane(.13,y,w-.14,2.56,glass)
       pane(.19,y,.052,2.56,cream)
       pane(.223,y+.63,w-.12,.081,cream)
       pane(.148,y-1.57,w-.21,.31,stone)
       pane(.18,y-1.94,w+.12,.18,cream)
       pane(.18,y+1.39,w+.15,.15,cream)
     }
   }
   if(dome){
     add(globe,slate,cx,15.03,z,4.14,4.4,4.14)
     add(post,stone,cx,15.2,z,4.3,.27,4.3)
     add(cap,lead,cx,17.4,z,.57,1.34,.57)
     add(globe,gilt,cx,18.11,z,.28,.31,.28)
   }else{
     b(cream,cx+.62,15.22,z,1.76,.32,3.33)
     b(cream,cx-.82,15.94,z,2.1,1.51,2.2)
     b(glass,cx+.26,15.98,z,.13,1.05,1.44)
     b(cream,cx+.34,15.98,z,.082,1.07,.078)
     add(gable,cream,cx+.23,16.59,z,1,1,1)
     for(const s of [-1,1]){
       mesh.position.set(cx-.81,17.085,z+s*.695)
       mesh.rotation.set(s*Math.atan2(.99,1.39),0,0)
       mesh.scale.set(2.51,.2,1.79)
       save(box,slate)
     }
   }
 }
 b(stone,-97.91,3.36,22.435,4.04,.74,38.33)
 for(let i=0;i<5;i++){
   const z=3.27+(i+.5)*7.666;bay(z)
   rail(-95.94,3.72,z,5.98)
   b(cream,-96.02,4.21,z+3.02,.42,1.02,.41)
   for(let j=1;j<=3;j++)b(ash,-96.1+j*.37,3.33-j*.096,z-3.26,.45,.72-j*.19,1.25)
 }
 for(const z of [-45.03375,-33.10125])bay(z,true)
 const mansard=-9.23625,pediment=-21.16875
 for(const sign of [-1,1]){
   beam(cream,.34,[-99.48,15.28,pediment+sign*3.1],[-99.48,17.14,pediment])
   b(cream,-99.69,9.1,mansard+sign*2.29,.64,12.46,.56)
 }
 b(cream,-99.48,15.28,pediment,.52,.28,6.58)
 b(ash,-101.48,15.34,mansard,4.52,2.16,5.02)
 for(let i=0;i<9;i++){
   const w=5.5-2.4*Math.sqrt(i/9)
   b(slate,-101.48,16.56+i*.37,mansard,w,.41,w)
 }
 b(lead,-101.48,19.76,mansard,3.42,.17,3.42)
 for(const j of [-1,0,1]){
   b(cream,-99.17,16.01,mansard+j*1.35,.42,2.02,1.28)
   b(glass,-98.91,16.06,mansard+j*1.35,.11,1.62,.97)
 }
 obstacle(-101.48,mansard,5.5,5.5,20)
 // U-shaped Epalza residence. Chapel faces the river across a gated garden.
 const ez=-83.77
 b(0x63783f,-106.7,3.23,ez,13.9,.4,18)
 b(stone,-106.7,3.47,ez,14,.09,2.08)
 for(const s of [-1,1]){
   const z=ez+s*5.2
   b(0x3a6135,-105,3.73,z,9,.62,1)
   for(let i=0;i<4;i++){
     add(globe,0x3f6937,-110+i*3,4.59,z,1.79,2.8,1.79)
     add(post,oak,-110+i*3,3.94,z,.23,1.35,.23)
   }
   b(ash,-99.6,3.51,z,.67,1,7.85);rail(-99.6,4,z,7.85)
   for(const k of [1.2,8.99]){
     b(stone,-99.6,4.2,ez+s*k,.82,2.35,.82)
     add(globe,cream,-99.6,5.62,ez+s*k,.56,.63,.56)
   }
   b(cream,-112.96,10.18,ez+s*3.3,2,13.52,.75)
   add(cap,slate,-112.96,18,ez+s*3.3,1.26,2.27,1.26)
   beam(stone,.35,[-111.8,15,ez+s*3.8],[-111.8,19,ez])
 }
 b(stone,-115.8,9.33,ez,7.6,12.3,6.6)
 for(let i=0;i<12;i++){
   const w=6.66*(1-i/12)
   b(slate,-115.8,15.55+i*.314,ez,8.15,.33,w+.2)
 }
 b(oak,-111.91,5.52,ez,.23,4.15,3.1)
 for(const s of [-1,1])beam(cream,.19,[-111.68,7.62,ez+s*1.56],[-111.68,9.48,ez])
 for(const [r,c] of [[2.11,cream],[1.83,glass]]){
   mesh.position.set(-111.8+(2.11-r),12.6,ez);mesh.scale.set(2*r,.19,2*r)
   mesh.rotation.set(0,0,PI/2);save(post,c)
 }
 for(let j=0;j<8;j++)beam(stone,.12,[-111.36,12.6,ez],[-111.36,12.6+1.78*cos(j*PI/4),ez+1.78*sin(j*PI/4)])
 b(iron,-111.8,19.38,ez,.14,2.5,.14);b(iron,-111.8,19.93,ez,.14,.14,1.31)
 obstacle(-115.8,ez,8.3,8.2,20.7)
 b(iron,-132,8.37,ez,20,.52,2.61)
 for(const j of [-1,1])rail(-132,8.6,ez+j*1.21,20,true)
 for(const x of [-124,-139.6])for(const j of [-1,1])add(post,iron,x,5.26,ez+j, .29,6.42,.29)
 obstacle(-132,ez,20,2.61,9.65)
 // Iron bandstand. Archival photographs show a shallow roof on slender
 // posts, before the better-known twentieth-century replacement.
 const X=-109,Z=126,Y=3.24
 for(const [y,w,h,c] of [[.32,9.5,.67,ash],[.77,9.84,.24,cream],[.98,9.51,.21,oak],[5.48,10.53,.24,iron]])
   add(post,c,X,Y+y,Z,w,h,w)
 add(cap,lead,X,Y+6.15,Z,10.7,1.35,10.7)
 add(post,iron,X,Y+7.2,Z,.095,1.18,.095)
 add(globe,gilt,X,Y+7.82,Z,.24,.32,.24)
 function point(a,r,h){return [X+cos(a)*r,Y+h,Z+sin(a)*r]}
 for(let j=0;j<8;j++){
   const a=(j+.5)*PI/4
   const p=(t,h)=>point(a+Math.atan((2*t-1)*.4142)+PI/8,4/Math.cos(Math.atan((2*t-1)*.4142)),h)
   add(post,iron,...point(a,4.33,3.24),.15,4.36,.15)
   beam(gilt,.074,point(a,5.35,5.53),point(a,0,6.88))
   if(j!==7){
     for(const h of [1.18,1.92,2.08])beam(iron,.074,p(0,h),p(1,h))
     for(let k=1;k<11;k++)beam(iron,.057,p(k/11,1.16),p(k/11,2.05))
   }
   for(let k=0;k<12;k++){
     const h=t=>4.11+1.07*Math.sqrt(1-(2*t-1)**2)
     beam(iron,.078,p(k/12,h(k/12)),p((k+1)/12,h((k+1)/12)))
     if(k%2===0)beam(iron,.047,p(k/12,h(k/12)),p(k/12,5.41))
   }
 }
 for(let i=0;i<6;i++)b(stone,X+4.55+i*.35,Y+.48-.08*i,Z,.38,.96-.16*i,2.76)
 obstacle(X,Z,10.65,10.65,Y+7.99)
 for(let i=0;i<6;i++){
   const z=102+i*9.13
   for(const h of [.48,.89])b(oak,-91.24+(h>.6?.25:0),3.18+h,z,h>.6?.1:.68,h>.6?.38:.12,5.2)
   for(const s of [-1,1])b(iron,-91.24,3.46,z+s*2,.54,.53,.1)
 }
 const mat=new T.MeshLambertMaterial(),tint=new T.Color()
 for(const [geo,items] of batches){
   const group=new T.InstancedMesh(geo,mat,items.length)
   items.forEach(([m,c],i)=>{group.setMatrixAt(i,m);group.setColorAt(i,tint.setHex(c))})
   group.name='Muelle Nuevo and Plaza del Solar • 1900'
   group.castShadow=group.receiveShadow=true
   scene.add(group)
 }
}
