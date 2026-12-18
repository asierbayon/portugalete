// The palace and its garden share the southeast axis of the front door.
// See the 1904 photograph and the protected site plan in the field notes.
import * as T from './three.js'
import {torre,torrePoint as at} from './santurce-plan.js'
import {gardens,iron,pale,stone,wood} from './santurce-gardens.js'
import {walkway} from './walkway.js'
const {PI,cos,sin}=Math

export function casaTorre(kit){
  const {scene,place,offset,add,b,H,S,cylinder,inlay,glass,finish,cutStone,obstacle}=kit
  const {ashlar,building,panel,railing,balcony,pier,fence,plant,grove}=gardens(kit)
  const {block,perch}=building(torre)
  const ochre=0xe2c492,carved=0xc8a56f,red=0x95523c,shutter=0x354943
  const ball=new T.SphereGeometry(.5,9,7)
  const stonework=(u,y,v,w,h,d,c=pale,a=0,r=0,p=0)=>add(ball,u,y,v,w,h,d,c,a,r,p)
  const side=torre.w/2
  ashlar(0,6.19,0,torre.w,12.31,torre.d,ochre)
  for(const [h,s,t,c] of [[.62,.17,.24,carved],[4.54,.17,.29,carved],
    [8.72,.1,.23,stone],[9.01,.12,.16,carved],[12.18,.43,.26,wood],[12.36,.8,.18,0x503a30]])
    b(0,h,0,torre.w+2*s,t,torre.d+2*s,c)
  add(H,0,12.43,0,23.31,3.47,23.31,red,PI/2)
  for(let face=0;face<4;face++){
    offset(0,0,0,face*PI/2)
    const count=face%2?4:5
    for(let i=0;i<count;i++){
      const u=(i-(count-1)/2)*(face%2?4.65:4.16)
      const entry=!face&&Math.abs(u)<5
      if(entry){
        // Three stone surrounds with stepped heads and double leaves.
        b(u,2.02,side,2.98,4.05,.31,carved)
        b(u,1.98,side+.18,2.52,3.78,.11,shutter)
        for(const s of [-1,1]){
          for(let j=0;j<4;j++){
            b(u+s*.616,.64+j*.89,side+.25,1.08,.77,.08,0x576258)
            b(u+s*.616,.64+j*.89,side+.29,.94,.62,.05,shutter)
          }
          b(u+s*1.41,2.01,side+.19,.105,4.02,.18,pale)
          b(u+s*.12,1.78,side+.34,.12,.18,.08,0xb99258)
          b(u+s*.95,4.02,side+.18,1.12,.134,.21,pale)
          b(u+s*.47,4.17,side+.18,.139,.4,.21,pale)
        }
        b(u,4.33,side+.18,1.08,.14,.21,pale)
      }else{
        panel(u,2.36,side,1.29,1.85,carved)
        for(let j=-3;j<=3;j++)b(u+j*.173,2.33,side+.23,.047,1.84,.059,iron)
      }
      panel(u,6.46,side,1.49,2.93,carved)
      if(face===0||face===2)balcony(u,4.93,side,2.44,!u?1.09:.59)
      if(!u&&!face){
        for(const s of [-1,1]){
          b(s*.79,6.51,side+.19,.105,3.04,.18,pale)
          b(s*.65,8.04,side+.18,.53,.134,.21,pale)
          b(s*.35,8.16,side+.18,.139,.37,.21,pale)
        }
        b(0,8.34,side+.18,.81,.14,.21,pale)
      }
      const top=!u&&!face
      panel(u,top?10.52:10.68,side,1.18,top?2.16:1.39,carved)
      if(top)balcony(u,9.43,side,1.81,.35)
    }
    for(let j=-7;j<=7;j++)b(j*1.49,12.12,side+.43,.144,.246,.72,wood)
    // Glazed lantern, mast and the two chimneys on the roof.
    b(0,15.68,2.46,5,2.76,.22,wood)
    for(let n=-2;n<=2;n++)inlay(n*.936,16.05,2.588,.844,1.33,glass)
    b(0,16.62,2.62,5.1,.1,.11,wood)
  }
  offset(0,0,0)
  b(0,17.18,0,5.9,.27,5.9,wood)
  add(H,0,17.31,0,5.95,1.15,5.95,red)
  cylinder(0,19.39,0,.09,2.28,iron)
  for(const s of [-1,1]){
    ashlar(4.8*s,14.58,4.1,.74,3.39,.76)
    b(4.8*s,16.18,4.1,1.02,.17,1.07,pale)
  }
  block(0,0,22.7,22.7,12.55)
  block(0,0,16.21,14.1,15.24)
  block(0,0,5.72,5.72,18.46)
  perch(0,0,20.56)
  for(const s of [-1,1])perch(s*9.4,11.38,12.62)
  // The Hormaza arms straddle the east corner. The Lizana arms are
  // inside, in the stained glass above the stairs.
  offset(side,6.9,side,PI/4)
  b(0,0,0,1.54,1.67,.46,carved)
  stonework(0,-.68,.07,1.48,.94,.53,carved)
  b(0,0,.25,.088,1.94,.089,pale)
  b(0,0,.25,1.5,.084,.089,pale)
  b(-.38,.39,.24,.34,.56,.15,pale)
  for(const s of [-1,1]){
    for(let j=0;j<3;j++)stonework(s*(.98-.071*j),.51-j*.51,0,.49,.68,.48,ochre)
    stonework(.37*s,.36*s,.28,.46,.26,.16,stone)
    b(.34+s*.111,-.39,.25,.076,.58,.136,pale)
  }
  b(0,.97,0,1.76,.24,.54,pale)
  stonework(0,1.37,0,.77,.69,.55,stone)
  for(let j=-2;j<=2;j++)stonework(j*.25,1.78,0,.26,.6,.29,ochre,0,-j*.35)
  // Two-storey garden wing and the semicircular bay on its west side.
  offset(0,0,0)
  ashlar(-12.54,4.35,.32,3.63,8.9,12.92,ochre)
  cylinder(-14.25,4.36,2.74,5.05,8.89,ochre)
  b(-12.54,8.87,.32,3.82,.28,13.21,stone)
  cylinder(-14.25,8.87,2.74,5.47,.28,stone)
  railing(-12.48,9,6.79,3.81)
  for(let i=0;i<6;i++){
    const a=-PI*(i+.5)/6
    offset(-14.25+2.47*sin(a),0,2.74+2.47*cos(a),a)
    for(const h of [2.36,6.49])panel(0,h,0,.72,2.46)
    railing(0,9,.15,1.41)
  }
  offset(-14.36,0,-3,-PI/2)
  for(const u of [-1.68,1.68])for(const h of [2.36,6.49])panel(u,h,0,1.32,2.42)
  railing(0,9,.09,6.52)
  block(-13,0,4.2,13.1,9.94)
  block(-14.4,2.74,5.1,5.23,9.94)
  perch(-16.82,2.74,9.94)

  // The steps descend between reclining lions. Share the tread faces
  // with the walking code, including the narrow last step at street level.
  place(torre.x,torre.y+.18,torre.z,torre.a)
  const court=walkway(scene,'Casa Torre • Paseo y escalinata',
    new T.MeshLambertMaterial({map:cutStone.map,color:0xf3ddba,side:T.DoubleSide}))
  const lawn=walkway(scene,'Casa Torre • Jardín',
    new T.MeshLambertMaterial({color:0x7a904d,side:T.DoubleSide}))
  function point(u,v,h=0){
    const [x,z]=at(u,v)
    return [x,torre.y+.18+h,z]
  }
  function slab(surface,u,U,v,V,h=0){
    surface.quad(point(u,v,h),point(u,V,h),point(U,V,h),point(U,v,h))
  }
  // In the view from Calle Mayor the wall tapers towards the stairs.
  // Keep its coping, rail, walkable lawn and collision on the same line.
  const edge=v=>12.59-.25*(v-10.8)
  lawn.quad(point(-12.59,10.8,-.077),point(-12.59,30.6,-.077),
    point(edge(30.6),30.6,-.077),point(edge(10.8),10.8,-.077))
  slab(court,-9.2,9.2,10.8,14.21)
  slab(court,-3.1,3.1,28.4,30.6)
  for(const s of [-1,1]){
    const end=s<0?-12.59:edge(30.6),start=s*12.59
    const yaw=Math.atan2(end-start,19.8),length=Math.hypot(end-start,19.8)
    const width=Math.abs(end)-3.1,front=(end+3.1*s)/2
    ashlar(front,-.62,30.47,width,1.66,.38)
    railing(front,.23,30.47,width)
    block(front,30.47,width,.4,1.16)
    offset(start,0,10.8,yaw)
    ashlar(0,-.62,length/2,.34,1.66,length+.18)
    b(0,.24,length/2,.48,.12,length+.21,pale)
    obstacle(...at((start+end)/2,20.7),.35,length,torre.y+1.57,torre.a+yaw)
    for(let k=1;k<=5;k++){
      const v=length*k/5
      railing(0,.26,v-length/10,length/5,PI/2)
      ashlar(0,.83,v,.49,1.48,.5)
      b(0,1.57,v,.64,.15,.65,pale)
      b(0,1.69,v,.54,.12,.55,stone)
    }
    offset(0,0,0)
    // Two gravel paths curve round the long central flower bed.
    let prev
    for(let j=0;j<=26;j++){
      const a=PI*j/26,v=21.305-7.095*cos(a),q=3.46*sin(a)
      const u=q*s,U=(q+3.1)*s
      const next=[point(u,v),point(U,v)]
      if(prev){
        const [a,b]=prev,[c,d]=next
        if(s>0)court.quad(a,c,d,b)
        else court.quad(b,d,c,a)
      }
      prev=next
      if(j>1&&j<25){
        add(S,s*(q-.43),.097,v,.89,.57,1.04,0x44603a)
        add(ball,s*(q-.47),.36,v,.41,.24,.36,j%3?0xf2e6c5:0xde6547)
      }
      if(j%2===0){
        const h=.76+.18*cos(j*1.42)
        add(S,s*(q+3.93),h*.5,v,1.52,h+.31,1.93,0x4a6e40)
        if(s>0)add(S,edge(v)-1.33,h,v,2.46,1.38+h,2.73,0x415d33)
      }
    }
    // Stone plinths flank the stair.
    ashlar(s*3.62,-.32,32.28,1.07,2.34,3.71)
    b(s*3.62,.89,32.28,1.24,.18,3.89,pale)
    block(s*3.62,32.28,1.07,3.71,1.89)
  }
  // Concentric bands of bedding plants within the oval border. Leave the
  // base of the figure and a clear view from both paths.
  for(let k=0;k<3;k++)for(let j=0;j<32;j++){
    const a=PI*j/16,u=(2.54-.83*k)*sin(a),v=21.32+(5.28-k*1.41)*cos(a)
    if(v<18.36&&Math.abs(u)<1.1)continue
    const h=.27+.119*k+.054*sin(j*7)
    add(S,u,h-.24,v,1.44,.88,1.83,k===1?0x749340:0x4c7039,a)
    if(k!==1||j%2===0)add(ball,u,h+.14,v,.28,.24,.27,
      k===1?0xf9df99:j%3?0xc45844:0xffebd5)
  }
  for(let k=-2;k<=2;k++)add(S,0,.25,21.67+k,1.72,.99,1.82,0x667f39)
  for(let k=0;k<9;k++){
    const v=30.6+k*.38,h=-.15*(k+1)
    slab(court,-3.1,3.1,v,v+.38,h)
    ashlar(0,h-.58,v+.19,6.21,1.13,.38,pale)
    b(0,h+.073,v,6.204,.154,.035,0x987b5e)
    b(0,h+.146,v+.012,6.218,.043,.102,pale)
  }
  court.finish()
  lawn.finish()

  // Limestone figure. One knee rests on the prow, with the hands
  // together and the folds of the skirt swept back towards the door.
  offset(0,-.081,17.23)
  const lime=0xfff6e2,shadow=0xd8cbb5
  b(0,.11,0,1.26,.24,1.24,pale)
  b(0,.28,0,1.14,.16,1.11,lime)
  const pedestal=new T.CylinderGeometry(.51,.78,.52,4,1,false,PI/4)
  add(pedestal,0,.51,0,1,1,1,shadow)
  b(0,.78,0,.97,.12,.96,lime)
  b(0,.88,0,.87,.09,.88,pale)
  cylinder(0,.97,0,.67,.14,lime)
  stonework(0,1.23,0,.71,.69,.63,shadow)
  // The strakes angle up to the bow. Carve the eye just below the gunwale.
  for(let j=0;j<4;j++){
    const y=1.21+j*.095
    stonework(-.034,y,.195,.72-j*.034,.223,.34,lime,0,-.41)
    b(-.027,y+.05,.336,.62-j*.027,.034,.04,pale,0,-.41)
  }
  stonework(-.231,1.513,.359,.061,.067,.028,stone)
  for(let j=-4;j<=4;j++){
    stonework(j*.076,1.19+.012*j*j,.31-.009*j*j,.13,.113,.116,shadow)
    stonework(j*.075+.021,1.19+.012*j*j,.34-.009*j*j,.084,.079,.081,lime)
  }
  stonework(.05,1.78,-.034,.51,.98,.54,lime,0,.1,.29)
  stonework(-.12,1.72,.191,.29,.46,.327,lime)
  for(let i=-2;i<=2;i++)
    stonework(.09*i,1.73,-.193,.13,.96,.35,i%2?lime:shadow,0,i*.05,.36)
  stonework(-.035,2.16,.08,.471,.55,.34,lime,0,.09,.14)
  stonework(-.03,2.39,.126,.169,.217,.182,lime)
  stonework(-.03,2.54,.146,.236,.283,.224,lime,0,.16,-.37)
  stonework(-.036,2.556,.257,.039,.056,.055,lime)
  for(const s of [-1,1]){
    stonework(-.034+s*.05,2.58,.236,.039,.012,.021,stone)
    for(let i=0;i<6;i++)
      stonework(-.032+s*(.111-.061*cos(i*.56)),2.649-i*.059,.126-i*.032,.116,.129,.141,pale)
  }
  for(const s of [-1,1]){
    stonework(s*.089-.028,2.49,.082,.128,.318,.2,shadow,0,.21,-.44)
    stonework(s*.23-.038,2.19,.174,.112,.366,.13,lime,0,.13*s,-.59)
    stonework(s*.146-.043,2.19,.303,.12,.331,.123,lime,0,s*.77,.36)
    stonework(s*.035-.035,2.34,.338,.092,.188,.11,lime)
  }
  b(.028,2.429,.387,.031,.269,.043,shadow,0,-.67)
  b(.072,2.482,.388,.154,.032,.04,shadow,0,-.67)
  block(0,17.23,1.26,1.24,2.65)
  for(const s of [-1,1]){
    offset(s*3.62,.985,32.24)
    stonework(0,.27,-.095,.81,.59,1.91,pale)
    stonework(0,.38,-.67,.83,.72,1.02,lime)
    stonework(0,.58,.43,.77,.94,.79,lime)
    stonework(0,.91,.59,.57,.62,.61,pale)
    for(const t of [-1,1]){
      stonework(t*.225,.147,.77,.256,.26,.98,lime)
      stonework(t*.224,1.13,.52,.171,.21,.176,pale)
      stonework(t*.105,.94,.864,.07,.051,.06,stone)
      for(let i=0;i<5;i++)
        stonework(t*(.27+.06*sin(i)),1.08-i*.146,.52,.24,.346,.24,shadow,0,t*.23)
    }
    stonework(0,.78,.859,.331,.237,.265,lime)
    stonework(0,.86,.968,.137,.097,.08,stone)
    perch(s*3.62,32.82,2.213)
  }
  fence([at(12.59,10.77),at(12.59,-13.5),at(-51,-13.5)],.77)
  fence([at(-51,-13.5),at(-51,25),at(-31,24),at(-16,19),at(-12.59,17)],.98,false)
  pier(...at(12.59,-13.5))
  for(const [u,v,h] of [[-20,-6,11],[-30,14,9],[-37,16,7],[-21,11,9],[-18,17,7],[-10.83,18.3,8.83],[-11.3,24,6.1]])
    plant(...at(u,v),h)
  place(torre.x,torre.y+.18,torre.z,torre.a)
  for(const s of [-1,1])for(const v of [15,21,27]){
    offset(s<0?-10.47:edge(v)-1.61,-.06,v)
    add(S,0,.82,0,2.79,2.24,3.34,0x416438)
    add(S,-.43*s,1.64,0,1.94,2.22,2.1,0x60814a)
  }
  grove(-752,-1355,2,3,5.67)
  finish('Santurce • Palacio de Casa Torre')
}
