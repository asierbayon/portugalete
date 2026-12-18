import {collier} from './collier.js'
import {movingParts,movingObstacle,shuttle} from './motion.js'
import {outfit,walker} from './people.js'

const {sin,cos,PI}=Math
function worker(i){
  return {...outfit(i),workshirt:true,style:1,
    hat:[0x20252c,0x69382c,0x333235][i%3],
    coat:[0xf2dbaf,0x7299a1,0xd19751,0xe5d4ba,0x758991][i%5],
    skin:[0xcc875d,0xdfa076,0xb47750][i%3]}
}

// The pole follows the grip. Bend the cloth in short panels so its free
// edge can flutter independently of the signalman's arm.
function signal(t,lift){
  const pitch=.63-.78*lift+.1*sin(4*t)
  return {
    reach:.43+1.22*lift,bend:1.35+1.22*lift,
    hold({b},x,y,z){
      const c=cos(pitch),s=sin(pitch)
      b(x,y+.34*c,z+.34*s,.043,1.05,.043,0xb48752,0,0,pitch)
      let u=x,v=z+.65*s
      for(let i=0;i<6;i++){
        const yaw=.49*sin(6*t-i*.94)+.18*sin(t)
        const dx=.065*cos(yaw),dz=-.065*sin(yaw)
        b(u+dx,y+.65*c-.003*i*i,v+dz,.142,.42,.035,i===4?0xffe4aa:0xd43620,yaw,0,pitch)
        u+=2*dx;v+=2*dz
      }
    }
  }
}

function loadingCrew(scene,obstacle,posts,walkways){
  const patrols=walkways.map((way,i)=>({...way,p:worker(i+2),move:movingObstacle(obstacle,.8,.8)}))
  for(const {x,z,deck,a} of posts)
    obstacle(x-1.91*cos(a),z+1.91*sin(a),.85,1.1,deck+2.9,a)

  movingParts(scene,'La Benedicta • cargadores',(t,parts)=>{
    for(const {x,z,a,deck,p,phaseAt} of posts){
      const phase=phaseAt(t)
      const lift=.12+.76*opening(phase)+.11*sin(phase*3.77)
      parts.place(x-1.91*cos(a),deck,z+1.91*sin(a),a-PI/2)
      walker(parts,p,.015*lift,.08,0,.67*sin(phase*.93),.12*sin(phase),signal(t,lift))
    }
    // The inland side has an uninterrupted walkway past the chutes.
    for(const [i,{x,z,a,deck,len,p,move}] of patrols.entries()){
      const {distance,turn,pace}=shuttle(t+6+i*11,len-7,1.22+i*.08,2,.7)
      const along=3+distance,step=distance*5.3
      const X=x+along*sin(a)+1.86*cos(a),Z=z+along*cos(a)-1.86*sin(a)
      parts.place(X,deck,Z,a+turn)
      move(X,Z,deck+1.88,a+turn)
      walker(parts,p,.034*pace*cos(step)**2,.34*pace*sin(step),.11*pace*cos(step)*cos(turn),
        .49*sin(t*1.1+i),.06*cos(t+i))
    }
  })
}

// Distances run out from the track towards the river (local -X).
const angle=.37,c=cos(angle),s=sin(angle),gate=3.55
const wood=0x5f4133,iron=0x3b3733,paint=0xe6cd98
const ore=[0x8b4329,0x623024,0x994e32,0x59342b,0xb06039]
const cycle=10
// Start mid-discharge, with the other crew half a cycle behind.
const shiftTime=(t,i)=>t+3.6+i*cycle/2
function opening(t){
  const u=t%cycle
  const f=Math.max(0,Math.min(1,u/.6,(cycle/2-u)/.6))
  return f*f*(3-2*f)
}

function chute({place,b,obstacle},{x,z,a,reach,mid},active){
  place(x,0,z,a)
  b(-mid,14.44,0,reach,.48,2.63,wood,0,angle)
  // A projecting corbel seats both struts against the battered river face.
  const seat=2.83
  b(-2.66,8.47,0,.86,.54,2.88,iron)
  const rise=14.44+(mid-13.1)*s/c-.29-8.47,run=13.1-seat
  for(const side of [-1,1]){
    b(-mid,15.03,side*1.31,reach,1.11,.21,iron,0,angle)
    // Braced timber underneath the projecting trough.
    b(-seat,8.47,side*1.09,.49,.82,.47,iron)
    b(-seat-run/2,8.47+rise/2,side*1.09,Math.hypot(run,rise),.31,.28,wood,0,-Math.atan2(rise,run))
    if(active)b(-gate,17.97,side*1.19,.28,2.54,.26,iron)
  }
  obstacle(x-mid*cos(a),z+mid*sin(a),reach,3,17.6,a)
  if(active){
    obstacle(x-gate*cos(a),z+gate*sin(a),.38,2.74,19.36,a)
    b(-gate,19.22,0,.32,.25,2.74,wood)
    b(-2.87,17.86,0,.64,1.29,2.41,0x281e1a)
  }
}

