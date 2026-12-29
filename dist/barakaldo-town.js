import * as T from './three.js'
import {movingParts} from './motion.js'
import {minutes} from './weather.js'
import {outfit,passenger} from './people.js'

// Register the parish (43.29572, -2.99710), Herriko Plaza (43.29722,
// -2.98624) and station (43.3000, -2.98417) in the axes in tools/relief.py.
// The historical town hall shares today's square but predates the present
// building. Facade rhythm based on B.06.04.001, Barakaldo photo archive:
// https://argazkiak.barakaldo.eus/?lang=es&p=13958
// The 1890 plan and the railway divide the town into two distinct levels.
// Street edges and individual house plots within those blocks are inferred.
const {sin,cos,hypot,atan2,PI}=Math
const halves=[-1,1],half=PI/2
const iron=0x323838,ink=0x272b2c,oak=0x71412c,stone=0xb99c75,cream=0xeeddb7,
  lime=0xe8c897,tile=0xa7573d,rust=0x964732,green=0x2d594f,slate=0x49535a

export function barakaldoTown(k){
  const {scene,pos,ground,slab,stone:masonry,b,add,offset,wall,H,G,inlay,glass,opening,
    obstacle,perch,disk,person,tree,road,finish,cylinder}=k
  function window(u,v,d,w=1.38,h=2.12){
    b(u,v,d,w+.46,h+.44,.16,cream)
    inlay(u,v,d+.096,w,h,glass)
    b(u,v,d+.15,.085,h,.084,oak)
    b(u,v-h/2-.17,d+.19,w+.53,.18,.57,stone)
  }
  function home(x,z,a,i,w=12,d=11){
    const y=ground(x,z)+.08,h=6.73+i%3*3.1
    pos(x,z,a,y)
    masonry(0,-.8,0,w+.3,3.8,d+.3)
    add(wall,0,h*.5,0,w,h,d,[0xd6ac78,0xc78560,0xe1d0ad,0x9fafac,0xe9dabc][i%5])
    b(0,h,0,w+.68,.21,d+.65,oak)
    add(H,0,h+.1,0,w+.97,2.25,d+.98,[tile,rust,0xb4674a][i%3])
    b(w*.24,h+2,-d*.23,.81,2.23,.87,stone)
    b(w*.24,h+3.17,-d*.23,.98,.17,1.04,rust)
    for(let j=0;j<4;j++){
      offset(0,0,0,j*half)
      const width=j%2?d:w,v=(j%2?w:d)/2
      for(let n=-1;n<=1;n++){
        const u=n*width*.293
        if(!n&&!j)b(u,1.45,v,1.89,2.89,.23,green)
        else inlay(u,1.81,v+.05,1.34,1.62,glass)
        for(let l=4.91;l<h-1;l+=3.1){
          inlay(u,l,v+.048,1.64,2.29,cream)
          inlay(u,l,v+.072,1.39,2.01,glass)
        }
      }
      if(j===0){
        b(0,3.73,v+.49,width-.94,.18,1.18,cream)
        for(const y of [3.91,4.76])b(0,y,v+1,width-.93,.092,.091,iron)
        for(let u=.5-width/2;u<width/2-.4;u+=.34)b(u,4.31,v+1,.065,.91,.066,iron)
      }
    }
    obstacle(x,z,w,d,y+h+2.35,a)
    perch(x,z,y+h+2.35)
  }
  function avenue(points,width){
    const line=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x,0,z)))
    const count=Math.ceil(line.getLength()/2.55)
    let prev
    for(let i=0;i<=count;i++){
      const p=line.getPointAt(i/count),v=line.getTangentAt(i/count)
      const row=[]
      for(let j=-1;j<2;j++){
        const x=p.x+v.z*j*width/2,z=p.z-v.x*j*width/2
        row.push([x,ground(x,z)+.097,z,x/22,z/22])
      }
      if(prev)for(let j=0;j<2;j++)road.quad(prev[j],row[j],row[j+1],prev[j+1])
      prev=row
    }
  }
  function civic(x,y,z,school){
    pos(x,z,0,y)
    const w=school?36:47,d=15,h=school?9.5:13.33
    add(wall,0,h*.5,0,w,h,d,school?0xdcab7e:0xe9d5a5)
    masonry(0,.61,0,w+.36,1.26,d+.25)
    add(H,0,h,0,d+1,3.17,w+1,tile,half)
    for(let j=0;j<4;j++){
      offset(0,0,0,j*half)
      const face=(j%2?w:d)/2,width=j%2?d:w,n=j%2?1:school?4:6
      for(const s of halves)b(s*(width/2-.41),h/2,face,.83,h,.33,stone)
      for(const l of [4.21,h-.24])b(0,l,face,width+.21,.42,.55,stone)
      for(let i=-n;i<=n;i++){
        const u=width*.454*i/n
        if(j===0&&Math.abs(i)<=1)opening(u,0,face+.08,2.13,3.82,oak)
        else window(u,2.27,face,1.63,2.34)
        for(let l=6.54;l<h-1;l+=4.53)window(u,l,face,1.53,2.54)
      }
    }
    offset(0,0,0)
    if(school){
      // Balustrade and window hoods after the later B.06.00.003 view.
      // Keep the lower silhouette, since Acebal's works ran into 1902.
      // https://argazkiak.barakaldo.eus/?lang=es&p=13679
      // https://ezagutubarakaldo.net/wp-content/uploads/05barakaldoenelcambiodelossiglos.pdf#page=18
      for(let i=-4;i<=4;i++){
        const u=w*.454*i/4,v=Math.abs(i)<2?8.68:8.03
        b(u,4.27,(7.5+v)/2,4.1,.22,v-7.25,cream)
        b(u,5.19,v,4.1,.15,.22,Math.abs(i)<2?iron:cream)
        for(let j=-5;j<=5;j++)b(u+j*.36,4.75,v,.093,.82,.1,Math.abs(i)<2?iron:stone)
        b(u,7.99,7.69,2.46,.17,.43,stone)
        for(const s of halves)b(u+s*.57,8.24,7.7,1.3,.15,.39,cream,0,-s*.34)
      }
      for(const s of halves)b(s*w*.454*1.5/4,4.75,8.34,.16,.92,.89,stone)
    }else{
      for(const s of halves){
        b(s*6.33,6.8,7.69,.75,13.65,.55,stone)
        b(s*6.33,14.31,7.69,1.25,1.48,1.18,cream)
        cylinder(s*6.33,15.49,7.69,.72,.88,stone)
      }
      for(const y of [4.33,8.71]){
        b(0,y,8.17,12.43,.34,1.91,stone)
        b(0,y+1.23,9.04,12.32,.1,.13,iron)
        for(let j=-22;j<=22;j++)b(j*.275,y+.67,9.04,.066,1.15,.077,iron)
      }
      masonry(0,14.62,7.51,11.31,3.1,1.23,cream)
      add(disk,0,16.33,7.58,5.63,1.14,5.63,stone,0,0,half)
      add(disk,0,16.33,8.22,3.46,.21,3.46,iron,0,0,half)
      add(disk,0,16.33,8.36,3.21,.12,3.21,cream,0,0,half)
      for(let i=0;i<12;i++){
        const t=i*PI/6
        b(1.33*sin(t),16.33+1.33*cos(t),8.44,.08,.28,.05,iron,0,-t)
      }
      movingParts(scene,'Barakaldo • Reloj de Rágeta',(t,{place,b})=>{
        place(x,y+16.33,z+8.54)
        for(const [period,length] of [[60,1.24],[720,.9]]){
          const a=minutes(t)*2*PI/period
          b(length*.5*sin(a),length*.5*cos(a),period===60?.06:0,.12,length,.065,ink,0,-a)
        }
      })
      obstacle(x,z+7.61,5.68,1.57,y+19.15)
      perch(x,z+7.6,y+19.15)
    }
    obstacle(x,z,w,d,y+h+3.17)
    perch(x,z,y+h+3.17)
  }
  slab(430,3770,97,77,34.55)
  civic(445,34.54,3738,false)
  for(const s of halves){
    for(let i=0;i<6;i++)home(430+s*59,3731+i*16,-s*half,2+i)
    for(let i=0;i<8;i++){
      pos(430+s*43,3739+i*9,0,34.55)
      tree(0,0,0,6.5+i%3)
      b(-s*2,.52,0,.68,.17,2.97,oak)
      for(const a of halves)b(-s*2,.25,1.03*a,.56,.52,.24,iron)
    }
  }
  for(let i=0;i<7;i++)home(383+i*16,3818,PI,5+i)
  slab(832,3620,74,96,5.165)
  civic(830,5.165,3581,true)
  for(let i=0;i<6;i++)home(880,3576+16*i,-half,i+1)
  for(let i=0;i<4;i++)home(806+i*17,3676,PI,3+i)
  for(let j=0;j<6;j++){
    const x=820+j%3*12,z=3624+Math.floor(j/3)*14
    pos(x,z,0,5.169)
    b(0,.98,0,3.87,.21,1.37,oak)
    for(const d of halves){
      const top=2.64-d*.58*Math.tan(.18)
      b(0,top-.084,d*.58,4.27,.1,.1,oak)
      for(const s of halves)b(s*1.72,top/2,d*.58,.114,top,.12,oak)
    }
    for(let i=0;i<11;i++)b(.4*i-2,2.64,0,.403,.088,2.11,i%2?cream:j%2?green:rust,0,0,.18)
    // Imagined summer produce. Keep each display inside its original stall.
    for(let i=0;i<7;i++){
      const u=.49*i-1.47,c=[0x8caa53,0xb05538,0xe3b64c,0x697b36][(j+(i>>1))%4]
      cylinder(u,1.19,0,.42,.22,0xa57441)
      cylinder(u,1.29,0,.46,.05,0xd4ac70)
      for(const s of halves)for(const d of halves)
        add(k.S,u+.086*s,1.335,.084*d,.19,.17,.19,c,i+d)
      add(k.S,u,1.43,0,.18,.17,.18,c,j)
    }
    person(x+.55,z-1.18,.19,j+1,5.167,true)
    person(x-.28,z+1.58,3,j+7,5.167,j%2===0)
    obstacle(x,z,4.4,2.13,7.98)
  }
  for(let i=0;i<12;i++)person(415+19*sin(i*8.34),3776+17*cos(i*1.35),i,i+7,34.55,i%3===0)
  avenue([[431,3770],[397,3711],[464,3649],[578,3622],[706,3594],[777,3580],[829,3618]],7)
  avenue([[430,3770],[347,3718],[176,3636],[-65,3539],[-201,3440],[-374,3431]],5.34)
  for(let i=0;i<14;i++){
    const x=492+i*15
    for(const s of halves)home(x,3642-(x-492)*.226+s*16,(s>0?PI:0)+.22,i+5)
  }
  promenade(k)
  finish('Barakaldo • Desierto, Rágeta y los Fueros')

  // Parish of San Vicente, before the twentieth-century tower works.
  const X=-390,Y=36.86,Z=3409
  slab(X,Z,57,65,Y)
  pos(X,Z,0,Y)
  masonry(0,7,-4,17.74,14.13,35,0xc8b591)
  add(H,0,14,-4,18.9,4.71,36.1,tile)
  obstacle(X,Z-4,17.74,35,Y+18.71)
  perch(X,Z-4,Y+18.71)
  for(const s of halves){
    for(let j=0;j<5;j++){
      offset(s*8.89,0,-17+j*6.7,s*half)
      opening(0,7.29,0,1.65,4.71,0x36505b,true)
      masonry(-3.11,5.43,0,1.23,10.89,2.14)
    }
    offset(0,0,0)
    b(10.47*s,4.51,-4,4.76,.25,35.8,tile,0,-s*.32)
    b(12.12*s,3.82,-4,.32,.38,35.71,oak)
    for(let j=0;j<9;j++)b(s*12.12,1.89,-21.32+4.31*j,.33,3.77,.33,oak)
    obstacle(X+s*10.47,Z-4,4.76,35.8,Y+5.33,0,Y+3.58)
  }
  masonry(0,12.01,14,7.78,24.07,8.13,0xc6ad8c)
  for(const h of [1.12,8.66,16.75,23.98])masonry(0,h,14,8.57,.51,8.85,cream)
  opening(0,.01,18.11,3.89,5.93,oak)
  const bell=new T.CylinderGeometry(.29,.74,1,14)
  for(let j=0;j<4;j++){
    offset(0,0,14,j*half)
    const v=j%2?3.96:4.13
    opening(0,17.88,v,3.15,5.11,ink)
    b(0,21.32,v+.16,.17,1.78,.23,iron)
    add(bell,0,19.94,v+.23,1,1.45,1,0xbc8546)
  }
  offset(0,0,0)
  add(new T.SphereGeometry(.5,16,8,0,2*PI,0,half),0,24.12,14,8.41,8.76,8.41,slate)
  cylinder(0,28.91,14,1.76,1.26,stone)
  b(0,30.96,14,.18,3,.18,iron)
  b(0,31.42,14,1.72,.17,.16,iron)
  obstacle(X,Z+14,8.6,8.85,Y+28.54)
  obstacle(X,Z+14,1.84,1.84,Y+32.46)
  perch(X,Z+14,Y+32.46)
  for(let j=0;j<9;j++){
    const a=2*PI*j/9+.31
    if(j===1)continue
    home(X+sin(a)*52,Z+cos(a)*52,a+PI,3+j*3,14,13)
    for(let n=0;n<6;n++){
      const x=X+sin(a+n*.055)*71,z=Z+cos(a+n*.055)*71
      pos(x,z,0,ground(x,z))
      tree(0,0,0,5.2+n%4)
    }
  }
  finish('Barakaldo • San Vicente')
}

