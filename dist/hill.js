import * as T from './three.js'

// Positions are fitted to the old road network. The present convent and
// square give approximate anchors only. See docs/portugalete-1900.md.
export function hill({ground,obstacle,place,offset,add,b,rock,wall,H,G,tree,cylinder,opening,inlay,glass,finish}){
  const pi=Math.PI, half=pi/2, stone=0xbfa386, honey=0xd5b996, light=0xf2debd, plaster=0xe8d2ab,
    door=0x513c30, iron=0x373633, tile=0xa3533b, slate=0x454953, sand=0xead1a2
  function masonry(x,y,z,w,h,d,c){add(rock(w,h,d),x,y,z,w,h,d,c)}
  function foundation(x,z,w,d,y,a=half){
    place(x,y,z,a)
    masonry(0,-4,0,w+.72,8,d+.72,0x92735c)
    b(0,.022,0,w+.97,.19,d+.97,honey)
  }
  function cross(y,z){
    b(0,y,z,.14,1.6,.135,iron);b(0,y+.28,z,.96,.13,.13,iron)
  }
  function window(x,y,z,w=1.07,h=1.67,balcony=false){
    inlay(x,y,z,w+.35,h+.37,light)
    inlay(x,y,z+.032,w,h,glass)
    b(x,y,z+.065,.069,h,.065,door)
    b(x,y+h*.19,z+.065,w,.064,.07,door)
    const floor=y-h*.5
    b(x,floor-.09,z+.12,w+.48,.17,.38,stone)
    if(!balcony)return
    b(x,floor-.07,z+.35,w+.73,.2,.85,honey)
    b(x,floor+.91,z+.73,w+.54,.066,.073,iron)
    for(let i=-5;i<=5;i++)b(x+i*(w+.48)/10,floor+.46,z+.73,.06,.92,.06,iron)
    for(let s of [-1,1])b(x+s*(w+.48)/2,floor+.91,z+.37,.064,.068,.78,iron)
  }
  function wing(x,z,w,d,h,n,a=half){
    const y=ground(x-d*.42,z)+.19
    foundation(x,z,w,d,y,a)
    add(wall,0,h/2,0,w,h,d,plaster)
    b(0,h,0,w+.64,.4,d+.64,light)
    add(H,0,h+.2,0,d+1.19,2.71,w+1.19,tile,half)
    for(let f=0;f<4;f++){
      offset(0,0,0,f*half)
      const count=f%2?Math.floor(d/3):n
      const depth=(f%2?w:d)/2+.05
      for(let j=0;j<count;j++){
        const u=((j+.5)/count-.5)*(f%2?d:w)
        window(u,h-1.84,depth)
        if(j===(count>>1)&&f===0)b(u,1.39,depth,1.63,2.76,.12,door)
        else window(u,2.01,depth,.82,1.34)
      }
    }
    obstacle(x,z,w+1,d+1,y+h+2.96,a)
  }
  // Santa Clara. The walled precinct contains an orchard, convent wings
  // around an open court, a separate house and a church with a bell gable.
  function enclosure(x,z,X,Z){
    const n=Math.ceil(Math.hypot(x-X,z-Z)/2.42),a=Math.atan2(X-x,Z-z)
    for(let i=0;i<n;i++){
      const u=x+(X-x)*(i+.5)/n,v=z+(Z-z)*(i+.5)/n,d=Math.hypot(X-x,Z-z)/n+.07
      const y=ground(u,v)
      place(u,y,v,a)
      masonry(0,.79,0,.65,2.74,d,stone)
      b(0,2.18,0,.77,.17,d,honey)
      obstacle(u,v,.7,d,y+2.24,a)
    }
  }
  const fence=[[-222,57],[-222,8],[-287,9],[-315,24],[-315,100],[-229,98],[-222,67]]
  for(let i=1;i<fence.length;i++)enclosure(...fence[i-1],...fence[i])
  for(const z of [57,67]){
    place(-222,ground(-222,z),z)
    masonry(0,1.32,0,1.3,3,1.3,honey);b(0,2.93,0,1.6,.25,1.6,light)
  }
  for(let i=0;i<4;i++)for(let j=0;j<7;j++){
    const x=-234-j*8.3,z=15+i*5.3
    place(x,ground(x,z),z)
    b(0,.12,0,7.89,.18,3.96,0x886446,0,0,-.178)
    for(let k=-1;k<=1;k++)b(0,.26,k*1.15,7.48,.29,.76,0x778443,0,0,-.178)
  }
  for(let i=0;i<3;i++)for(let j=0;j<7;j++){
    const x=-292-i*8.3,z=37+j*8.75+Math.sin(i+j)
    place(x,ground(x,z),z);tree(0,0,0,4.79+Math.cos(i*6+j)*1.36)
  }
  for(const [x,z] of [[-243,49],[-238,42],[-246,80],[-242,88],[-234,84],[-259,89],[-277,85],[-309,29]]){
    place(x,ground(x,z),z);tree(0,0,0,8.3,true)
  }
  wing(-268,40,31,8,7.88,9,0)
  wing(-280,55,22,8,7.37,7)
  wing(-256,51,14,8,8.21,5)
  wing(-238,76,12,10,7.3,3)
  place(-238,ground(-242.2,76)+.19,76,half)
  for(let j=0;j<9;j++)b(0,-1.16-j*.12,5.36+j*.31,3.22,2.49-j*.27,.34,stone)
  const cy=ground(-282,65)+.2
  foundation(-268,65,13,31,cy)
  masonry(0,5,0,12.6,10,30,0xcdb192)
  add(G,0,10,0,13.56,3.23,31.5,tile)
  for(const s of [-1,1]){
    offset(0,0,0,s*half)
    for(const u of [-11,-4,3,10]){
      opening(u,5.7,6.35,1.51,2.81,door,true)
      masonry(u-2.86,4,6.73,.93,8,1.32,stone)
    }
    b(0,9.87,6.3,30.55,.31,.65,light)
  }
  offset(0,0,0)
  for(const s of [-1,1])masonry(5.72*s,5.01,15.17,.92,10.2,.57,honey)
  opening(0,.14,15.08,3.22,4.67,door)
  for(let i=-4;i<=4;i++)b(i*.34,1.68,15.17,.046,3.08,.07,iron)
  b(0,5.24,15.2,5.62,.34,.79,light)
  opening(0,6.16,15.08,1.92,2.84,door,true)
  b(0,10,15.12,13.25,.4,.75,light)
  // A low masonry screen holding two bronze bells, with a central cross.
  masonry(0,11.63,15.18,5.65,3.14,.93,honey)
  for(const i of [-1,0,1])masonry(i*2.49,14.18,15.2,.68,2.83,1.16,stone)
  for(const s of [-1,1]){
    cylinder(1.24*s,14.87,15.2,.13,1.11,iron)
    cylinder(1.24*s,14.11,15.2,.81,.83,0x705134)
    cylinder(1.24*s,13.72,15.2,1.11,.24,0x694328)
    cylinder(1.24*s,13.51,15.2,.18,.42,iron)
  }
  b(0,15.6,15.19,5.96,.52,1.34,light)
  add(G,0,15.86,15.19,6.38,1.63,1.65,tile)
  cross(18.07,15.19)
  for(let i=0;i<27;i++){
    const z=15.51+.38*i,top=(ground(-268+25.39,65)+.24-cy)*i/26+.14
    const h=cy+top-ground(-268+z,65)+.42
    b(0,top-h/2,z,5.52,h,.41,honey)
  }
  obstacle(-268,65,14,32,cy+13.42,half)
  obstacle(-253,65,7,3,cy+18.97,half)
  finish()
  // Plazuela del Cristo at the inland end of the medieval streets.
  // Narrow nave with a side sacristy, using the demolition plan C180-004.
  const y=ground(-340,268)+.32
  foundation(-330,268,8.7,19.62,y,half)
  add(wall,0,3.43,0,8.64,6.86,19.4,plaster)
  add(G,0,6.87,0,9.59,2.46,20.42,tile)
  for(const s of [-1,1]){
    offset(0,0,0,s*half)
    for(let i=-1;i<=1;i++)opening(i*5.16,3.95,4.37,1.23,2.12,door,true)
    for(const u of [-8,-2.58,2.58,8])masonry(u,2.73,4.59,.8,5.46,.84,honey)
    b(0,6.68,4.41,20,.34,.59,honey)
  }
  offset(0,0,0)
  opening(0,.15,9.81,4.47,5.14,door)
  for(let i=-9;i<=9;i++){
    const x=i*.23
    b(x,1.34+Math.sqrt(5-x*x)*.5,9.94,.071,2.54+Math.sqrt(5-x*x),.075,iron)
  }
  for(const h of [.52,2.63])b(0,h,9.97,4.5,.09,.09,iron)
  for(const s of [-1,1])masonry(s*3.88,3.43,9.77,.81,6.94,.55,stone)
  b(0,6.76,9.78,9.47,.31,.77,honey)
  cross(9.87,9.62)
  masonry(6.76,2.15,-6.36,5.16,4.31,6.61,honey)
  add(H,6.76,4.31,-6.36,5.79,1.52,7.13,tile)
  for(let j=0;j<21;j++)b(0,-1.88-j*.145,10+j*.35,5.38,4-j*.21*.55,.37,stone)
  obstacle(-330,268,20.6,9.8,y+10.66)
  obstacle(-336,261,7.12,5.8,y+5.87)
  // Gorostiza–Mier. Follow Saracibar's 1886 front elevation, before
  // the projecting tiled roof and open loggia in the 1912 alteration.
  const my=ground(-300,267)+.16
  foundation(-291,267,22,16,my,-half)
  masonry(0,1.63,0,22,3.26,16,stone)
  add(wall,0,9.07,0,22,11.62,16,0xd9b398)
  add(H,0,14.98,0,17.09,3.88,23.28,tile,half)
  for(let f=0;f<4;f++){
    offset(0,0,0,f*half)
    const front=f%2?11.04:8.04
    for(const j of [-1,0,1]){
      const u=j*(f%2?5.06:7.32)
      if(!j&&!f)opening(0,.04,front,2.81,4.28,door)
      else window(u,1.79,front,1.37,1.76)
      for(let k=0;k<3;k++)window(u,5.46+k*3.73,front,1.73,2.4,k>0)
    }
  }
  offset(0,0,0)
  for(const h of [3.15,7.15,10.84,14.92])b(0,h,0,22.63,.29,16.68,light)
  const mansard=new T.CylinderGeometry(.31,.707,1,4).rotateY(pi/4)
  masonry(12.47,8.91,4.91,7.04,17.82,7.66,0xc49470)
  for(const s of [-1,1])for(let i=0;i<16;i++)b(12.47+s*3.23,.53+i*1.09,8.79,i%2?.55:.88,1,.41,light)
  for(const h of [3.16,7.14,11.04,15.84,17.82])b(12.47,h,4.91,7.52,.35,8.09,honey)
  for(const h of [1.82,5.37,9.29])window(12.47,h,8.85,2.23,2.55,h>4)
  for(const i of [-1,0,1])opening(12.47+i*1.62,11.49,8.84,1.16,3.56,door)
  add(mansard,12.47,20.46,4.91,8.09,5.24,8.48,slate)
  b(12.47,19.71,8.15,2.41,3.35,1.19,honey)
  opening(12.47,18.68,8.81,1.33,2.35,door)
  add(G,12.47,21.24,8.18,2.72,.73,1.52,slate)
  cylinder(12.47,23.77,4.91,.17,1.73,iron)
  b(0,-.01,8.58,4.62,.32,1.22,stone)
  obstacle(-291,267,23,17,my+19,-half)
  obstacle(-295.91,279.47,8.24,9,my+24.62)
  // The former barracks on the road to Santurce and Casa Vicuña on the
  // Ojillo appear on opposite sides of the junction in AMP C91/23.
  const by=ground(-296,213)+.2
  foundation(-285,213,27,19,by,-half)
  add(wall,0,5.61,0,27,11.2,19,0xd3bc9a)
  add(H,0,11.32,0,20.34,3.67,28.28,tile,half)
  add(G,0,11.33,4.58,9.21,3.91,11.09,tile)
  for(let f=0;f<4;f++){
    offset(0,0,0,half*f)
    const front=f%2?13.54:9.54
    const bays=f%2?2:3
    b(0,11.17,front,front>10?19.54:27.55,.39,.56,honey)
    for(let j=-bays;j<=bays;j++){
      if(j===0&&f===0)opening(0,.12,front,2.83,3.14,door)
      else window(3.61*j,1.72,front,1.35,1.94)
      for(let k=0;k<2;k++)window(j*3.61,5.35+3.66*k,front,1.46,2.31,!f&&Math.abs(j)<2)
    }
  }
  offset(0,0,0)
  for(let i=0;i<5;i++)b(0,.047-i*.17,9.84+i*.36,4.45,.35,.39,honey)
  obstacle(-285,213,20,28,by+15.37)
  wing(-357,237,17,14,9.56,4,0)
  place(-357,ground(-363,237)+.19,237)
  for(const i of [-1,1])window(i*2.12,7.84,7.21,1.54,2.05,true)
  enclosure(-367,250,-355,250)
  enclosure(-351,250,-342,250)
  for(const [x,z,h] of [[-350,248,7],[-373,244,8],[-371,233,8],[-323,282,8],[-329,286,9],[-340,289,7],[-279,278,7],[-278,261,8],[-278,253,6],[-313,225,7]]){
    place(x,ground(x,z),z);tree(0,0,0,h)
  }
  finish()
}
