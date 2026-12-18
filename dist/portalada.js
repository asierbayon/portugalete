import {isabelon} from './santurce-plan.js'
import {gardens,iron,wood,pale,stone} from './santurce-gardens.js'
const {PI}=Math

// Portalada de la Ribera. Use the early outline of the Quintana house,
// before the covered terrace along the north wall was added in 1906–10.
export function portalada(kit){
  const {place,offset,obstacle,ground,b,add,H,wall,glass,inlay,cylinder,finish}=kit
  const {building,ashlar,panel,balcony,plant}=gardens(kit)
  const {w,d}=isabelon
  const house=building(isabelon)
  const cream=0xeee1c3,umber=0x543c2f,tile=0x854636,trim=0xd5bd94
  add(wall,0,6.93,0,w,13.91,d,cream)
  ashlar(0,.46,0,w+.12,1.04,d+.12,stone)
  for(const h of [3.66,6.97,10.28,13.66]){
    b(0,h,0,w+.25,.145,d+.25,trim)
    b(0,h-.126,0,w+.14,.079,d+.14,pale)
  }
  // Overhanging eaves, two chimney stacks and a small square lantern.
  add(H,0,14.02,0,d+1.21,2.93,w+1.25,tile,PI/2)
  b(0,13.96,0,w+1.3,.23,d+1.24,umber)
  b(0,16.89,0,7.89,.21,.26,tile)
  for(const sign of [-1,1]){
    ashlar(sign*5.34,16.23,-1.68,.88,2.68,.74,pale)
    b(sign*5.34,17.58,-1.68,1.03,.22,.9,tile)
    b(sign*5.34,17.7,-1.68,.69,.036,.59,umber)
  }
  b(0,16.67,.15,4.27,2.15,4.27,trim)
  b(0,17.85,.15,5.17,.21,5.17,umber)
  add(H,0,17.95,.15,5.27,1.24,5.27,0x744233)
  cylinder(0,19.33,.15,.083,1,iron)
  for(let side=0;side<4;side++){
    const a=side*PI/2
    offset(0,0,.15,a)
    for(let i=-2;i<=2;i++){
      inlay(.78*i,17.25,2.151,.66,.84,glass)
      b(.78*i,16.78,2.2,.83,.099,.12,umber)
    }
    offset(0,0,0,a)
    const v=(side%2?w:d)/2,len=side%2?d:w
    for(let j=0;j<18;j++)b((j-8.5)*len/18,13.75,v+.26,.11,.23,.54,wood)
    for(const s of [-1,1])ashlar(s*(len/2-.22),7,v,.43,13.85,.23,trim)
    const n=side%2?4:5
    for(let i=0;i<n;i++){
      const u=len*((i+.5)/n-.5)
      const entry=side===3&&i===2||side===0&&i===2
      panel(u,entry?1.47:1.84,v,entry?1.87:1.34,entry?2.91:1.86,pale,entry)
      if(!entry)for(let k=-2;k<=2;k++)b(u+.221*k,1.83,v+.209,.034,1.93,.041,iron)
      if(side===0&&i===0||side===3&&i===n-1)continue
      const outside=side===0&&i===2||side===3&&i===1||side===1&&i===2
      for(const y of [3.84,7.15,10.46]){
        const h=outside?2.43:1.99
        panel(u,y+2.43-h/2,v,1.34,h,trim)
        if(outside)balcony(u,y,v,2.44,.81)
        else for(const s of [-1,1]){
          b(u+.91*s,y+1.42,v+.19,.4,2.06,.107,0x4f6757)
          for(let j=-4;j<=4;j++)b(u+.91*s,y+1.42+.201*j,v+.255,.367,.036,.054,0x5d7861)
        }
      }
    }
  }
  // Three tiers of narrow timber lights wrap the corner facing the boats.
  const u=-w/2+.45,v=d/2-.45
  offset(u,0,v,-PI/4)
  for(const s of [-1,1])b(s*1.12,3.39,.29,.24,2.11,.24,umber,0,0,-.86)
  b(0,13.96,.15,4.38,.23,4.12,umber)
  add(H,0,14.07,.15,4.46,1.24,4.16,tile)
  for(const y of [3.84,7.15,10.46]){
    b(0,y-.1,.15,4.13,.24,3.88,wood)
    b(0,y+.34,.15,3.92,.86,3.71,wood)
    for(const s of [-1,0,1]){
      offset(u,0,v,-PI/4+s*PI/2)
      const z=s?1.97:2.02
      for(let j=-2;j<=2;j++){
        const x=.74*j
        inlay(x,y+1.91,z,.702,2.44,glass)
        b(x-.37,y+1.9,z+.047,.078,2.74,.111,umber)
        b(x,y+.327,z,.6,.46,.057,trim)
        b(x,y+.327,z+.044,.502,.371,.034,wood)
      }
      b(1.85,y+1.9,z+.047,.08,2.74,.111,umber)
      for(const q of [.664,1.52,2.7,3.11])b(0,y+q,z+.069,3.94,.111,.121,umber)
    }
    offset(u,0,v,-PI/4)
  }
  house.block(0,0,w+.92,d+.93,16.98)
  house.block(0,.15,4.61,4.61,19.34)
  house.block(u,v,4.07,4.1,15.11)
  house.perch(0,.15,19.34)
  house.perch(u,v,15.11)
  for(const s of [-1,1])house.perch(s*3.55,0,16.98)
  finish('Santurce • Casa de Isabelón')

  // Back-to-back shops and public benches around the old plaza.
  for(const [x,z,a] of [[-646,-1318,2.76],[-639,-1316,2.76],[-623,-1326,.41],
    [-613,-1330,.41],[-607,-1321,-2.72],[-595,-1319,-2.76]]){
    const y=ground(x,z)+.18
    place(x,y,z,a)
    for(const s of [-1,1]){
      b(s*.78,.23,0,.096,.45,.46,iron)
      b(s*.78,.69,-.24,.086,.77,.084,iron,0,0,-.13)
      b(s*.78,.646,0,.068,.061,.54,iron)
    }
    for(let j=0;j<4;j++)b(0,.46,.13*j-.19,2.02,.071,.12,wood)
    for(const h of [.76,.965])b(0,h,-.26,2.02,.17,.064,wood,0,0,-.13)
    obstacle(x,z,2,.56,y+1.05,a)
  }
  for(const [x,z,h] of [[-601,-1320,5],[-627,-1329,5.3],[-594,-1336,4.6],
    [-613,-1361,6.4],[-603,-1362,6.9],[-592,-1364,7.32]])plant(x,z,h)
  finish('Santurce • Plaza de la Constitución')
}
