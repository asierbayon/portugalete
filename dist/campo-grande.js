// Three silhouettes on the approach to the old harbour. The front axes
// follow the coast. These are the villas in the photographs of 1896.
import * as T from './three.js'
import {gardens,pale,wood,stone,iron} from './santurce-gardens.js'
import {arana,sangines,bellamar,villaPoint} from './santurce-plan.js'
const {cos,sin,PI}=Math

export function campoGrande(kit){
  const {place,offset,b,add,cylinder,S,H,G,wall,inlay,opening,glass,ground,paint,coat,finish}=kit
  const {building,ashlar,panel,balcony,railing,fence,pier,plant,grove,bed}=gardens(kit)
  const ivory=0xfff1d5,pearl=0xf3e7d3,red=0x9f523e,slate=0x44545f,gold=0xbe8940
  const octagon=new T.CylinderGeometry(.5,.5,1,8,1,false,PI/8)
  const spire=new T.ConeGeometry(.5,1,8,1,false,PI/8)
  const finial=new T.SphereGeometry(.5,8,5)
  const cornice=0xd9c4a2,blue=0x435467
  const tiles=paint(128,(fill,grey)=>{
    for(let j=0;j<16;j++)for(let i=-1;i<11;i++){
      const x=(i+(j%2)*.5)*12,y=j*8
      fill(x,y,12,8,'#726a6a')
      fill(x+.6,y+1,11.3,6.9,grey(213+29*cos(j*.5-i*4)))
    }
  },21)
  const mansard=coat(new T.CylinderGeometry(.505,Math.SQRT1_2,1,4,1,false,PI/4),tiles,15,1.72)
  const gable=coat(G.clone(),tiles,1.39,1.62),plaster=G.clone()
  // Leave the vertical ends open. Otherwise the slates fill the attic
  // arches in front of the recessed balcony.
  gable.setIndex([3,4,5,6,7,8,12,13,14,15,16,17])
  function fin(x,y,z,l=1){
    cylinder(x,y+l*.53,z,.075,l*1.2,iron)
    add(finial,x,y+l*.39,z,.25,.32,.25,gold)
  }
  function flue(x,y,z,h){
    ashlar(x,y+h/2,z,.8,h,.92,pearl)
    b(x,y+h,z,1.07,.21,1.14,stone)
    for(const s of [-1,1])cylinder(x,y+h+.39,z+s*.24,.329,.71,red)
  }
  // Arana-Vildósola. The turret on the seaward corner and paired
  // arched attic lights stand out in the view along the tram road.
  const palace=building(arana)
  add(wall,0,6.3,0,22,12.52,17,ivory)
  for(const [h,c,w] of [[.8,cornice,.27],[4.63,pale,.22],[8.33,cornice,.16],[12.2,cornice,.38],[12.48,pearl,.54]])
    b(0,h,0,22+2*w,.234,17+2*w,c)
  add(mansard,0,14.55,0,23.02,4.28,17.92,slate)
  b(0,16.71,0,16.58,.24,12.96,blue)
  add(H,0,16.79,0,12.5,1.34,16.38,slate,PI/2)
  for(let f=0;f<4;f++){
    offset(0,0,0,f*PI/2)
    const side=f%2,v=side?11:8.5,w=side?8.5:11
    for(let i=-2;i<=2;i++){
      if(f===0&&i===-2||f===3&&i===2)continue
      const u=i*(side?3.28:4.17)
      if(i||side)panel(u,2.53,v,1.45,2.46,cornice)
      else{
        opening(0,.19,v+.08,2.4,3.71,wood)
        b(0,1.63,v+.17,.094,2.87,.122,iron)
        for(const s of [-1,1]){
          b(s*1.76,2.25,v+.59,.32,4.54,.32,pearl)
          b(s*1.76,4.36,v+.59,.62,.32,.61,cornice)
        }
      }
      for(const [h,l] of [[6.62,2.9],[10.48,2.45]]){
        panel(u,h,v,1.41,l,cornice)
        if(!side&&(i===0||h<7&&Math.abs(i)===1))
          balcony(u,h-l/2-.073,v,2.3,i===0?1.15:.56)
      }
    }
    // Masonry gable in front of the slates. Upper dormers flank the
    // central pair. The iron cresting follows the break in the roof.
    add(wall,0,13.73,v-.94,5.8,2.51,2.02,pearl)
    add(plaster,0,14.96,v-1.73,5.8,3.18,3.59,ivory)
    for(const s of [-1,1]){
      opening(s*.812,12.91,v+.146,1.139,2.42,glass,true)
      b(s*1.51,16.54,v+.18,4.63,.247,.32,cornice,0,-s*.825)
      b(s*2.87,13.78,v+.15,.277,2.83,.34,cornice)
      const u=s*(side?5.36:6.81)
      b(u,13.69,v-1.17,1.61,1.87,1.59,cornice)
      inlay(u,13.71,v-.354,1.13,1.49,glass)
      add(gable,u,14.61,v-1.43,2.13,.89,2.56,slate)
      for(let i=0;i<9;i++)b(s*(w-.31),1.05+i*1.27,v,.67,.89,.117,cornice)
    }
    add(finial,0,16.18,v+.14,.63,.64,.21,stone)
    fin(0,18.06,v-.14)
    const z=v*.727
    b(0,17.18,z,1.46*w,.077,.073,iron)
    for(let i=-12;i<=12;i++)b(i*w*.06,17.08,z,.05,.82,.05,iron)
  }
  offset(0,0,0)
  flue(5.2,14.7,4.71,4.88)
  flue(-4.8,15,-4.61,4.13)
  const tx=-9.88,tz=7.36
  add(octagon,tx,8.48,tz,6.22,17.33,6.22,pearl)
  for(const h of [.86,4.59,8.32,12.43,16.49,16.85])add(octagon,tx,h,tz,6.65,.269,6.65,cornice)
  const needle=coat(spire.clone(),tiles,6,2.61)
  add(needle,tx,21.79,tz,6.71,9.72,6.71,blue)
  add(octagon,tx,17.05,tz,7.29,.19,7.29,slate)
  fin(tx,26.51,tz,2.12)
  for(let k=0;k<8;k++){
    offset(tx,0,tz,k*PI/4)
    if(k<2||k>3){
      for(const h of [2.71,6.54,10.49,14.7])panel(0,h,2.88,1.09,2.1,cornice)
      b(1.12,8.52,2.87,.17,15.5,.19,pale)
      for(const s of [-1,1])b(s*.67,16.29,3.03,.133,.52,.35,stone)
    }
    b(0,21.78,1.57,.077,10.21,.075,iron,0,0,-.31)
  }
  palace.block(0,0,22.78,17.84,12.73)
  palace.block(0,0,19.6,14.16,17.41)
  palace.block(0,0,11.1,7.6,18.12)
  palace.block(tx,tz,6.56,6.56,18.77)
  palace.block(tx,tz,4.1,4.1,22.93)
  palace.block(tx,tz,1.8,1.8,26.45)
  palace.block(tx,tz,.29,.29,28.9)
  palace.perch(tx,tz,28.91)
  palace.perch(0,0,18.14)

  // Sanginés, facing the rocks. The two projecting steep gables, deep
  // arcades and glazed lookout make a deliberately different silhouette.
  const house=building(sangines)
  const brick=0xbd6748,frame=0x6c4631,teal=0x3f6561
  const brickwork=paint(128,(fill,grey)=>{
    fill(0,0,128,128,'#f7e8dc')
    for(let i=0;i<16;i++)for(let j=-1;j<9;j++)
      fill(j*16+8*(i%2),i*8+.54,15.32,7.3,grey(184+35*sin(i*13+j)))
  })
  const redWall=coat(new T.BoxGeometry(),brickwork,3.91,4.65)
  add(redWall,0,5.46,0,17,10.91,16,brick)
  for(const h of [1.04,4.84,5.46,9.18,10.42])
    b(0,h,0,17.23,h===4.84?.38:.21,16.27,ivory)
  add(gable,0,10.86,0,17.96,6.36,17.55,slate,PI/2)
  for(let side=0;side<4;side++){
    offset(0,0,0,side*PI/2)
    const end=side%2,v=end?8.5:8
    const u=end?0:side===2?1.6:1.94
    if(!end){
      add(redWall,u,5.36,8.66,8.62,10.67,2.71,brick)
      for(const h of [1.04,4.84,5.46,9.18,10.42])
        b(u,h,8.69,8.85,.27,2.85,ivory)
    }
    const face=end?v:10.05
    if(end)add(plaster,u,10.87,v-.17,16.01,5.66,.43,pale)
    else add(gable,u,10.88,7.12,10.57,6.38,8.04,slate)
    // Carved tie beam, paired brackets, finial and recessed arched balcony.
    if(!end){
      add(plaster,u,10.67,10.01,9.84,6.09,.23,pale)
      opening(u,10.61,10.18,4.44,4.79,frame)
      for(const s of [-1,1]){
        inlay(u+s*.83,12.27,10.28,1.36,2.77,glass)
        b(u+s*2.48,13.98,11.11,8.21,.22,.27,frame,0,-s*.88)
        b(u+s*2.37,11.28,10.93,.124,1.15,.13,wood,0,s*.6)
      }
      fin(u,17.26,11.09,1.35)
      balcony(u,10.84,10.17,5.98,1.02)
      for(let j=-5;j<=5;j++)b(u+j*.48,10.39,10.53,.146,.19,1.18,wood,0,0,-.49)
      for(let j=-7;j<=7;j++)b(u,16.99,6.92+j*.57,.087,.77,.087,iron)
      b(u,17.41,7.1,.079,.073,8.12,iron)
    }else{
      for(const s of [-1,1]){
        b(s*4.32,13.94,8.81,11.04,.242,.28,frame,0,-s*.617)
        panel(s*1.15,12.93,v+.1,1.52,2.58,ivory)
      }
    }
    for(const j of [-1,0,1]){
      const q=u+j*(end?4.04:2.72)
      if(end&&side===1&&j>0||end&&side===3&&j<0)continue
      for(const y of [2.86,7.74]){
        panel(q,y,face,1.47,2.99,ivory,y<3&&!end&&!j)
        b(q,y+1.37,face+.229,1.63,.16,.22,frame)
      }
    }
    if(!end){
      balcony(u,6.23,10.13,7.34,.64)
      for(let i=0;i<9;i++){
        const h=1.34-i*.169
        ashlar(u,(h-.51)/2,10.34+i*.33,3.43,h+.51,.39)
      }
      for(const s of [-1,1])b(u+s*1.69,1.36,11.59,.089,.086,3.34,iron,0,0,.47)
    }
    for(const s of [-1,1])for(let j=0;j<12;j++){
      b(s*(end?7.74:8.24),.94+j*.835,v,.58+j%2*.36,.53,.139,ivory)
      if(!end)b(u+s*4.009,.94+j*.835,10.06,.69+j%2*.28,.51,.145,ivory)
    }
  }
  offset(0,0,0)
  flue(-3.2,13.36,-3.59,4.96)
  flue(5.4,13.67,-2.38,4.84)
  // The wrap-around veranda and conical corner bay.
  const bx=7.82,bz=7.32
  add(octagon,bx,7.24,bz,5.47,4.91,5.47,pearl)
  add(octagon,bx,4.78,bz,5.84,.43,5.84,teal)
  add(octagon,bx,9.88,bz,5.94,.44,5.94,pearl)
  add(needle,bx,12.48,bz,6.09,4.97,6.09,slate)
  fin(bx,14.89,bz,1.23)
  for(let i=-2;i<=3;i++){
    offset(bx,0,bz,i*PI/4)
    panel(0,7.44,2.56,1.39,3.29,teal)
    cylinder(-1.04,2.35,2.53,.19,4.71,teal)
    for(const s of [-1,1])b(-1.04+s*.32,4.1,2.53,1.06,.118,.118,teal,0,s*.75)
  }
  // Octagonal tower-faro, with a bracketed outer gallery and a lantern
  // room. The glazing reflects the sky but has no navigation light.
  const ux=-7.71,uz=6.84
  offset(0,0,0)
  add(octagon,ux,8.41,uz,6.37,17.22,6.37,ivory)
  for(const h of [1.06,4.77,8.82,15.89,16.28])add(octagon,ux,h,uz,6.7,.29,6.7,stone)
  add(octagon,ux,16.93,uz,8.63,.38,8.63,frame)
  add(octagon,ux,18.41,uz,5.83,2.91,5.83,teal)
  add(octagon,ux,19.96,uz,6.79,.32,6.79,frame)
  add(spire,ux,20.82,uz,6.89,1.62,6.89,slate)
  fin(ux,21.61,uz,1.18)
  for(let i=0;i<8;i++){
    offset(ux,0,uz,i*PI/4)
    for(const h of [2.74,6.69,12.39]){
      b(0,h,2.946,1.92,h>9?5.79:3.4,.108,brick)
      if(h>9)for(let k=-3;k<=3;k++)b(0,h+k*.793,3.02,1.96,.217,.079,pearl)
      if(i%2===0)panel(0,h,3.086,1.11,h>9?3.4:1.82,ivory)
      else if(h<9)add(octagon,0,h,3.041,.82,.12,.82,glass,0,0,PI/2)
    }
    for(const s of [-1,1]){
      b(s*.82,16.37,3.39,.165,.171,1.34,wood,0,0,-.72)
      b(s*1.047,18.48,2.737,.135,2.57,.14,ivory)
    }
    railing(0,17.09,3.92,3.22)
    inlay(0,18.53,2.711,1.93,2.11,glass)
    b(0,18.55,2.78,.093,2.24,.14,pearl)
  }
  house.block(0,0,17.6,16.58,11.23)
  house.block(0,0,13,10,16.88)
  house.block(ux,uz,7.31,7.31,17.89)
  house.block(ux,uz,5.91,5.91,21.69)
  house.block(bx,bz,4.99,4.99,12.27)
  house.block(1.94,9.37,9.1,3.42,14.64)
  house.block(-1.6,-9.37,9.1,3.42,14.64)
  house.perch(0,0,17.24)
  house.perch(ux,uz,22.97)
  house.perch(bx,bz,16.23)
  house.perch(1.94,8,17.47)

  // Bellamar, across the tram road. The narrow projecting wooden
  // gallery wraps around the corner above the ground floor.
  const villa=building(bellamar)
  add(wall,0,6.16,0,20,12.36,15,0xe2c295)
  for(const h of [.83,4.29,8.33,12.12])b(0,h,0,20.38,.23,15.4,pale)
  b(0,12.41,0,21.09,.23,16.23,wood)
  add(H,0,12.52,0,16.41,3.08,21.5,red,PI/2)
  for(const s of [-1,1])flue(7.1*s,12.74,-1.72,3.51)
  for(let f=0;f<4;f++){
    offset(0,0,0,f*PI/2)
    const v=f%2?10:7.5,w=f%2?7.5:10,n=f%2?1:2
    for(const s of [-1,1])b(s*(w-.24),6.2,v,.52,12.33,.24,cornice)
    for(let j=-n;j<=n;j++){
      const u=j*(n===1?4.31:3.81),entry=!j&&!f
      panel(u,entry?1.77:2.56,v,entry?2.04:1.45,entry?3.36:2.51,ivory,entry)
      if(f===0&&j===-2||f===3&&j===1)continue
      for(const h of [6.37,10.42]){
        panel(u,h,v,1.39,2.72,ivory)
        if(f===0||j===0&&f!==2)balcony(u,h-1.48,v,2.44,.61)
      }
    }
  }
  offset(0,0,0)
  const oak=0x5b392e
  for(const h of [4.41,8.41,12.14])b(-8.62,h,5.34,6.19,.27,7.39,oak)
  for(const [x,z,w,a] of [[-8.6,8.89,5.96,0],[-11.43,5.32,7.04,-PI/2],[-5.74,8.22,1.43,PI/2],[-10.72,1.83,1.46,PI]]){
    offset(x,0,z,a)
    const n=Math.ceil(w/1.34)
    for(const y of [6.42,10.33]){
      b(0,y,0,w,3.8,.21,oak)
      for(let i=0;i<n;i++){
        const u=w*((i+.5)/n-.5)
        inlay(u,y+.27,.128,w/n-.149,2.66,glass)
        b(u,y-1.39,.111,w/n-.21,.52,.184,wood)
        b(u,y+.77,.159,w/n-.061,.096,.1,oak)
      }
    }
  }
  villa.block(0,0,20.86,15.75,12.69)
  villa.block(0,0,13.49,10,15.57)
  villa.block(-8.6,5.35,6.24,7.39,12.41)
  villa.perch(0,0,15.61)
  // The carriage entrances face the road and the smaller gates lead
  // to the cliff walk. Keep both clear of the rail and the public paths.
  for(const [site,left,right,rear,front] of [
    [arana,-22,32,-22.6,20.65],[sangines,-33,19,-17.71,20.1],[bellamar,-22,25,-23,19.3]
  ]){
    const at=(u,v)=>villaPoint(site,u,v)
    const width=site===bellamar?2.38:1.92
    fence([at(left,front),at(-width,front)],.77)
    fence([at(width,front),at(right,front)],.77)
    for(const u of [left,right])fence([at(u,front),at(u,rear)],1.53,false)
    for(const side of [-1,1]){
      const gate=side*2.51
      fence([at(gate,rear),at(side<0?left:right,rear)],site===bellamar?1.27:.71,site!==bellamar)
      pier(...at(gate,rear))
      pier(...at(side*width,front))
      for(const u of [4.7,13.02])plant(...at(side*u,front-3.24),5.44+u*.18,true)
      plant(...at(side*13.61,rear+3.6),6.5)
    }
    for(const u of [left+3.82,right-3.32]){
      for(let j=0;j<4;j++)plant(...at(u,-10.93+j*6.16),6.84+cos(u+j)*1.8,j===2)
    }
    if(site!==sangines)for(const u of [-7.8,7.8])
      bed(...at(u,13.74),6.6,4.36,site.a)
  }
  // Outside the gardens the land was mainly fields with walled orchards.
  // The narrow trunks stay clear of a gull following the carriageway.
  for(const p of [[-386,-829,6],[-372,-814,7],[-361,-766,6],[-428,-784,9,true],[-439,-800,8],
    [-414,-772,7],[-495,-749,7],[-515,-761,8],[-468,-811,8],[-464,-817,7],
    [-517,-917,7],[-530,-938,8],[-534,-919,8,true],[-497,-891,7],
    [-526,-1018,6],[-532,-1035,5],[-507,-1022,7,true],[-615,-1043,7],
    [-509,-1005,5],[-554,-1029,7],[-553,-1046,8,true],[-565,-1057,7],[-539,-1053,5],
    [-563,-1114,6],[-524,-1076,5],[-359,-790,7]])plant(...p)
  for(const p of [[-467,-768,2,3,5],[-522,-769,2,4,5.3],
    [-611,-979,5,4,6],[-663,-1024,4,3,6.21],[-584,-871,3,4,6.9],
    [-701,-1007,5,6,7.67],[-542,-759,2,3,6.9],[-469,-911,2,3,5]])grove(...p)
  // Hedgerows and the closely spaced vines on the landward side.
  for(const [x,z,rows,count] of [[-461,-808,5,8],[-689,-1056,6,9],[-576,-908,4,12],
    [-495,-756,4,9],[-580,-948,9,14],[-782,-1018,5,15]]){
    for(let i=0;i<rows;i++)for(let j=0;j<count;j++){
      const u=x+i*3.11+j*.44,v=z-j*1.8+i*.57
      place(u,ground(u,v),v,-.23)
      if(j%3===0)b(0,.56,0,.122,1.62,.121,wood)
      add(S,0,.82,0,1.29,1.06,2.73,(i+j)%4?0x627543:0x7f8547)
      add(S,0,.31,0,.94,.67,1.92,0x515d32)
    }
  }
  finish('Santurce • Las villas de Campo Grande')
}
