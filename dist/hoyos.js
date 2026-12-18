import {threshold} from './threshold.js'
import {movingParts} from './motion.js'
import * as T from './three.js'

const angle=.38
export const farmPoint=(u,v)=>[-1055+u*Math.cos(angle)+v*Math.sin(angle),-561-u*Math.sin(angle)+v*Math.cos(angle)]

// Los Hoyos, by the former boundary with Santurce. Eight caseríos from the
// account of the 1897 nomenclátor and Garaizabal's photographs of the crest:
// https://mareometro.blogspot.com/2013/07/el-barrio-de-los-hoyos-hace-un-siglo.html
// Undated Gutiérrez-Barquín portrait: stone walls, hay loft, laundry, dairy herd.
// https://mareometro.blogspot.com/2013/07/la-explotacion-ganadera-en-portugalete.html
// Mendieta's later 1961 painting informs the group of three under Serantes.
// https://mareometro.blogspot.com/2012/01/el-antiguo-barrio-rural-de-los-hoyos.html
// The 1838 military map (SHM 558/2) is only a guide to the old upland routes.
// https://mareometro.blogspot.com/2018/04/portugalete-en-la-cartografia-militar.html
// The centre follows the modern place name at 43.3217, -3.03156. The
// individual parcels and route to Abaro are inferred, not surveyed plots.
export function hoyos({scene,ground,obstacle,place,offset,add,b,rock,wall,H,G,tree,cylinder,inlay,glass,finish,S,gardenPath,coat,paint}){
  const {sin,cos,atan2,hypot,PI}=Math
  const lime=0xf0e1bf, lintel=0xc3aa81,oak=0x5a3926,timber=0x815032,iron=0x383630
  const a=angle,world=farmPoint
  let seed=1897
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const stone=(x,y,z,w,h,d,c)=>add(rock(w,h,d),x,y,z,w,h,d,c)
  // Irregular fieldstone in the Gutiérrez-Barquín portrait. Paint the
  // mortar, varied stone edges and undercuts once for the whole district.
  let grain=412
  const noise=()=>((grain=Math.imul(grain,1664525)+1013904223>>>0)/4294967296)
  const rubble=paint(384,(r,g)=>{
    r(0,0,384,384,g(215))
    for(let j=0;j<18;j++){
      const row=384/18
      let x=-noise()*39
      while(x<384){
        const w=15+noise()*32,dy=noise()*3,v=120+noise()*96
        for(let i=0;i<20;i++){
          const a=Math.abs(i-9.5)*.1
          const left=1+w*.18*a*a+.84*noise()
          r(x+left,j*row+dy+i,w-left*1.81,1.29,g(v+(i<3?26:i>16?-29:noise()*17)))
        }
        x+=w
      }
    }
  },31)
  const farmhouseStone=coat(new T.BoxGeometry(),rubble,3.25,2.12)
  const drystone=coat(new T.BoxGeometry(),rubble,.57,.49)
  // End panels beneath the roof tiles. A single triangle at either end
  // avoids upper wall boxes leaking through the sloping tiles.
  const gable=new T.BufferGeometry()
  gable.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,0,1,0],3))
  gable.computeVertexNormals()
  function farm(u,v,angle,w,d,h,tint,roof,kind){
    const [x,z]=world(u,v),r=a+angle
    // The plank ends sit 11 cm below the frame origin.
    const y=Math.max(ground(x,z)+.25,threshold(ground,x,z,r,0,d/2+.18,1.3)+.11)
    place(x,y,z,r)
    const white=kind==='white',loft=kind==='loft',badge=kind==='arms'
    const f=d/2
    if(loft){
      add(farmhouseStone,0,(h-2.5)/2,0,w,h+2.5,d,0xc7b69d)
    }else{
      stone(0,-.36,0,w+.08,3.9,d+.08,0xa38c73)
      add(wall,0,(h+1.52)/2,0,w,h-1.52,d,tint)
    }
    if(loft){
      // Shallow wooden cladding, with a loading hatch below the ridge.
      for(let j=-9;j<=9;j++){
        const ht=2.58-.268*Math.abs(j)
        b(j*.65,h+ht*.5,f+.81,.63,ht,.12,j%2?oak:timber)
      }
    }
    const rise=w*(white?.125:badge?.174:loft?.228:.215)
    if(!white){
      for(const s of [-1,1]){
        add(gable,0,h-.05,s*(f+.778),w+1.17,rise-.04,1,loft?0x675243:tint,s===1?0:PI)
        for(const t of [-1,1])b(t*(w+1.36)/4,h+rise*.5,s*(f+.84),hypot((w+1.34)/2,rise),.18,.14,oak,0,-t*atan2(2*rise,w+1.34))
      }
      if(!loft&&!badge)for(const i of [-1,1])b(i*w*.19,h+.44,f+.87,.69,.71,.09,oak)
    }
    add(white?H:G,0,h,0,w+1.34,rise,d+1.51,roof)
    b(0,h+rise,0,.22,.24,(white?.42:1)*(d+1.6),roof)
    for(const s of [-1,1]){
      for(let k=0;k<15;k++)b(s*(w/2+.35),h-.16,(k-7)*d/14,1.04,.2,.16,oak,0,-s*.19)
    }
    if(!badge&&!white){
      stone(-w*.22,h+rise*.62,-d*.19,.84,rise*.99,.92,lintel)
      b(-w*.22,h+rise*1.11,-d*.19,1.11,.18,1.2,roof)
    }
    for(const s of [-1,1]){
      b(s*w/2,h-.22,0,.54,.32,d+1.33,oak)
      for(const k of [-1,1])stone(s*(w/2-.28),h*.49,k*(d/2-.27),.63,h,.67,lintel)
    }
    function pane(x,y,z,w,h){
      b(x,y,z,w+.32,h+.28,.12,loft?lime:lintel)
      inlay(x,y,z+.07,w,h,glass)
      b(x,y,z+.11,.056,h,.068,oak)
      b(x,y-.52*h,z+.12,w+.4,.15,.29,lintel)
    }
    for(let j=0;j<4;j++){
      offset(0,0,0,j*PI/2)
      const depth=(j%2?w:d)*.5+.068
      const space=(j%2?d:w)*.29
      for(const i of [-1,0,1]){
        if(!i&&!j)continue
        if(white&&!j){
          pane(i*1.72,h-1.61,depth,.67,1.06)
        }else if(loft&&!j){
          pane(space*i+.42,h-1.51,depth,.97,i===1?2.38:1.68)
        }else pane(space*i,h-1.73,depth,1.03,1.52)
        if(j%2||i) pane(space*i,1.68,depth,.84,.96)
      }
    }
    offset(0,0,0)
    for(let j=0;j<4;j++){
      const v=f+.41+j*.32,level=-.11-j*.17
      if(j&&ground(x+v*sin(r),z+v*cos(r))>=y+level)break
      b(0,level-.36,v,2.63,.72,.32,lintel)
    }
    b(0,1.29,f+.06,2.48,2.84,.24,lintel)
    for(let i=0;i<8;i++)b((i-3.5)*.253,1.18,f+.22,.25,2.58,.12,i%2?oak:timber)
    for(let s of [-1,1])for(let k of [.42,1.91])b(s*.72,k,f+.29,.55,.115,.055,iron)
    if(badge){
      pane(0,4.44,f+.09,1.42,2.56)
      b(0,3.09,f+.83,4.07,.2,1.75,lintel)
      b(0,4.16,f+1.64,3.99,.077,.073,iron)
      for(let j=-9;j<=9;j++)b(j*.22,3.64,f+1.64,.045,1.05,.049,iron)
      for(let s of [-1,1])b(s*1.98,4.16,f+.86,.08,.08,1.65,iron)
      // The crest photograph shows paired attic vents and faded red plaster.
      b(0,h-.44,f+.149,w-.77,.65,.144,0x944e3b)
      for(const s of [-1,1]){
        b(s*w*.31,h-.33,f+.23,.79,.87,.19,lintel)
        b(s*w*.31,h-.33,f+.35,.59,.74,.09,0x322725)
        b(s*2.51,h-.79,f+.16,.39,2.06,.15,lintel)
        b(s*2.51,h-.73,f+.27,.26,1.76,.1,0x944e3b)
        b(s*1.43,2.63,f+.71,.17,.16,1.64,iron,0,0,-.54)
      }
      b(0,2.77,f+.23,.62,.64,.11,0xe5ce9c)
      for(const s of [-1,1])b(0,2.75,f+.304,.051,.5,.067,timber,0,s*.82)
    }else if(loft){
      // Loft door and projecting timber loading gallery.
      for(let i=-1;i<=1;i++){
        b(i*1.54,4.91,f+1.39,.99,1.35,.05,[0xdbc9a9,0x9d715d,0xbfb8a3][i+1],0,.06*i)
      }
      b(0,5.57,f+1.39,4.22,.05,.06,timber)
      b(0,4.61,f+.17,3.31,2.62,.29,0x3b2c24)
      for(let i=-4;i<=4;i++)b(i*.56,3.11,f+1.28,.19,.29,2.93,oak)
      for(const s of [-1,1]){
        b(s*1.76,5.21,f+2.34,.18,3.33,.17,timber)
        b(s*1.33,6.53,f+2.34,2.13,.21,.23,oak,0,s*.53)
      }
      b(0,7.11,f+2.46,5.21,.26,.32,oak)
      b(0,4.15,f+2.48,4.69,.16,.13,oak)
      for(let j=-4;j<=4;j++)b(j*.51,3.76,f+2.48,.069,.76,.078,timber)
      b(0,3.36,f+1.3,4.91,.26,2.73,timber)
      for(let s of [-1,1])b(s*2.22,3.61,f+2.34,.29,7.62,.29,oak)
      add(G,0,7.17,f+1.24,5.62,1.22,3.2,roof)
    }else if(!white)pane(0,h-1.61,f+.084,1.23,1.66)
    if(white||kind==='lean'){
      const run=w*.98
      b(0,3.51,f+1.53,run,.25,3.96,roof,0,0,.28)
      for(let j=-2;j<=2;j++)b(j*run*.24,1.57,f+3.1,.16,3.39,.16,oak)
      if(white){
        for(let i=0;i<23;i++)b((i-11)*run/23,3.29,f+1.67,.13,.17,3.91,oak,0,0,.28)
        b(0,2.65,f+3.18,run,.041,.05,oak)
        for(let j=0;j<9;j++)b((j-4)*.96,2.12+rand()*.16,f+3.25,.51+rand()*.41,1.14,.096,[lime,0xbd9887,0xf9f1d9,0x525461][j%4],0,rand()*.21)
      }
    }
    obstacle(x,z,w+1,d+2,y+h+rise+.5,r)
  }
  // Use a combination of hipped dwellings, plain gables and stone haylofts.
  farm(-16.8,1,.23,13,17,7.84,0xbda990,0x974c31,'loft')
  farm(0,-1,-.12,12.7,13,7.35,0xb88165,0xab5332,'arms')
  farm(17.9,-2,-.22,15.75,12.7,6.78,0xf5ead5,0x8e4532,'white')
  farm(-43,52,.51,12,14,6.64,0xe9d9b8,0x934d38,'lean')
  farm(-46,-48,1.16,11,17,6.96,0xc9a88a,0xb66243,'plain')
  farm(42,-39,-.68,11,12,6.81,0xd8b18c,0x88442f,'lean')
  farm(75,23,-.99,15,17,6.26,0xbca38a,0x9c5035,'loft')
  farm(64,71,-1.94,12,11,7.03,0xeee2c5,0xb55f3f,'white')

  // Mixed enclosures follow the slope. Tracks use short pieces with the
  // local pitch instead of placing level planes through the hillside.
  function trace(points,kind='path',width=2.4){
    for(let j=1;j<points.length;j++){
      const [x,z]=points[j-1],[X,Z]=points[j],dx=X-x,dz=Z-z
      const distance=hypot(dx,dz),r=atan2(dx,dz),n=Math.ceil(distance/2.76)
      for(let i=0;i<n;i++){
        const u=x+dx*i/n,v=z+dz*i/n,h0=ground(u,v),h1=ground(u+dx/n,v+dz/n)
        const dh=h1-h0,pitch=-atan2(dh,distance/n),length=hypot(dh,distance/n)
        place(u+dx/(2*n),(h0+h1)*.5,v+dz/(2*n),r)
        if(kind==='hedge'){
          add(S,0,.53,0,2.3,1.46+rand(),length+1.12,rand()<.5?0x758143:0x516732,0,0,pitch)
        }else if(kind==='wall'){
          add(drystone,0,.68,0,.64,1.92,length+.03,0xcbbca8,0,0,pitch)
          b(0,1.64,0,.74,.16,length+.05,0xc3a88b,0,0,pitch)
        }else if(kind==='rail'){
          b(0,.56,-distance/n*.5,.15,1.45,.15,oak)
          for(const y of [.62,1.02])b(0,y,0,.13,.12,length+.05,timber,0,0,pitch)
        }else add(gardenPath,0,-.09,0,width,.42,length+.04,0xdeb98b,0,0,pitch)
      }
    }
  }
  const line=(points,...args)=>trace(points.map(p=>world(...p)),...args)
  line([[0,6.8],[1,16],[17,25],[38,41],[60,44],[87,49],[112,65]])
  line([[-44,60],[-32,49],[-22,22],[-15,16],[1,16]],'path',2.06)
  line([[38,41],[40,16],[32,-9],[33,-25],[20,-30],[-36,-42]],'path',1.94)
  line([[60,44],[63,26],[66,22]],'path',1.8)
  line([[60,44],[56,55],[58,63]],'path',2.3)
  line([[-7,15],[-7,10],[-11,10]],'wall')
  line([[5,13],[15,13],[26,14],[31,9],[29,-17]],'wall')
  line([[-27,16],[-23,13],[-19,13]],'rail')
  line([[-57,33],[-34,25],[-28,11],[-37,-14],[-19,-27],[11,-21]],'hedge')
  line([[-38,67],[-24,76],[10,71],[17,57],[35,52]],'hedge')
  line([[46,35],[53,12],[43,-15],[63,-19],[83,-5]],'rail')
  line([[86,43],[102,16],[109,-6],[80,-45],[58,-46]],'hedge')
  line([[-17,25],[-23,41],[-23,64]],'rail')
  // Low remains of the boundary shrine, whose exact ruin date is uncertain.
  // J. I. Homobono, Kobie 20, p. 33, notes 47–49.
  // https://www.bizkaia.eus/fitxategiak/04/ondarea/Kobie/PDF/5/Kobie_Antropologia_20_web.pdf#page=35
  for(let i=0;i<4;i++){
    const [x,z]=world(-45+(i%2)*3.47,-30+Math.floor(i/2)*5.15)
    place(x,ground(x,z),z,a)
    stone(0,.14,0,.63,.6+rand()*.55,5.28,0xa09178)
    if(i%2===0)b(1.74,.18,i<2?-2.47:2.47,3.5,.64,.55,0xad9472)
  }
  for(const [u,v,h] of [[-30,31,7.9],[-32,-7,5.5],[22,21,5.16],[32,35,4.24],[-20,56,7.5],[-39,-34,6.3],[52,-36,6.34],[92,18,8],[-5,-16,6.1],[7,-18,7.3]]){
    const [x,z]=world(u,v)
    place(x,ground(x,z),z);tree(0,0,0,h)
  }
  for(let i=0;i<12;i++){
    const [x,z]=world(48+Math.floor(i/4)*8+rand()*2,-4+i%4*6+rand())
    place(x,ground(x,z),z);tree(0,0,0,3.5+rand()*2)
  }
  // Isolated stone gateposts, irregular scrub and hayricks on the field edge.
  for(const [u,v] of [[-7,15],[5,13],[-23,13],[31,9]]){
    const [x,z]=world(u,v)
    place(x,ground(x,z),z,a)
    stone(0,.91,0,.78,1.94,.78,0xaa9471)
    b(0,1.89,0,.92,.16,.92,lintel)
  }
  for(const [u,v] of [[-10,12],[14,12],[-23,26],[13,56],[-17,61],[27,28],[52,37],[11,10],[22,-16],[-12,-14]]){
    for(let i=0;i<5;i++){
      const [x,z]=world(u+rand()*5-2.5,v+rand()*2-1)
      place(x,ground(x,z),z)
      add(S,0,.24,0,1.1+rand(),.66+rand(),1.3+rand(),rand()>.5?0x637a36:0x7f984b,rand()*PI)
    }
  }
  const rick=new T.ConeGeometry(.5,1,9)
  for(const [u,v] of [[-33,42],[-29,44],[51,-26],[68,9]]){
    const [x,z]=world(u,v)
    place(x,ground(x,z),z)
    cylinder(0,.56,0,3.35,1.48,0xb58b4d)
    add(rick,0,2.54,0,3.88,2.54,3.88,0xccaa60)
    cylinder(0,3.73,0,.12,.89,oak)
  }
  finish()
  const fur=new T.IcosahedronGeometry(.5,0)
  const herd=[]
  function churn(x,z,y=0,box=b,round=cylinder){
    round(x,y+.28,z,.37,.55,0xbcb9aa)
    round(x,y+.56,z,.24,.15,0xadac9f)
    round(x,y+.67,z,.31,.079,0xd6d5c0)
    for(const s of [-1,1])box(x+s*.193,y+.44,z,.083,.13,.073,iron)
  }
  function livestock(u,v,yaw,donkey=false){
    const [x,z]=world(u,v)
    const hide=donkey?0x897764:rand()<.54?0x934f35:0x6f3d29
    const phase=donkey?2:rand()*PI*2
    herd.push({x,z,yaw:yaw+a,donkey,hide,phase})
  }
  function graze({x,z,yaw,donkey,hide,phase},time,{place,b,add,disk}){
    const blob=(...args)=>add(fur,...args)
    const round=(x,y,z,w,h,c)=>add(disk,x,y,z,w,h,w,c)
    const milk=donkey?hide:0xf1e5cf
    const cycle=time*(.48+.05*phase)+phase
    const neck=(donkey?-.11:-.18)+.37*sin(cycle)+.035*sin(4*cycle)
    const swish=.47*sin(time*3.6+phase)*(.65+.35*cos(cycle))
    // A slow step between mouthfuls. Rest each hoof on the sloping pasture.
    const step=sin(cycle)*.55
    x+=step*cos(yaw);z-=step*sin(yaw)
    const y=ground(x,z)
    place(x,y,z,yaw)
    blob(0,.92,0,donkey?1.47:1.89,donkey?.71:.91,.73,milk)
    for(const s of [-1,1]){
      for(let t of [-1,1]){
        const X=s*.57+t*.062,Z=t*.21,q=cycle*6+PI*(s<0)+t*1.1
        const dx=.13*sin(q)*cos(cycle)
        const foot=ground(x+(X+dx)*cos(yaw)+Z*sin(yaw),z+Z*cos(yaw)-(X+dx)*sin(yaw))-y
          +.09*Math.max(0,cos(q))*Math.abs(cos(cycle))
        b(X+dx/2,.48+foot/2,Z,.145,.77-foot,.135,milk,0,Math.atan2(dx,.77-foot))
        b(X+dx,foot+.091,Z,.133,.18,.145,iron)
      }
      if(!donkey){
        blob(-.49,1,s*.16,.99,.81,.53,hide)
        blob(.42,1.07,s*.23,.75,.62,.37,hide)
      }
      blob(1.2,1.25+neck,s*.19,.19,donkey?.49:.13,.14,hide,0,.34,s*.21*sin(4*cycle+s))
    }
    b(-.86,1.17-.41*cos(swish),-.41*sin(swish),.059,.83,.057,hide,0,-.14,swish)
    blob(-.91,1.17-.81*cos(swish),-.81*sin(swish),.116,.28,.118,iron,0,0,swish)
    blob(.94,1+neck*.4,0,.85,.55,.51,hide,0,neck)
    blob(1.26,1+neck,0,.55,.61,.52,hide,0,-.25)
    blob(1.45,.82+neck,0,.34,.25,.4,donkey?lime:0xce9881)
    if(donkey)for(const s of [-1,1]){
      b(0,1.04,s*.41,.83,.41,.46,0xb48c55)
      for(const t of [-1,1])churn(.19*t,s*.41,.91,b,round)
    }
  }
  for(const p of [[-12,24,.67],[-8,31,2.8],[-5,39,-1.31],[3,34,-2.45],[11,39,.11],[5,24,-.6],[8,49,.3],[-13,51,-.4],[12,18,.05,true]])livestock(...p)
  movingParts(scene,'Los Hoyos • ganado',(t,parts)=>{
    for(const animal of herd)graze(animal,t,parts)
  })
  const [mx,mz]=world(4.07,12.98)
  place(mx,ground(mx,mz),mz,a)
  for(let j=0;j<3;j++)churn(j*.42,0)
  finish()
  trace([world(112,65),[-826,-521],[-783,-482],[-684,-456],[-573,-381],[-524,-359],[-468,-356],[-408,-371],[-366,-366]],'path',3.16)
  finish()
}
