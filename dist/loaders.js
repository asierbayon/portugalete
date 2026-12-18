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

export function loadingCrew(scene,obstacle,chutes,walkways){
  const posts=[chutes[0],chutes[3]].map((chute,i)=>({...chute,p:worker(i)}))
  const patrols=walkways.map((way,i)=>({...way,p:worker(i+2),move:movingObstacle(obstacle,.8,.8)}))
  for(const {x,z,deck,a} of posts)
    obstacle(x-1.91*cos(a),z+1.91*sin(a),.85,1.1,deck+2.9,a)

  movingParts(scene,'La Benedicta • cargadores',(t,parts)=>{
    for(const [i,{x,z,a,deck,p}] of posts.entries()){
      const phase=t+i*5
      const lift=.5+.5*sin(phase*2.3)
      parts.place(x-1.91*cos(a),deck,z+1.91*sin(a),a-PI/2)
      walker(parts,p,.015*lift,.08,0,.67*sin(phase*.93),.12*sin(phase),signal(phase,lift))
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