// Moored lighters. The hold is open between two short planked decks.
function lighter({place,b,add,S,cylinder,obstacle},{x,z,a,lip},index){
  const center=lip+9, X=x-center*cos(a),Z=z+center*sin(a)
  place(X,0,Z,a)
  const hull=index?0x2c4541:0x273746
  b(0,.32,0,8.05,1.26,15.86,hull)
  b(0,.98,0,7.56,.16,14.43,0x422b21)
  for(const k of [-1,1]){
    b(k*3.93,1.34,0,.39,1.98,16,hull)
    b(k*4.13,1.92,0,.065,.19,16,paint)
    b(k*4.07,.28,0,.18,.62,16,0x9e4431)
    b(k*3.93,2.36,0,.52,.15,16,wood)
    for(let j=-3;j<=3;j++)b(k*3.67,1.64,j*2,.19,1.29,.22,wood)
    b(0,1.53,k*7.21,7.76,1.54,.29,hull)
    for(let j=0;j<10;j++){
      const w=7.95-.38*j
      b(0,1.04,k*(7.55+j*.38),w,2.18,.4,hull)
      b(0,2.16,k*(7.55+j*.38),w,.13,.36,j%2?0x915e3e:0x805138)
    }
    for(const side of [-1,1]){
      const yaw=-k*side*Math.atan(.5)
      b(side*3.12,1.34,k*9.74,.41,1.98,4.16,hull,yaw)
      b(side*3.33,1.92,k*9.84,.073,.19,4.22,paint,yaw)
      b(side*3.12,2.36,k*9.74,.52,.15,4.24,wood,yaw)
      cylinder(side*1.43,2.49,k*9.11,.33,.57,iron)
      cylinder(side*1.43,2.78,k*9.11,.49,.12,iron)
    }
    b(0,2.29,k*11.48,4.76,.31,.33,wood)
    b(0,1.17,k*11.47,4.78,2.05,.27,hull)
    b(0,1.92,k*11.62,4.84,.19,.075,paint)
  }
  for(let j=-2;j<=2;j++){
    add(S,0,1.07,2.62*j,7.92,j===0?3.62:2.54,5.75,ore[1],0)
    for(let k=-2;k<=2;k++){
      const h=2.5-.42*Math.abs(k)-.29*Math.abs(j)
      add(S,k*1.29,h,j*2.6+.31*sin(7*k),1.82,1.18,2.65,ore[(j+2*k+10)%5],k*.29)
    }
  }
  obstacle(X,Z,8.35,23.5,3.15,a)
  return {x:X,z:Z}
}

// Release each batch through a rising gate. Integrate downhill acceleration
// along the boards, then carry the exit velocity into the free fall.
function unload({place,add,b},stone,{x,z,a,mid,lip},t,level=2){
  place(x,0,z,a)
  const lift=opening(t)
  b(-gate,17.72+lift*.99,0,.18,1.28,2.24,0x954229)
  for(const k of [-1,1])b(-gate-.11,17.72+lift*.99,k*.77,.09,1.29,.16,iron)
  const travel=(lip-gate)/c
  for(let i=0;i<108;i++){
    const age=(t%cycle)-.4-i/27
    const lane=sin(i*17.03),size=.29+.18*cos(7*i)**2
    const speed=1.9+.48*sin(i*9),accel=2.52
    const exit=Math.sqrt(speed*speed+2*accel*travel)
    const slide=Math.min(Math.max(0,age),(exit-speed)/accel)
    const fall=Math.max(0,age-slide)
    const run=slide*(speed+.5*accel*slide)+fall*exit
    const r=gate+c*run
    const y=14.44+(mid-r)*s/c+.26+size*.42-4.905*fall*fall
    // Stow inactive instances inside the hopper to keep the batch size fixed.
    if(age<0||y<level){
      add(stone,-2.83,17.68,0,.1,.1,.1,ore[i%5])
    }else{
      add(stone,-r,y,lane*(.83+fall*.78),size,size*.86,size*1.24,ore[i%5],i+age*3,run/size)
    }
  }
}