// Páramo, A.05.01.008 (1904): guarded saplings alternating with two-rail
// benches, including a seated pair. Spacing and planting in 1900 inferred.
// https://argazkiak.barakaldo.eus/?lang=es&p=22135
function promenade(k){
  const {pos,b,cylinder,add,S,obstacle}=k,y=5.165
  for(const s of halves)for(let i=0;i<=5;i++){
    const x=832+s*22,z=3611+i*8,a=-s*half
    pos(x,z,a,y)
    cylinder(0,.022,0,.91,.05,0x67503c)
    cylinder(0,1.56,0,.155,3.12,oak)
    for(const d of halves){
      for(const t of halves)b(d*.19,.81,t*.19,.04,1.62,.04,iron)
      for(const h of [.26,1.52]){
        b(0,h,d*.19,.43,.045,.045,iron)
        b(d*.19,h,0,.045,.045,.43,iron)
      }
      b(d*.27,2.65,0,.096,1.27,.1,oak,0,-d*.55)
      add(S,d*.62,3.43+.17*sin(i+d),0,2.34,2.22,2.71,d<0?0x546d39:0x728145,i+d)
    }
    add(S,0,4+.19*cos(i+s),.14,2.61,2.16,2.56,0x7b914a,i)
    obstacle(x,z,.51,.51,y+3.1)
    // Keep an open crossing between station and market.
    if(i===2||i===5)continue
    pos(x,z+4,a,y)
    for(const d of halves){
      b(d*.87,.46,0,.069,.081,.56,iron)
      for(const t of halves)b(d*.87,.24,t*.23,.07,.5,.067,iron,0,0,-t*.31)
      b(d*.87,.78,-.235,.06,.65,.065,iron,0,0,-.17)
      b(0,.514,d*.116,2.64,.065,.217,oak)
    }
    for(const h of [.83,1.04])b(0,h,-.188-(h-.78)*.17,2.64,.135,.054,oak,0,0,-.17)
    const occupied=s===1&&i===1||s===-1&&i===3
    obstacle(x,z+4,2.64,.65,y+(occupied?1.56:1.11),a)
    if(occupied)for(const d of halves){
      const n=6+i+d
      passenger(k,{...outfit(n),skin:0xcb946a,hat:ink,coat:d===1?slate:oak},
        x+s*.06,y+.546,z+4+s*d*.48,a,-d*1.8)
    }
  }
}
