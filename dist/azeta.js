import {loaders} from './loaders.js'
import {tram,oreTrain} from './traffic.js'
import * as T from './three.js'

// Road bends, relative levels, industrial sidings and original waterside.
// https://mareometro.blogspot.com/2014/11/el-origen-del-actual-paseo-de-la.html (1873 map)
// https://mareometro.blogspot.com/2011/04/plano-del-muelle-viejo-y-su-proyecto-de.html (AMP C92/8, 1889)
// Villa, front dormers, orchard, gabled houses behind and school to the right.
// https://mareometro.blogspot.com/2015/05/portugalete-en-los-ultimos-anos-del_13.html
// G. Pérez de la Peña, Portugalete (1852–1960), pp. 92–93, 118, 131–133, fig. 29.
// The villa, buildings and cross sections are interpreted, not surveyed.
export function azeta({scene,ground,obstacle,place,offset,add,b,rock,wall,H,G,S,tree,cylinder,opening,inlay,glass,finish,coat},earth){
  const pi=Math.PI,half=pi/2
  const lime=0xeee0c5,brick=0x994833,tile=0xa45334,wood=0x5f4133,iron=0x3b3733,
    buff=0xd7b990,shade=0x977761,slate=0x4c4948
  const spire=new T.ConeGeometry(.5,1,8),disk=new T.CylinderGeometry(.5,.5,1,18)
  const masonry=(x,y,z,w,h,d,c)=>add(rock(w,h,d),x,y,z,w,h,d,c)
  const plant=(x,z,h,thin=false)=>{place(x,ground(x,z),z);tree(0,0,0,h,thin)}
  // Foundations extend into the actual relief on the steep bank.
  let baseY,baseX,baseZ,baseA
  function slab(x,z,w,d,a,height,cut=0){
    let low=Infinity,high=-Infinity
    for(const u of [-.5,0,.5])for(const v of [-.5,0,.5]){
      const y=ground(x+u*w*Math.cos(a)+v*d*Math.sin(a),z-u*w*Math.sin(a)+v*d*Math.cos(a))
      low=Math.min(low,y);high=Math.max(high,y)
    }
    const y=high+.2-cut,h=y-low+.55
    baseX=x;baseZ=z;baseY=y;baseA=a
    place(x,y,z,a)
    masonry(0,-h/2,0,w,h,d,shade)
    b(0,-.095,0,w+.35,.23,d+.35,buff)
    obstacle(x,z,w,d,y+height,a)
    return y
  }
  function pane(x,y,z,w=1,h=1.66,balcony=false){
    inlay(x,y,z,w+.22,h+.26,lime)
    inlay(x,y,z+.036,w,h,glass)
    b(x,y+.28,z+.08,w,.07,.07,wood)
    b(x,y-h*.5,z+.09,w+.4,.14,.27,buff)
    if(!balcony)return
    const v=y-h*.5
    b(x,v,z+.38,w+.65,.18,.95,shade)
    b(x,v+.86,z+.79,w+.53,.079,.091,iron)
    for(let i=-4;i<=4;i++)b(x+i*(w+.5)/8,v+.44,z+.79,.048,.85,.06,iron)
    for(const i of [-1,1])b(x+i*(w*.5+.25),v+.86,z+.41,.074,.07,.82,iron)
  }
  function round(x,y,z,r){
    add(disk,x,y,z,r,.25,r,lime,0,0,half)
    add(disk,x,y,z+.15,r*.82,.095,r*.82,iron,0,0,half)
    for(let j=0;j<4;j++)b(x,y,z+.215,r*.82,.056,.054,buff,0,j*pi/4)
  }
  function rise(x,y,z,w,h){
    b(x,y+h*.5,z,w,h,.18,wood)
    for(const s of [-1,1]){
      b(x+s*w*.49,y+h*.5,z+.07,.21,h,.36,lime)
      b(x+s*w*.255,y+h+w*.33,z+.08,.2,w*.89,.38,lime,0,s*.63)
    }
    add(G,x,y+h,z,w,w*.68,.28,wood)
  }
  function steps(x,z,w,n,run){
    const l=z+n*run
    const drop=baseY-ground(baseX+Math.sin(baseA)*l,baseZ+Math.cos(baseA)*l)
    for(const k of [-1,1])for(let j=1;j<4;j++){
      const y=-j*drop/4
      b(x+k*w*.49,y+.44,z+j*n*run/4,.13,1.19,.13,iron)
    }
    for(const k of [-1,1]){
      b(x+k*w*.49,1.02-drop*.5,z+n*run*.5,.12,.13,Math.hypot(n*run,drop),iron,0,0,Math.atan2(drop,n*run))
    }
    for(let i=0;i<n;i++){
      const h=drop*(n-i)/n
      b(x,-drop+h*.5-.32,z+i*run,w,h+.64,run+.012,buff)
    }
  }
  // Break up the retaining walls with cellar lights.
  function cellar(front,spacing,n){
    for(let i=-n;i<=n;i++)if(i) {
      pane(i*spacing,-1.42,front,1.16,1.24)
      for(let j=-1;j<=1;j++)b(i*spacing+j*.3,-1.42,front+.1,.047,1.29,.054,iron)
    }
  }
  // Short, sloping gravel paths and hedges follow the relief.
  function path(points,w=2.2,hedge=false){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[X,Z]=points[i]
      const n=Math.ceil(Math.hypot(X-x,Z-z)/4),u=(X-x)/n,v=(Z-z)/n
      for(let j=0;j<n;j++){
        const a=x+u*j,c=z+v*j,y=ground(a,c),h=ground(a+u,c+v)-y
        place(a+.5*u,y+h*.5,c+.5*v,Math.atan2(u,v))
        b(0,hedge?.32:.028,0,w,hedge?1.5:.18,Math.hypot(u,v,h)+.09,hedge?0x485e2c:0xc6a678,0,0,-Math.atan2(h,Math.hypot(u,v)))
      }
    }
  }
  // The electric Bilbao–Santurce tram followed the Bilbao road by 1896.
  // Fit continuous triangulated strips across slope changes. The track is
  // flush with the road except for the railheads.
  const spine=[[-284,388],[-269,406],[-227,447],[-229,462],[-252,512],
    [-258,529],[-251,554],[-225,593],[-216,631],[-218,680],[-228,728],
    [-239,796],[-241,838],[-248,915],[-268,953],[-292,990],[-310,1055],[-314,1090]]
  function route(z){
    let i=1
    while(i<spine.length-1&&z>spine[i][1])i++
    const [x0,z0]=spine[i-1],[x1,z1]=spine[i]
    return x0+(x1-x0)*(z-z0)/(z1-z0)
  }
  const samples=[]
  for(let i=1;i<spine.length;i++){
    const [x,z]=spine[i-1],[X,Z]=spine[i],n=Math.ceil(Math.hypot(X-x,Z-z)/2.86)
    for(let j=0;j<n;j++)samples.push([x+j*(X-x)/n,z+j*(Z-z)/n])
  }
  samples.push(spine.at(-1))
  const track=samples.map(([x,z],i)=>{
    const [a,c]=samples[Math.max(0,i-1)],[A,C]=samples[Math.min(i+1,samples.length-1)]
    const r=Math.atan2(A-a,C-c)
    return (u,h)=>{
      const X=x+u*Math.cos(r),Z=z-u*Math.sin(r)
      return [X,ground(X,Z)+h,Z]
    }
  })
  place(0,0,0)
  function strip(l,r,y,c){
    const geo=new T.BufferGeometry(),coords=[],indices=[]
    for(const point of track){
      const n=coords.length/3
      coords.push(...point(l,y),...point(r,y))
      if(n)indices.push(n-2,n,n-1,n-1,n,n+1)
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));geo.setIndex(indices)
    geo.computeVertexNormals()
    add(geo,0,0,0,1,1,1,c)
  }
  strip(-4.6,-3.8,.14,0xb6956f);strip(3.8,4.6,.14,0xb6956f)
  for(let j=0;j<4;j++)strip(-3.8+j*1.9,-1.9+j*1.9,.14,0xd4ba95)
  strip(-.61,-.49,.234,iron);strip(.49,.61,.234,iron)
  let previous
  for(let i=4;i<track.length;i+=10){
    const [x,y,z]=track[i](3.68,0)
    place(x,y,z)
    cylinder(0,3.57,0,.145,7.22,iron)
    cylinder(0,.61,0,.31,1.27,iron)
    const [u,,v]=track[i](0,0)
    const a=Math.atan2(u-x,v-z)
    b((u-x)*.5,6.87,(v-z)*.5,.11,.14,4.12,iron,a)
    obstacle(x,z,.22,.22,y+7.23)
    if(previous){
      const [X,Y,Z]=previous,dx=X-u,dz=Z-v,dy=Y-y
      place(u,y+6.81,v,Math.atan2(dx,dz))
      b(0,dy/2,Math.hypot(dx,dz)/2,.045,.045,Math.hypot(dx,dz,dy),iron,0,0,-Math.atan2(dy,Math.hypot(dx,dz)))
    }
    previous=[u,y,v]
  }
  tram(scene,obstacle,track.slice(4,-10).map(point=>point(0,.234)))
  // Earlier Atalaya building. Recessed wings flank the 1891 municipal
  // slaughterhouse's two-storey block and brick pediment.
  const mx=-229,mz=533,ma=-half
  slab(mx,mz,27,17,ma,10.3)
  for(const s of [-1,0,1]){
    const x=s*8.63,h=s?5.1:8.44,d=s?10:15
    masonry(x,h/2,0,8.63,h,d,0xd0b08b)
    add(G,x,h,0,9.19,2.09,d+.83,tile)
    for(let k=-1;k<=1;k++)opening(x+k*2.49,.64,d*.5+.08,1.74,3.37,wood)
    if(!s){
      for(const k of [-1,0,1])pane(k*2.47,6.18,7.56)
      add(G,0,4.43,8.23,6.03,1.36,1.75,brick)
      for(const k of [-1,1])b(k*2.56,2.3,8.69,.36,4.62,.41,brick)
    }
  }
  offset(0,0,0,pi)
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
    pane(8.63*i+j*2.42,2.83,i?5.07:7.57,1.22,2.13)
  offset(0,0,0)
  steps(0,8.73,3.22,16,.34)
  path([[-243,533],[-252,533]],3)
  for(let i=0;i<6;i++)plant(-211+2*Math.sin(i),524+i*5.71,5.66+Math.cos(i))
  finish()
  // Colegio del Carmen. Saracíbar's rebuilding after the fire, with a
  // projecting chapel, five central axes and a smaller gabled end pavilion.
  const sx=-258,sz=750,sa=half+.16
  const sy=slab(sx,sz,46.5,21.5,sa,17.86)
  add(wall,0,6.39,0,44.3,12.79,16.29,0xecd4ae)
  add(H,0,12.81,0,17.86,3.55,45.24,tile,half)
  for(const f of [0,1,2,3]){
    offset(0,0,0,f*half)
    const z=f%2?22.22:8.22,n=f===2?6:2
    for(let k=-n;k<=n;k++)for(let j=0;j<3;j++){
      const x=k*(f===0?4.08:f===2?3.23:2.9)
      if(!f&&!j&&!k)rise(0,.1,z,2.38,2.97)
      else pane(x,2.13+j*3.96,z,1.19,2.2)
    }
  }
  offset(0,0,0)
  for(let j=0;j<4;j++)b(0,.18+j*4.13,0,44.7,.29,16.71,lime)
  for(const s of [-1,1]){
    const x=s*16.29
    masonry(x,6.53,6.19,11.97,13.06,8.81,0xdbbd96)
    add(G,x,13.07,5.56,12.78,4.42,11.21,tile)
    for(const k of [-1,1]){
      const u=x+k*5.51
      b(u,6.77,10.63,.74,13.54,.92,lime)
      b(u,13.53,10.63,1.04,.32,1.2,buff)
      add(spire,u,14.77,10.63,1.06,2.35,1.06,lime)
      b(x+3.1*k,15.19,11.13,7.97,.31,.41,lime,0,-k*.607)
    }
    if(s>0){
      for(let j=0;j<3;j++)for(const k of [-1,0,1])pane(x+k*2.94,2.35+j*3.99,10.67,1.46,2.25)
      round(x,14.51,11.19,1.75)
    }else{
      rise(x,.13,10.76,3.07,4.08)
      round(x,8.77,10.78,3.21)
      for(const k of [-1,1]){
        round(x+3.78*k,2.7,10.81,1.39)
        rise(x+3.78*k,5.5,10.77,1.52,3.7)
      }
      for(let k=-3;k<=3;k++)opening(x+1.17*k,11.49,10.69,.69,1.2,wood)
      masonry(x,16.84,6,5.51,7.1,5.63,0xe2c6a2)
      for(let f=0;f<4;f++){
        offset(x,0,6,f*half)
        for(let j=-1;j<=1;j++)rise(j*1.52,17.6,2.9,.91,1.58)
      }
      offset(0,0,0)
      b(x,20.43,6,5.97,.37,5.97,lime)
      add(spire,x,24.91,6,6.63,8.82,6.63,slate)
      b(x,30.14,6,.13,2,.12,iron);b(x,30.45,6,1.17,.12,.11,iron)
      obstacle(sx+x*Math.cos(sa)+6*Math.sin(sa),sz-x*Math.sin(sa)+6*Math.cos(sa),7,7,sy+31.2)
    }
  }
  cellar(10.83,4.11,5)
  steps(0,10.91,5.55,27,.31)
  path([[-239,747],[-235,746]],5.7)
  for(const s of [-1,1])for(let i=0;i<7;i++)
    plant(-247+3*i+Math.sin(i)*2,749+Math.cos(i)*2+s*(13+i*.63),8+Math.sin(i)*2,i%3===0)
  for(let i=0;i<12;i++)plant(-276+4*Math.sin(i),724+i*5.1,9+Math.cos(i)*2,true)
  // Covered communal washhouse facing the school across the road, 1893.
  const wx=route(sz)+10
  slab(wx,sz,14,6,sa,5.35)
  b(0,.46,0,11.92,.92,2.81,buff)
  b(0,.935,0,11.24,.06,2.23,0x588888)
  for(let j=-2;j<=2;j++)for(const k of [-1,1])b(3.17*j,1.85,k*2.39,.22,3.71,.22,wood)
  add(G,0,3.67,0,6.28,1.72,14.58,brick,half)
  for(let i=0;i<7;i++)plant(-270-i*4.36,708+Math.sin(i)*2,5.3+Math.cos(i))
  finish()
  // Eleven houses were built between 1874 and 1904. Nine shown, fitted
  // individually to the outside of the road, with some open plots.
  // In 1891 a single tall white gable stands over lower tiled roofs.
  const rows=[[809,12,2],[826,14,2],[846,12,3],[866,14,2],[887,14,4],
    [908,15,2],[942,14,3],[966,13,2],[989,16,3]]
  const endWall=new T.BufferGeometry()
  endWall.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,0,1,0],3))
  endWall.computeVertexNormals()
  for(const [i,[z,w,floors]] of rows.entries()){
    const x=route(z)-[14.7,17,15.5,14.3,16.4,15,19,15,17.6][i],a=half-Math.atan2(route(z+4)-route(z-4),8)
    const d=12+i%3,h=floors*3.1
    slab(x,z,w,d,a,h+3.44)
    const tint=[0xe7d9c1,0xceab84,0xc38a68,0xe6d7b9,0xf8edda,0xe1d3b7,0xf0d7ab,0xb17e61,0xd2b496][i]
    add(wall,0,h*.5,0,w,h,d,tint)
    const gabled=i===4||i%3!==1
    add(gabled?G:H,0,h+.13,0,w+.82,3.21,d+.93,i%2?tile:brick)
    b(0,h,0,w+.57,.32,d+.67,wood)
    b(w*.28,h+2.32,-3,.83,2.18,.79,buff)
    for(const f of [0,1,2,3]){
      offset(0,0,0,f*half)
      const front=(f%2?w:d)*.5+.05
      for(let j=0;j<floors;j++)for(const k of [-1,0,1]){
        const u=k*(f%2?3.3:w*.312)
        if(!f&&!j&&!k)b(0,1.31,front,1.54,2.61,.13,wood)
        else if(!(f%2&&k===0))pane(u,1.82+j*3.1,front,1.04,j?1.77:1.53,!f&&!!j&&!k)
      }
      if(gabled&&!(f%2)){
        add(endWall,0,h+.13,front+.44,w+.83,3.22,1,tint)
        for(const s of [-1,1])b(s*(w+.82)*.25,h+1.73,front+.58,Math.hypot((w+.82)*.5,3.21),.17,.21,wood,0,-s*Math.atan2(6.42,w+.82))
        round(0,h+1.41,front+.51,.8)
      }
    }
    offset(0,0,0)
    cellar(d*.5+.075,w*.31,1)
    steps(0,d*.5+.17,2.89,16,.282)
    if(i%2){
      b(0,4.12,d*.5+.89,6.2,.052,.057,iron)
      for(let j=0;j<4;j++)b(-2.76+j*1.19,3.5,d*.5+.91,.8,1.25,.05,[lime,0xb3bfc4,0x8a5c48,0xdbcaa7][j])
    }
  }
  for(const z of [798,801,817.9,855,858,895,919,924,931,955,978,999,1004])
    plant(route(z)-8,z,6+1.68*Math.cos(z),z%2===0)
  for(let i=0;i<14;i++){
    const z=785+i*15+Math.sin(i)*4
    plant(route(z)+12+Math.cos(i)*3,z,6.77+1.45*Math.sin(i))
  }
  // A broken screen of tall trees runs behind Browne's roof in the
  // Hauser and Menet panorama. Keep gaps at the school and tram stops.
  for(const [x,z,n,span] of [[-202,813,15,42],[-217,866,18,46],[-208,907,10,27],[-225,962,13,44]]){
    for(let j=0;j<n;j++)plant(x+9*Math.cos(j*2.4),z+span*(j/n-.5),12+4*Math.sin(1.7*j),j%4===1)
  }
  // The earlier panorama has a cultivated ridge above the roof line.
  for(let j=0;j<22;j++)plant(-281-11*Math.cos(j*1.7),807+6.81*j,8.98+Math.sin(j)*3.59,j%7===0)
  // John Browne's villa, box hedges, asymmetric tree groups and dormers.
  const vx=-166,vz=908
  slab(vx,vz,25,17,half-.12,13.63,3.57)
  add(wall,0,4.23,0,21.7,8.46,14.73,0xead6b7)
  add(H,0,8.56,0,17.33,4.26,24.76,0x847976,half)
  for(let f=0;f<4;f++){
    offset(0,0,0,f*half)
    const z=f%2?10.92:7.43
    const n=f%2?2:3
    b(0,4.26,z,n*6.41+2.3,.21,.41,wood)
    for(let i=-n;i<=n;i++){
      if(!f&&!i)opening(0,.16,z,1.84,3.53,wood)
      else pane(i*3.13,2.12,z,1.4,2.4)
      const x=!f?[ -9.26,-6.06,-2.46,0,2.46,6.06,9.26 ][i+3]:i*3.13
      pane(x,6.22,z,1.33,2.52)
      if(f!==2)for(const s of [-1,1]){
        b(x+s*.94,6.21,z+.078,.43,2.67,.145,0x534231)
        b(x+s*.94,6.23,z+.16,.28,2.34,.07,0x655443)
      }
    }
    if(f%2){
      b(0,10.02,8.51,1.78,1.88,3.23,wood)
      add(G,0,10.92,8.47,2.12,.69,3.77,slate)
      pane(0,10.18,10.16,.84,1.15)
    }
    if(!f)for(const i of [-1,0,1]){
      const x=i*4.92
      b(x,10.05,5.28,1.66,1.89,2.36,buff)
      add(G,x,10.97,5.28,1.98,.55,2.82,slate)
      pane(x,10.18,6.53,.88,1.06)
    }
  }
  offset(0,0,0)
  for(const s of [-1,1]){
    b(s*6.88,11.48,-1,1.19,4.75,1.16,lime)
    b(s*6.88,13.97,-1,1.49,.32,1.43,brick)
  }
  // The light gallery across the central windows breaks the villa façade.
  b(0,4.32,8.16,9.94,.21,1.51,lime)
  for(let i=-3;i<=3;i++){
    const u=i*1.55
    if(Math.abs(i)>1)b(u,2.17,8.74,.23,4.12,.22,buff)
    b(u,4.88,8.74,.096,1.06,.098,iron)
  }
  b(0,5.4,8.74,9.51,.087,.1,iron)
  for(let i=-7;i<=7;i++)b(i*1.48,8.48,7.97,.14,.23,1.35,wood)
  for(let i=-4;i<=4;i++){
    const u=i*2.32
    if(i){
      b(u,2.08,8.43,.14,4.13,.16,0x3f4232)
      add(S,u,3.89+Math.sin(i)*.16,8.39,3.47,1.63,1.82,0x435833,i)
      add(S,u-.34,2.91,8.64,.99,2.23,1.1,0x536736,i+1)
    }
  }
  cellar(8.58,3.13,3)
  steps(0,8.74,2.64,23,.36)
  path([[-149,910],[-143,911],[-142,889],[-154,880],[-174,882],[-180,887],[-184,916],[-178,938],[-145,933],[-143,911]],2.72)
  path([[-177,942],[-137,934],[-138,884],[-165,873],[-182,882]],1.42,true)
  for(let i=0;i<9;i++)for(const s of [-1,1]){
    const x=-153+Math.sin(i)*3,z=909+s*(4+i*2.12)
    place(x,ground(x,z),z)
    add(S,0,.91,0,3.7,3.2,4.51,i%3?0x6b822f:0x43643a,i)
    if(!i)tree(0,0,0,8,true)
  }
  for(const s of [-1,1])for(let i=0;i<6;i++){
    const x=-155+Math.sin(2.24*i)*1.56,z=909+s*(5.4+i*1.26)
    plant(x,z,5+1.79*Math.sin(i*4+s),i===3)
  }
  for(let i=0;i<15;i++)plant(-191+Math.cos(i*2.4)*8,810+i*4.25,12.8+Math.sin(i)*3.2,i%5===0)
  for(let i=0;i<24;i++)plant(-160+Math.sin(i*37)*19,837+i*1.52,8+Math.cos(i)*2)
  for(let i=0;i<16;i++)plant(-179+Math.cos(i)*11,960+i*1.98,6+Math.sin(i)*2)
  for(let j=0;j<17;j++)plant(-191+4*Math.sin(j),864+j*5.7,8+2*Math.cos(j),j%5===0)
  for(let j=0;j<8;j++)plant(-137+j*.6,878+j*8.38,5.4+Math.cos(j),j%3===0)
  finish()

  // British Church, 1878. Velasco's drawing, the winter photograph and
  // Echarte's view place it down the bank, under the director's house.
  // https://mareometro.blogspot.com/2023/05/british-church-portugalete.html
  // https://mareometro.blogspot.com/2012/11/la-iglesia-anglicana-de-portugalete.html
  const chapelX=-97,chapelZ=898,angle=.21
  const claret=0x774236,clapboard=0x955946,edging=0xf4e5ca
  const chapelY=slab(chapelX,chapelZ,7.9,14.9,angle,7.69,1.03)
  const gable=new T.BufferGeometry()
  gable.setAttribute('position',new T.Float32BufferAttribute([-3.45,4.24,0,3.45,4.24,0,0,6.56,0],3))
  gable.computeVertexNormals()
  b(0,2.14,0,6.8,4.28,13.52,claret)
  add(G,0,4.31,0,7.63,2.62,14.52,slate)
  for(const s of [-1,1]){
    offset(0,0,0,s>0?0:pi)
    add(gable,0,0,7.29,1,1,1,claret)
    for(let i=0;i<17;i++)b(0,.19+i*.24,6.776,6.81,.204,.057,clapboard)
    for(const t of [-1,1]){
      b(t*3.32,2.13,6.81,.16,4.31,.21,edging)
      b(t*1.86,5.62,7.34,4.67,.15,.16,edging,0,-t*.59)
    }
    b(0,4.34,7.32,7.4,.12,.14,edging)
    round(0,5.54,7.37,.66)
    if(s<0){
      b(0,1.73,6.89,2.18,3.51,.16,wood)
      for(const t of [-1,1]){
        b(t*1.63,1.73,6.91,1.03,3.36,.13,claret)
        b(t*1.63,1.72,7.02,.14,3.28,.14,wood,0,t*.29)
      }
      b(0,3.55,6.95,2.65,.23,.36,edging)
    }else{
      b(0,1.84,7.18,2.38,3.71,1.07,claret)
      pane(0,2.04,7.76,1.27,2.27)
      masonry(0,-1.33,7.18,2.4,2.72,1.1,shade)
      b(0,2.04,7.88,.075,2.28,.08,lime)
      add(H,0,3.69,7.18,2.89,.62,1.62,slate)
    }
    offset(0,0,0,s*half)
    for(let i=0;i<17;i++)b(0,.19+i*.24,3.416,13.53,.204,.057,clapboard)
    for(const x of [-4.36,0,4.36]){
      pane(x,2.17,3.5,1.26,2.19)
      b(x,2.17,3.58,.082,2.17,.08,edging)
      for(const t of [-1,1])b(x+t*.97,2.17,3.51,.49,2.27,.1,claret)
    }
    b(0,4.23,3.49,14.16,.19,.34,edging)
  }
  offset(0,0,-7.22)
  b(0,7.12,0,.076,1.09,.081,iron)
  b(0,7.26,0,.77,.079,.081,iron)
  offset(4.32,0,3.38)
  b(0,1.51,0,2.36,3.02,3.18,claret)
  add(H,0,3.05,0,2.94,1.07,3.66,slate)
  masonry(0,-1.91,0,2.36,3.85,3.21,shade)
  pane(0,1.62,1.62,.98,1.86)
  offset(5.51,0,3.38,half)
  pane(0,1.55,.06,1.41,1.97)
  b(0,1.51,.18,.1,1.96,.11,lime)
  obstacle(chapelX+4.92,chapelZ+2.4,2.95,3.66,chapelY+4.12,angle)
  const entranceX=chapelX-6.94*Math.sin(angle),entranceZ=chapelZ-6.94*Math.cos(angle)
  const walkY=ground(entranceX-1.4,entranceZ-4.9)
  for(let j=0;j<14;j++){
    const rise=chapelY+(walkY-chapelY)*j/14
    const x=entranceX-j*.37*Math.sin(angle),z=entranceZ-j*.37*Math.cos(angle)
    place(x,rise,z,angle)
    b(0,-1.41,0,2.57,2.85,.38,shade)
  }
  path([[-139,899],[-128,887],[-110,879],[-107,881],[-99.5,886.45]],1.79)
  for(let i=0;i<14;i++){
    const x=-91.2+i*.27,z=891+i
    place(x,ground(x,z),z)
    add(S,0,.52,0,1.95,1.96+.42*Math.sin(i),1.88,0x526931,i)
  }
  for(let i=0;i<9;i++)plant(-132+i*2.7,909+7*Math.sin(i*1.8),6.4+Math.sin(i)*1.63)
  finish()

  // The 1873 plan shows the mineral railway emerging below the ridge,
  // bending back downriver onto the long narrow quay. Adapt its shape to
  // the game's bank. Pier dimensions, chute spacing and wagons inferred.
  // La Benedicta tunnel. The mine track emerges from beneath the ridge,
  // then crosses the passenger line. Model the mouth and a short dark bore.
  const a=Math.atan2(25,-9),px=-129+10*Math.sin(a),pz=963+10*Math.cos(a)
  place(px,18.6,pz,a)
  const face=new T.Shape()
  face.moveTo(-5,-2);face.lineTo(-2.24,-2);face.lineTo(-2.24,2.63)
  face.absarc(0,2.63,2.24,pi,0,true)
  face.lineTo(2.24,-2);face.lineTo(5,-2);face.lineTo(5,6.34)
  face.lineTo(-5,6.34);face.closePath()
  const arch=new T.ExtrudeGeometry(face,{depth:5,bevelEnabled:false,curveSegments:10})
  add(arch,0,0,-5,1,1,1,shade)
  b(0,2.55,-4.95,4.87,5.7,.14,0x110f0f)
  b(0,6.42,-.24,10.47,.33,1.14,buff)
  for(let i=0;i<17;i++){
    const t=(i+.5)*pi/17
    b(2.58*Math.cos(t),2.63+2.58*Math.sin(t),.14,
      i===8?.94:.73,.478,.53,i%3?0xc2ab8b:0xb49b7b,0,t)
  }
  for(const s of [-1,1]){
    for(let i=0;i<6;i++)b(2.58*s,.215+i*.44,.14,.73,.425,.53,buff)
    b(2.64*s,2.63,.22,1.01,.18,.61,lime)
    masonry(4.37*s,1.64,.15,1.08,8.8,.65,shade)
    b(4.37*s,6.11,.21,1.29,.33,.89,buff)
    for(let i=0;i<5;i++){
      const h=5.23-i*.89
      add(rock(1,h+5,1.55),s*(4.4+i*.62),h*.5-2.5,.93+i*1.37,1,h+5,1.55,shade,s*.425)
      b(s*(4.4+i*.62),h+.08,.93+i*1.37,1.16,.2,1.58,buff,s*.425)
    }
  }
  obstacle(px,pz,11,11,25.25,a)
  obstacle(px+5*Math.sin(a),pz+5*Math.cos(a),15,5,23.6,a)
  // Blend the top and the two flanks back into the sampled hillside.
  const fill=new T.BufferGeometry(),verts=[],faces=[],uv=[],colors=[]
  const widths=[-16,-10,-7,-5,-4.35,0,4.35,5,7,10,16]
  for(const row of [0,-5,-12,-20,-28,-44])for(const u of widths){
    const side=Math.abs(u)
    const v=row===0&&side>4.35?Math.min(6.8,(side-4.35)*2.2):row
    const x=px+u*Math.cos(a)+v*Math.sin(a),z=pz-u*Math.sin(a)+v*Math.cos(a)
    const y=ground(x,z)-18.6
    const top=6.21-v*(v>0?.91:.091)+.11*Math.sin(u+v)
    const weight=Math.min(1,(16-side)/11,(44+v)/16)
    const n=verts.length/3,k=widths.length
    const height=y-.6+weight*(top-y+.6)
    verts.push(u,height,v-.05)
    uv.push(.5+x/1740,.5-z/1740)
    const tint=new T.Color(0x85974d).multiplyScalar(.9+.1*Math.cos(u+v))
    colors.push(tint.r,tint.g,tint.b)
    if(row<0&&row>-44&&side<12&&(n%3||side===7)){
      const size=2.8+Math.sin(n*2.45)
      add(S,u,height+.28,v,1.46*size,size,1.76*size,n%2?0x4c6536:0x657936,n)
    }
    if(n>=k&&n%k)faces.push(n-k-1,n-k,n,n-k-1,n,n-1)
  }
  fill.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  fill.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  fill.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  fill.setIndex(faces);fill.computeVertexNormals()
  if(earth)coat(fill,earth)
  add(fill,0,0,0,1,1,1,earth?0xffffff:0x677941)
  for(const depth of [6,16,26,36]){
    obstacle(px-depth*Math.sin(a),pz-depth*Math.cos(a),17,11,26.85+depth*.09,a)
  }
  const ore=[[px-5*Math.sin(a),pz-5*Math.cos(a)],[-104,954],[-74,936],[-47,911],[-28,883],
    [-18,850],[-18,818],[-24,791],[-54,714],[-72,663]]
  const chutes=[],walkways=[]
  for(let i=1;i<ore.length;i++){
    const [x,z]=ore[i-1],[X,Z]=ore[i],len=Math.hypot(X-x,Z-z)
    const a=Math.atan2(X-x,Z-z),m=Math.ceil(len/6.3),bay=len/m
    const y=18.6
    place((x+X)/2,y,(z+Z)/2,a)
    const deck=y-.07+(i%2)*.024
    b(0,deck-y-.19,0,5.11,.38,len+.72,wood)
    if(i>=7)walkways.push({x,z,a,deck,len})
    obstacle((x+X)/2,(z+Z)/2,5.31,len,y+.22,a)
    for(const s of [-1,1]){
      b(s*.68,.1,0,.15,.17,len+.17,iron)
      b(s*1.94,-1.05,0,.23,1.31,len+.42,0x464342)
      for(const h of [-1.69,-.44])b(s*1.94,h,0,.54,.13,len+.54,iron)
    }
    // The surviving stone supports and the long spans in Foto Thomas
    // (1909) are shown in docs/portugalete-1900.md.
    function pier(u){
      const cx=x+(X-x)*u,cz=z+(Z-z)*u,v=(u-.5)*len
      let low=ground(cx,cz)
      for(const dx of [-2.6,2.6])for(const dz of [-1.7,1.7]){
        low=Math.min(low,ground(cx+dx*Math.cos(a)+dz*Math.sin(a),cz-dx*Math.sin(a)+dz*Math.cos(a)))
      }
      const h=Math.max(1,y-2.4-low+.7)
      add(rock(4.76,h,2.56,true),0,-2.4-h/2,v,4.76,h,2.56,0xb39c80)
      masonry(0,-2.19,v,5.23,.44,2.98,0xceb798)
      for(const s of [-1,1])b(s*1.94,-1.86,v,.8,.23,1.93,iron)
    }
    // Each bend bears on a single pier. Set the uphill support back
    // from midspan at the skew crossing to clear the passenger train.
    if(i>1&&i<=8)pier(0)
    if(i>1&&i<8)pier(i===3?.38:.5)
    if(i===ore.length-1){
      pier(1-1.52/len)
      b(0,.55,len*.5-.58,3.16,1.34,.56,wood)
    }
    for(let j=0;j<m;j++){
      const u=(j+.5)/m,v=(u-.5)*len
      // Cross beams tie the girders together below the sleepers.
      b(0,-.65,v,4.02,.46,.24,iron)
      for(const s of [-1,1])b(s*1.94,-1.06,v,.47,1.21,.12,iron)
      for(let k=-2;k<=2;k++)b(0,-.021,v+k*bay/5,2.4,.09,.22,0x382d28)
      if(i>=8&&j%5===1){
        pier(u)
        const reach=i===8?16.7:17.5
        chutes.push({x:x+(X-x)*u,z:z+(Z-z)*u,a,deck,reach})
      }
    }
  }
  const oreLoader=loaders({scene,obstacle,place,b,add,S,cylinder},chutes,walkways)
  oreTrain(scene,obstacle,ore.map(([x,z])=>[x,18.785,z]))
  finish()
  return oreLoader
}
