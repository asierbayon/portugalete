// On the climb from San Jorge, Casa Torre faces the sea. In Mamariga
// the 1899 Mac Lennan house looks across the square at the old chapel.
import * as T from './three.js'
import {gardens,iron,pale,stone,wood} from './santurce-gardens.js'
const {PI,sin}=Math
const ochre=0xe0c18c,carved=0xc8a56f,red=0x9c523d,white=0xfff2dc
export const torre={x:-740,z:-1384,w:22,d:16,a:1.8}
export const marqueses={x:-690,z:-1465,w:25,d:17,a:-1.6}
export const mac={x:-827.5,z:-1729,w:14.6,d:14.6,a:PI-.05}
export const ermita={x:-820,z:-1776,w:13,d:22,a:-.05}

export function mamariga(kit){
  const {ground,place,offset,add,b,wall,H,G,S,cylinder,opening,inlay,glass,finish}=kit
  const {ashlar,building,panel,railing,balcony,pier,fence,plant,grove,bed}=gardens(kit)
  const ball=new T.SphereGeometry(.5,8,6)
  const {block,perch}=building(torre)
  // Three different storeys, a worked sandstone front and a glazed
  // lantern. Ground-floor coach doors flank the central entrance.
  ashlar(0,6.19,0,22,12.31,16,ochre)
  for(const [h,s,t,c] of [[.62,.17,.24,carved],[4.54,.17,.29,carved],
    [8.72,.1,.23,stone],[9.01,.12,.16,carved],[12.18,.43,.26,wood],[12.36,.8,.18,0x503a30]])
    b(0,h,0,22+2*s,t,16+2*s,c)
  add(H,0,12.43,0,17.7,3.29,23.7,red,PI/2)
  for(let face=0;face<4;face++){
    offset(0,0,0,face*PI/2)
    const count=face%2?4:5,v=face%2?11:8
    for(let i=0;i<count;i++){
      const u=(i-(count-1)/2)*(face%2?3.63:4.16)
      const entry=!face&&Math.abs(u)<5
      panel(u,entry?2.02:2.36,v,entry?2.52:1.29,entry?3.78:1.85,carved,entry)
      panel(u,6.46,v,1.49,2.93,carved)
      if(face===0||face===2)balcony(u,4.93,v,2.44,!u?1.09:.59)
      panel(u,!u?10.52:10.68,v,1.18,!u?2.16:1.39,carved)
    }
    for(let j=-7;j<=7;j++)b(j*(face%2?1.11:1.55),12.12,v+.43,.144,.246,.72,wood)
    const edge=face%2?2.46:2.21
    b(0,15.42,edge,face%2?4.5:5,2.48,.22,wood)
    for(let n=-2;n<=2;n++)inlay(n*(face%2?.82:.936),15.75,edge+.128,face%2?.73:.844,1.33,glass)
    b(0,16.27,edge+.16,face%2?4.52:5.02,.1,.11,wood)
  }
  // The coats of arms are low relief. The carving is suggested by the
  // shield, chevron and scrolls, not a transcription of the heraldry.
  function shield(u,h,v){
    b(u,h,v,1.17,1.39,.33,stone)
    add(ball,u,h-.48,v,1.1,1.01,.42,carved)
    for(const s of [-1,1]){
      b(u+.233*s,h+.09,v+.19,.136,.81,.12,pale,0,-s*.72)
      for(let j=0;j<3;j++)add(S,u+s*(.73-.082*j),h+.44-.45*j,v,.51,.63,.4,ochre)
    }
    b(u,h+.81,v,1.53,.19,.49,pale)
    for(let j=-2;j<=2;j++)add(ball,u+.26*j,h+.986,v,.22,.39,.29,carved)
  }
  offset(0,0,0)
  shield(10.52,7.07,8.11)
  shield(0,8.68,8.16)
  b(0,16.75,0,5.9,.27,5.38,wood)
  add(H,0,16.86,0,5.95,1.15,5.41,red)
  block(0,0,22.7,16.9,12.55)
  block(0,0,15,10.4,15.1)
  block(0,0,5.72,5.3,17.92)
  perch(0,0,18)
  for(const s of [-1,1])perch(s*9.4,8.42,12.62)
  fence([[-717,-1386],[-711,-1364],[-750,-1356],[-771,-1363]],.69)
  fence([[-718,-1392],[-723,-1410],[-764,-1405]],.69)
  fence([[-764,-1405],[-777,-1390],[-771,-1363]],1.18,false)
  for(const [x,z] of [[-717,-1386],[-718,-1392]])pier(x,z)
  for(const s of [-1,1]){
    bed(-740+14.5*sin(torre.a)-s*2,-1384-3.29-s*8.67,4.3,6.6,torre.a)
    // Clipped beds and a marble garden figure either side of the drive.
    place(-740,ground(-740,-1384),-1384,torre.a)
    for(let j=0;j<6;j++)add(S,s*5.9,.49,11+j*1.89,1.65,1.12,2.7,0x527043)
    for(let i=0;i<5;i++)add(S,s*(6.4+i*1.25),.4,20.38,1.86,.91,1.34,0x6f8642)
    if(s===1){
      cylinder(8.3,.51,15.19,1.18,1.04,pale)
      cylinder(8.3,1.06,15.19,1.45,.17,white)
      add(S,8.3,1.92,15.19,.88,1.73,.64,white)
      add(ball,8.3,2.84,15.19,.44,.5,.45,pale)
      b(7.92,2.16,15.19,.22,.83,.21,white,0,.5)
    }
  }
  grove(-768,-1373,2,4)
  for(const p of [[-735,-1365,9],[-751,-1369,8],[-728,-1401,7,true],[-746,-1400,10,true]])plant(...p)

  // Palace of the marquises of Santurce and its wood above the rocks.
  const palace=building(marqueses)
  add(wall,0,6.45,0,25,13.04,17,0xf8e7c6)
  for(const h of [.55,4.91,9.12,12.81,13.49])b(0,h,0,25.54,.32,17.52,0xdac8af)
  add(H,0,13.05,0,17,2.36,25,red,PI/2)
  for(let k=0;k<4;k++){
    offset(0,0,0,k*PI/2)
    const v=k%2?12.5:8.5,n=k%2?2:3
    b(0,13.24,v,n===3?25:17,.65,.45,white)
    for(const s of [-1,1]){
      const x=(n===3?12.18:8.18)*s
      b(x,6.92,v,.81,13.59,.47,stone)
      b(x,13.74,v,1.08,.29,.71,pale)
      add(ball,x,14.18,v,.51,.69,.51,pale)
    }
    for(let i=-n;i<=n;i++){
      const u=i*(n===3?3.39:3.3)
      if(!i&&!k)opening(0,0,v+.07,2.44,4.42,wood)
      else panel(u,2.74,v,1.46,2.55,stone)
      panel(u,7.06,v,1.54,3.14,stone)
      panel(u,11.07,v,1.43,2.37,stone)
      if(!k&&Math.abs(i)>1)balcony(u,5.41,v,2.03,.52)
    }
  }
  offset(0,0,0)
  balcony(0,5.41,8.5,9.86,1.36)
  for(const s of [-1,1]){
    for(const i of [1.65,5.14])cylinder(i*s,2.65,9.57,.38,5.36,pale)
    b(s*5.73,8.91,8.81,.52,9.27,.44,stone)
    b(s*3.04,14.23,8.88,6.32,.32,.52,pale,0,-s*.28)
  }
  add(G,0,13.44,8.72,12.3,1.78,.65,pale)
  palace.block(0,0,25.4,17.4,13.59)
  palace.block(0,0,17,9,15.4)
  palace.perch(0,0,15.42)
  fence([[-723,-1459],[-717,-1432],[-657,-1427]],.71)
  fence([[-724,-1466],[-732,-1490],[-660,-1493]],.71)
  for(const [x,z] of [[-723,-1459],[-724,-1466]])pier(x,z)
  grove(-669,-1435,7,8,7.15)
  for(const x of [-706,-717])for(const z of [-1455,-1474])bed(x,z,8.5,6.5,.08)
  for(const p of [[-726,-1478,6.1,true],[-703,-1449,7.4],[-712,-1479,5.9,true]])plant(...p)
  for(const z of [-1445,-1481])for(const x of [-713,-705,-688,-677])plant(x,z,8.6,true)
  finish('Santurce • Casa Torre y los jardines de la calle Mayor')

  const chalet=building(mac)
  const ash=0xcac5b7,mahogany=0x80432c
  add(wall,0,6.48,0,14.6,13.05,14.6,white)
  // The low attic and tiled roof sit behind an open stone balustrade.
  for(const y of [.84,3.48,7.45,11.42,12.98])
    b(0,y,0,y===12.98?15.41:15.07,.232,y===12.98?15.41:15.07,ash)
  add(H,0,13,0,13.57,1.73,13.57,red)
  for(let j=0;j<4;j++){
    offset(0,0,0,j*PI/2)
    for(let i=0;i<19;i++)for(const s of [-1,1])
      b(s*7.036,.96+i*.649,7.32,.67+i%2*.23,.568,.21,ash)
    for(let k=-1;k<=1;k++){
      if(!k&&(j===0||j===3))continue
      const u=k*4.71
      opening(u,.71,7.34,.99,2.22,glass)
      for(const y of [5.47,9.47]){
        panel(u,y,7.33,1.45,2.98,ash)
        if(!j||j===3)balcony(u,y-1.55,7.36,1.74,.32)
      }
      inlay(u,12.18,7.32,1.02,.79,glass)
      b(u,11.77,7.38,1.27,.11,.2,ash)
    }
    b(0,13.84,7.24,14.76,.19,.39,pale)
    for(let n=-23;n<=23;n++)
      b(n*.312,13.44,7.24,n%8?.106:.27,.72,.17,ash)
    b(7.24,13.62,7.24,.45,1.18,.45,ash)
    add(ball,7.24,14.37,7.24,.414,.495,.414,white)
  }
  offset(0,0,0)
  opening(0,.18,7.4,2.16,2.98,wood)
  b(0,1.37,7.51,.085,2.39,.14,iron)
  // Join the facets of both bay windows at their actual end posts.
  // One rises two storeys. On the garden side a terrace and steps
  // wrap around the shallower bay.
  for(const side of [false,true]){
    const start=side?-PI/2:0
    const points=side?[[-3.6,7.24],[-3.6,9.4],[-2.24,10.86],[2.24,10.86],[3.6,9.4],[3.6,7.24]]
      :[[-2.4,7.22],[-1.37,8.68],[1.37,8.68],[2.4,7.22]]
    offset(0,0,0,start)
    if(side){
      add(wall,0,1.69,8.28,7.1,3.47,2.32,pale)
      panel(0,9.47,7.35,1.49,3.22,ash)
      panel(0,12.15,7.35,1,.76,ash)
      for(let k=0;k<19;k++){
        const v=10.85+(k+.5)*.263,h=(19-k)*.183
        ashlar(0,h/2-.11,v,2.57,h+.22,.284)
      }
      for(const s of [-1,1]){
        b(1.3*s,2.69,13.34,.079,.094,6.15,iron,0,0,.61)
        for(let k=0;k<=9;k++)b(1.3*s,3.99-.38*k,10.86+.546*k,.074,.971,.074,iron)
      }
    }else{
      b(0,3.56,7.94,3.32,.25,1.54,mahogany)
      b(0,11.4,7.98,3.35,.31,1.63,mahogany)
      add(H,0,11.49,7.77,4.93,1.09,2.14,red)
    }
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[X,Z]=points[i],u=(x+X)/2,v=(z+Z)/2
      const a=start+Math.atan2(z-Z,X-x),w=Math.hypot(X-x,Z-z)
      offset(side?-v:u,0,side?u:v,a)
      if(side){
        ashlar(0,1.63,0,w+.05,3.56,.25,ash)
        b(0,3.45,0,w+.22,.16,.48,pale)
        railing(0,7.43,0,w)
      }
      for(const h of side?[5.47]:[5.47,9.43]){
        const n=Math.ceil(w/1.18)
        b(0,h,0,w+.08,4,.18,mahogany)
        for(let k=0;k<n;k++){
          const x=w*((k+.5)/n-.5)
          inlay(x,h+.2,.107,w/n-.116,2.68,glass)
          b(x,h-1.52,.096,w/n-.17,.43,.05,wood)
          b(x,h+1.68,.091,w/n-.14,.22,.05,wood)
        }
        for(const l of [-1.91,-1.18,1.56,1.96])b(0,h+l,.135,w+.13,.114,.173,mahogany)
      }
    }
  }
  chalet.block(0,0,14.93,14.93,13.97)
  chalet.block(0,0,8.1,9.4,14.78)
  chalet.block(0,7.89,4.52,1.38,12.39)
  chalet.block(-9,0,3.48,6.72,8.35)
  for(let j=0;j<4;j++)chalet.block(-11.51-j*1.25,0,1.25,2.71,4.39-j*.83)
  chalet.perch(0,0,14.76)
  for(const s of [-1,1])chalet.perch(7.24*s,7.24,14.63)
  fence([[-830,-1739],[-846,-1739],[-851,-1714],[-836,-1708],[-830,-1717]],1.46,false)
  fence([[-825,-1739],[-811,-1739],[-811,-1732]],1.46,false)
  fence([[-811,-1727],[-811,-1719],[-817,-1719]],1.46,false)
  for(const x of [-830,-825])pier(x,-1739)
  plant(-839,-1729,8.9,true)
  plant(-840,-1721,7)
  // The pre-1902 hermitage, with a single open bell arch, a small
  // sacristy and the low wall facing the lookout over the Abra.
  const chapel=building(ermita)
  add(wall,0,3.26,0,13,6.61,22,white)
  add(G.clone(),0,6.42,0,13.07,3.09,22.04,white)
  add(G,0,6.53,0,14.22,3.38,23.47,red)
  b(0,9.92,0,.28,.24,23.58,red)
  for(const side of [-1,1]){
    offset(0,0,0,side>0?0:PI)
    for(const s of [-1,1]){
      ashlar(6.28*s,3.19,10.87,.58,6.62,.52)
      b(3.51*s,8.19,11.61,7.94,.235,.28,wood,0,-s*.449)
    }
    offset(0,0,0,side*PI/2)
    for(const u of [-6.8,-2.31,2.31,6.8]){
      if(side>0&&u>0)continue
      opening(u,3.38,6.52,.93,1.69,glass,true)
    }
    b(0,6.42,6.8,23.49,.22,.28,wood)
    for(let i=-12;i<=12;i++)b(i*.91,6.36,6.71,.136,.176,.79,wood)
  }
  offset(0,0,0)
  opening(0,0,11.14,2.47,3.84,wood)
  for(const s of [-1,1]){
    b(s*.64,1.51,11.25,.13,2.86,.124,0x875435)
    b(0,1.57+s*.96,11.32,2.4,.09,.043,iron)
    panel(s*3.61,2.89,11.13,.81,1.33,stone)
    ashlar(s*.947,10.92,10.99,.54,2.97,.75)
  }
  b(0,1.51,11.24,.09,3.04,.16,iron)
  opening(0,5.16,11.13,1.28,2.08,glass,true)
  ashlar(0,9.62,11,2.74,.78,.84,stone)
  ashlar(0,12.43,11,2.62,.55,.84,stone)
  add(G,0,12.71,11,3.06,.84,1.34,red)
  b(0,13.91,11,.104,1.74,.103,iron)
  b(0,14.16,11,1.2,.11,.12,iron)
  b(0,11.96,11,1.54,.22,.35,wood)
  add(new T.CylinderGeometry(.25,.59,1,14),0,11.18,11,1,1.03,1,0x856737)
  cylinder(0,10.67,11,1.28,.15,0x9a7847)
  add(ball,0,10.44,11,.26,.31,.26,iron)
  add(wall,7.65,1.94,-6.58,4.38,4.04,8.86,pale)
  add(H,7.65,3.92,-6.58,5.26,1.84,9.87,red)
  panel(8.12,1.53,-2.12,1.29,2.72,stone,true)
  chapel.block(0,0,13.52,22.64,6.85)
  chapel.block(0,0,7.12,23.31,9.96)
  chapel.block(0,11,2.69,1.12,14.76)
  chapel.block(8.12,-6.58,4.4,8.87,5.65)
  chapel.perch(0,0,10.04)
  chapel.perch(0,11,14.8)
  fence([[-841,-1764],[-841,-1788],[-831,-1789],[-803,-1790],[-798,-1772]],.84,false)
  grove(-834,-1771,1,3,6.1)
  for(const p of [[-802,-1773,9],[-790,-1784,6],[-751,-1788,8],[-767,-1789,6],[-773,-1782,7]])plant(...p)
  grove(-860,-1658,3,5,7.2)
  grove(-809,-1348,6,5)
  grove(-728,-1612,3,4)
  // Balparda, at the fork of the two roads. A stone basin catches the
  // spring at the foot of the wall. A second spout is for the animals.
  fence([[-752,-1559],[-744,-1573],[-742,-1594],[-748,-1605],
    [-775,-1601],[-773,-1588],[-761,-1568],[-757,-1563]],2.24,false)
  for(const [x,z] of [[-752,-1559],[-757,-1563]])pier(x,z)
  plant(-767,-1580,9,true)
  plant(-770,-1595,10)
  plant(-746,-1597,7)
  place(-750,ground(-750,-1560),-1560,-.75)
  ashlar(0,1.24,0,1.44,2.92,.56)
  b(0,2.75,0,1.75,.23,.81,pale)
  add(ball,0,3.091,0,.57,.62,.57,pale)
  for(const s of [-1,1]){
    b(.39*s,1.28,.48,.093,.085,.56,iron)
    b(.39*s,.966,.75,.061,.63,.054,0xa6d1d3)
    ashlar(1.36*s,.24,.84,.21,.83,1.52)
  }
  ashlar(0,.24,1.56,2.89,.81,.2)
  ashlar(0,.24,.14,2.89,.81,.2)
  b(0,.58,.86,2.7,.11,1.29,0x64929b)
  kit.obstacle(-750,-1560,2.9,2.5,ground(-750,-1560)+3.4,-.75)
  // The orchards give way to pasture behind the scattered farmhouses.
  for(const [x,z,n,m] of [[-860,-1686,4,2],[-890,-1770,3,4],[-806,-1525,3,4],
    [-805,-1403,3,3],[-798,-1578,2,3],[-743,-1755,2,3]]){
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)plant(x+i*6.8,z-j*6.4,4.8+.89*sin(i*9+j*3))
  }
  for(const [x,z] of [[-813,-1758],[-832,-1758],[-813,-1702],[-795,-1712],[-833,-1770]]){
    place(x,ground(x,z)+.15,z)
    for(const s of [-1,1]){
      for(const u of [-1,1])b(u,.24,s*.21,.106,.51,.093,iron)
      b(0,.47,s*.13,2.41,.105,.241,wood)
      b(0,.86+s*.112,-.28,2.4,.2,.07,wood)
      b(s,.75,-.28,.099,.6,.084,iron)
    }
    kit.obstacle(x,z,2.4,.53,ground(x,z)+1.23)
  }
  finish('Mamariga • Chalet Mac Lennan y Virgen del Mar')
}