// The first stones reach the tank top 4.3 s after the signal. The last
// ones hit the raised heap a little sooner in their flight.
const firstImpact=4.3,lastImpact=8.3
function cargoHold({place,add},stone,hold,a,fill){
  place(hold.x,0,hold.z,a)
  // Spread from the impact zone, with the centre heaped above the rim.
  for(let j=-3;j<=3;j++)for(let k=-2;k<=2;k++){
    const distance=Math.hypot(j,k)
    const rise=Math.max(0,(fill-.1*distance)/(1-.1*distance))
    const h=(3.49-.52*distance)*rise
    const x=k*1.21+.12*sin(8*j+k),z=j*1.23+.14*cos(5*k-j)
    add(stone,x,1.21+h*.45,z,1.87,.01+h*1.22,2.03,ore[(j+2*k+10)%5],k*.3+j)
    add(stone,x+.26,1.21+h*.92,z+.19,.92,.01+.59*rise,1.07,ore[(j+3*k+10)%5],k-j)
  }
}

export function loaders(kit,chutes,walkways){
  const {scene,obstacle,S}=kit,posts=[],hands=[]
  // Use the same local frame as each hold. Leave the path of the ore
  // clear and turn towards the signalman when the gate opens.
  function watch({x,z},{a,phaseAt,x:shoreX,z:shoreZ},u,y,v,yaw){
    const X=x+u*cos(a)+v*sin(a),Z=z-u*sin(a)+v*cos(a)
    const bearing=Math.atan2(shoreX-X,shoreZ-Z)-a-yaw
    const turn=Math.max(-.92,Math.min(.92,Math.atan2(sin(bearing),cos(bearing))))
    hands.push({X,y,Z,yaw:a+yaw,turn,phaseAt,p:worker(hands.length+2)})
    obstacle(X,Z,.72,.72,y+1.95,a)
  }
  let steamer,hold,start=null
  const elapsed=t=>start===null?0:Math.min(lastImpact,Math.max(0,t-start))
  const fraction=phase=>Math.max(0,(phase-firstImpact)/(lastImpact-firstImpact))
  for(const station of chutes){
    const mid=1.76+station.reach*c*.5
    const site={...station,mid,lip:mid+station.reach*c*.5}
    const barge=station===chutes[0]||station===chutes[3]
    chute(kit,site,barge||station===chutes[1])
    if(station===chutes[1]){
      hold=collier(kit,site)
      steamer={...site,p:worker(5),phaseAt:elapsed}
      watch(hold,steamer,-3.11,6.085,-7.21,.37)
      watch(hold,steamer,-3.98,3.4,3.38,2.17)
      watch(hold,steamer,3.99,3.4,-3.92,-.82)
    }else if(barge){
      const i=posts.length
      const center=lighter(kit,site,i)
      const post={...site,p:worker(i),phaseAt:t=>shiftTime(t,i)}
      posts.push(post)
      watch(center,post,-.58,2.225,-8.31,.21)
      watch(center,post,.44,2.225,8.69,PI+.18)
    }
  }
  loadingCrew(scene,obstacle,[...posts,steamer],walkways)
  movingParts(scene,'La Benedicta • tripulantes',(t,parts)=>{
    for(const [i,{X,y,Z,yaw,turn,phaseAt,p}] of hands.entries()){
      const phase=t*.94+i*2.31
      const lift=opening(phaseAt(t)),glance=.36*sin(phase)*(1-lift)+turn*lift
      parts.place(X,y,Z,yaw)
      walker(parts,p,0,0,0,glance,.13*cos(phase))
    }
  })
  movingParts(scene,'La Benedicta • descarga',(t,parts)=>{
    for(const post of posts)unload(parts,S,post,post.phaseAt(t))
  })
  movingParts(scene,'La Benedicta • embarque',(t,parts)=>{
    const phase=elapsed(t)
    const fill=fraction(phase)
    unload(parts,S,steamer,phase,1.22+3.18*fill)
    cargoHold(parts,S,hold,steamer.a,fill)
  })
  return {
    nearby:pos=>Math.hypot(pos.x-hold.x,pos.y-4,pos.z-hold.z)<60,
    progress:t=>start===null?null:fraction(elapsed(t)),
    load(t){
      if(start!==null&&elapsed(t)<lastImpact)return
      start=t
    },
    reset(){start=null}
  }
}
