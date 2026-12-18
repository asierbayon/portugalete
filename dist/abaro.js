// Abaro cliff houses. Local +Z faces the water. The elevation on p.13 of
// Hogar Saltillo is the entrance side, the photo on p.14 shows the bay.
import * as T from './three.js'
export function abaro({place,offset,b,add,wall,H,P,rock,tree,cylinder,inlay,glass,ground,obstacle}){
  const pi=Math.PI, iron=0x373331,ash=0xbfa788,trim=0xffefcf,slate=0x44454c,oak=0x694233
  const cream=0xefdfc7, putty=0xd5c0a4, stone=0xa58b6f,light=0xfff5e5
  const base=16.47
  const cone=new T.CylinderGeometry(.29,.5,1,8)
  const shaft=new T.CylinderGeometry(.5,.5,1,8).rotateY(pi/8)
  const cap=new T.SphereGeometry(.5,8,5)
  function rail(x,y,z,w,h=.94){
    for(const dy of [.12,h])b(x,y+dy,z,w,.064,.073,iron)
    const count=Math.ceil(w/.22)
    for(let i=0;i<=count;i++)b(x-w/2+w*i/count,y+h/2,z,i%6?.036:.073,h,.055,iron)
  }
  function lightwell(x,y,z,w,h,round=false,col=trim){
    const r=w*.5,top=y+h-(round?r:.16)
    b(x,y+(top-y)/2,z+.05,w+.25,top-y+.12,.13,ash)
    inlay(x,(y+top)/2,z+.127,w,top-y,glass)
    if(round){
      cylinderArch(x,top,z+.07,w)
      for(let i=0;i<9;i++){
        const a=pi*(i+.5)/9
        b(x+(r+.063)*Math.cos(a),top+(r+.063)*Math.sin(a),z+.16,.17,(r+.12)*.367,.19,i===4?light:col,0,a)
      }
    }else b(x,top+.03,z+.15,w+.44,.19,.26,col)
    for(const s of [-1,1])b(x+s*(w/2+.06),(y+top)/2,z+.149,.125,top-y,.147,col)
    b(x,(y+top)/2,z+.154,.059,top-y,.055,oak)
    b(x,top-.55,z+.15,w,.071,.06,oak)
    b(x,y-.079,z+.14,w+.36,.15,.31,col)
  }
  function cylinderArch(x,y,z,w){add(shaft,x,y,z,w,.12,w,iron,0,0,pi/2)}
  function stack(x,y,z){
    b(x,y,z,.73,2.62,.81,cream)
    b(x,y+1.23,z,.98,.25,1.09,ash);b(x,y+1.41,z,.84,.19,.88,trim)
    for(let j of [-1,1])cylinder(x,y+1.67,z+.2*j,.26,.39,oak)
  }
  function steps(x,z,width,rise,n){
    for(let i=0;i<n;i++){
      const h=rise*(n-i)/n
      b(x,h/2-.14,z+.34*i,width,h+.28,.37,ash)
    }
    for(const s of [-1,1]){
      for(let i=0;i<n;i++)b(x+s*width*.49,rise*(n-i)/n+.45,z+.34*i,.064,.96,.061,iron)
      b(x+s*width*.49,rise*.55+.91,z+.17*(n-1),.09,.095,Math.hypot(.34*n,rise),iron,0,0,Math.atan2(rise,.34*n))
    }
  }
  // Cliff wall, service path and continuous terraces on either side of the boundary.
  for(const [start,end,x] of [[-295,-331,-165],[-331,-371,-163]]){
    const w=start-end,z=(start+end)/2
    place(x,base,z,pi/2)
    add(rock(w,4,1),0,-1,0,w,3.9,.69,stone)
    b(0,1.03,0,w+.22,.22,.83,trim)
    b(0,.015,-1.55,w,.11,2.47,0xcdb787)
    for(let i=0;i<=w;i+=6){
      b(i-w/2,.51,0,.76,1.38,.8,putty)
      b(i-w/2,1.24,0,.91,.14,.94,trim)
    }
    for(const j of [-1,1])b(w*j/2,.39,-22,.4,1.4,44,ash)
    obstacle(x-21,z,43,w,base+1)
  }
  // El Saltillo. 16.6 × 15.7 m plus the splayed bay (about 282 m²).
  const sx=-184,sz=-348
  place(sx,base,sz,pi/2+.26)
  add(rock(17,3,16),0,.03,0,17.33,3.46,16.3,stone)
  add(wall,0,8.22,0,16.6,13.16,15.7,cream)
  for(const [y,w,c] of [[1.74,.32,trim],[6.19,.16,putty],[10.34,.17,putty],[14.51,.22,ash],[14.86,.41,trim],[15.26,.13,light]])
    b(0,y,0,17.06,w,16.11,c)
  add(H,0,15.21,0,14.44,2.28,13.93,slate)
  for(const side of [-1,1]){
    for(const z of [-7.73,7.73]){
      for(let j=0;j<25;j++)b(side*8.17,2.08+j*.5,z,j%2?.66:.92,.46,.78,trim)
      b(side*8.18,15.7,z,.67,1.18,.67,trim)
    }
    stack(side*5.91,15.91,-3.16)
    offset(0,0,0,side*pi/2)
    rail(0,17.36,2.84,5.23,1.18)
    offset(0,0,0)
  }
  for(const j of [-1,1]){
    rail(0,17.47,j*2.61,5.78,1.18)
    for(const i of [-1,1])cylinder(i*2.9,18.31,j*2.61,.088,2.33,iron)
  }
  // The front projects in three planes. Returns meet the outside windows.
  for(const j of [-1,0,1]){
    const a=j*.647
    offset(j*2.84,0,j?9.34:10.30,a)
    b(0,7.53,-1.25,3.27,14.88,2.6,cream)
    for(const y of [1.74,6.19,10.34,14.62,15.09])b(0,y,.1,3.42,.24,.43,trim)
    for(let i=0;i<3;i++)lightwell(0,2.02+i*4.18,.05,1.62,3.29,true)
    for(const k of [-1,0,1])b(k*1.08,15.46,.04,.53,.7,.43,cream)
  }
  offset(0,0,0)
  for(const s of [-1,1])for(let i=0;i<3;i++)lightwell(s*6.22,2.01+i*4.18,7.86,1.84,3.11,i===0)
  for(const s of [-1,1]){
    offset(0,0,0,s*pi/2)
    for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
      if(i===0&&s===1&&!j)continue
      lightwell(i*4.67,1.98+j*4.18,8.31,1.67,j?2.91:3.43,!j)
    }
    if(s===1){
      b(0,1.48,9.41,14.73,.58,2.9,trim)
      b(0,3.29,8.42,1.76,3.14,.2,oak)
      cylinderArch(0,4.86,8.54,1.82)
      for(const k of [-1,1]){
        cylinder(k*1.97,3.65,10.53,.17,3.84,iron)
        rail(k*4.99,1.8,10.82,5.24)
      }
      b(0,5.59,9.48,4.51,.27,2.76,ash);rail(0,5.73,10.82,4.52)
      steps(0,10.99,4.5,1.78,10)
    }
  }
  offset(0,0,0,pi)
  for(let j=0;j<3;j++)for(let i=-2;i<=2;i++)lightwell(i*3.13,2.19+j*4.18,7.86,1.31,2.6)
  obstacle(sx,sz,24,22,base+19.6,pi/2+.26)

  // El Salto. The lighthouse-like lantern, carved stepped parapets and
  // barrel-vaulted winter garden are separate from the lower roof behind.
  const x=-183,z=-315
  place(x,base,z,pi/2+.23)
  add(rock(19,2,15),0,.18,0,19.6,2.7,15.44,stone)
  add(wall,0,7.1,0,18.94,12.1,14.76,putty)
  add(H,0,13.21,-.51,13.51,1.65,17.2,slate,pi/2)
  for(const y of [1.55,5.56,9.36,12.81,13.31])b(0,y,0,19.36,.27,15.14,trim)
  for(const j of [-1,1]){
    stack(j*6.5,14,-4.4)
    offset(0,0,0,j*pi/2)
    for(const k of [-1,0,1])for(let i=0;i<3;i++)lightwell(k*4.28,i*3.85+1.84,9.49,1.36,2.91,i===0)
  }
  offset(0,0,0,pi)
  for(let k=-2;k<=2;k++)for(let i=0;i<3;i++)lightwell(k*3.73,i*3.85+1.84,7.4,1.42,2.84,i===0)
  offset(0,0,0)
  for(const [u,w,front] of [[-1.56,6.6,8.09],[5.58,6.37,8.81]]){
    b(u,7.32,front-1,w,12.35,2,cream)
    for(const level of [1.43,5.53,9.29,13.22])b(u,level,front,w+.44,.28,.44,trim)
    for(const k of [-1,0,1]){
      for(let i=0;i<3;i++)lightwell(u+k*1.73,1.75+i*3.85,front+.02,1.17,3.03,true)
      if(k)for(let i=0;i<6;i++)b(u+k*(2.97-.47*i),13.36+.47*i,front-.35,.56,.8,.81,trim)
    }
    b(u,14.27,front-.48,w*.57,1.75,1,cream)
    cylinderArch(u,14.46,front+.09,1.08)
    for(const k of [-1,0,1]){
      const h=k?13.4:16.1
      b(u+k*w*.5,h,front,.46,1.47,.49,trim)
      add(P,u+k*w*.5,h+1.14,front,.61,1.31,.61,ash)
    }
  }
  b(5.58,5.51,9.54,6.81,.24,1.68,trim);rail(5.58,5.64,10.29,6.75)
  for(const s of [-1,1])cylinder(5.58+s*2.97,3.31,10.04,.26,4.25,trim)
  const tx=-7.51,tz=7.11
  add(shaft,tx,7.85,tz,5.94,14.87,5.94,cream)
  for(let i=-2;i<=2;i++){
    offset(tx,0,tz,i*pi/4)
    for(let j=0;j<3;j++)lightwell(0,1.82+j*3.8,2.75,1.38,2.93,true)
    lightwell(0,13.08,2.75,1.06,1.89,true)
  }
  offset(0,0,0)
  for(const y of [1.52,5.32,9.29,12.75,15.27])add(shaft,tx,y,tz,6.36,.29,6.36,trim)
  add(cone,tx,16.47,tz,6.19,2.28,6.19,slate)
  add(shaft,tx,19.05,tz,3.02,3.24,3.02,iron)
  for(let i=0;i<8;i++){
    const a=i*pi/4
    cylinder(tx+Math.sin(a)*1.51,19.08,tz+Math.cos(a)*1.51,.15,3.28,trim)
  }
  for(const y of [17.74,20.35])cylinder(tx,y,tz,3.51,.28,trim)
  add(P,tx,21.82,tz,3.58,2.86,3.58,slate)
  add(cap,tx,23.22,tz,.52,.66,.52,iron)
  cylinder(tx,23.9,tz,.067,1.38,iron)
  // Glazed entrance with a curved iron frame.
  b(-2.14,1.22,10.5,5.18,.51,5.09,stone)
  b(-2.14,3.06,10.5,4.87,3.29,4.73,0x769191)
  for(let i=-4;i<=4;i++)b(-2.14+i*.607,3.11,12.91,.082,3.49,.1,trim)
  for(let i=0;i<15;i++){
    const a=(i+.5)*pi/15, u=-2.14+2.48*Math.cos(a),v=4.68+2.48*Math.sin(a)
    b(u,v,10.53,.13,.57,5.13,0x8aa4a3,0,a)
    for(const d of [8.31,9.84,11.37,13])b(u,v,d,.24,.57,.11,light,0,a)
  }
  add(new T.CircleGeometry(2.42,20,0,pi),-2.14,4.67,12.96,1,1,1,0x4f6367)
  for(let i=-4;i<=4;i++){
    const a=i*pi/9
    b(-2.14+1.22*Math.sin(a),4.67+1.22*Math.cos(a),13.02,.069,2.44,.09,trim,0,-a)
  }
  b(-2.14,4.67,12.99,4.94,.13,.12,trim)
  for(const j of [-1,1]){
    b(-2.14+1.21*j,3.12,12.99,.11,3.16,.1,trim)
    b(-2.14+.53*j,2.81,12.97,.98,2.64,.06,oak)
    inlay(-2.14+.53*j,3.19,13.01,.81,1.59,glass)
  }
  steps(-2.14,13.19,4.86,1.45,8)
  obstacle(x,z,26,21,base+18,pi/2+.23)
  obstacle(x+5.2,z+9,7.4,7.4,base+24.6)
  // The two lots adjoin. Leave the view from below clear of planting.
  place(-164,base,-330,pi/2)
  b(0,.43,0,3.08,1.29,1.79,ash)
  // Stairs drop down the rock face to the edge of the sand.
  for(let j=0;j<70;j++){
    const z=-310+j*.338,x=-164+Math.min(17,j*.51)
    const y=base-j*.208
    place(x,y,z,j<34?.98:0)
    add(rock(2.33,y,.69),0,-y*.5,0,2.33,y+.055,.69,stone)
    for(const side of [-1,1])b(1.06*side,.31,0,.21,.8,.68,ash)
    if(j%4===0)obstacle(x,z,3,3,y+.7)
  }
  for(const [u,v,h] of [[-195,-297,9],[-190,-301,7],[-201,-309,11],[-203,-318,8],[-199,-335,7],[-198,-367,9],[-182,-366,5]]){
    place(u,ground(u,v),v);tree(0,0,0,h)
  }
}
