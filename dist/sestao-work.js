import {movingParts,movingObstacle,shuttle} from './motion.js'
import {tide} from './weather.js'
import {along,heading,level} from './sestao-plan.js'
const {sin,cos,PI}=Math,half=PI/2,sides=[-1,1]
const iron=0x343434,coal=0x242225,steel=0x8e918c,rust=0x934135,brass=0xc79345,
  green=0x294e44,timber=0x694331,oak=0xab7844,deck=level+.08

// An illustrative shunting cycle. Wheel travel, coupling rods, obstacles and
// exhaust all use the same distance, including the reversing manoeuvre.
export function shunter({scene,obstacle,chimneys=[]}){
  const emit={phase:1.88,scale:1.17}
  chimneys.push(emit)
  const bounds=[movingObstacle(obstacle,2.77,7.23),movingObstacle(obstacle,2.48,6.3),
    movingObstacle(obstacle,2.48,6.3),movingObstacle(obstacle,2.48,6.3)]
  movingParts(scene,'Sestao • locomotora de maniobras',(t,{place,b,add,disk})=>{
    const {distance,pace}=shuttle(t+2,272,4.1,7,5)
    const v=81+distance,h=deck+.3
    for(let i=0;i<bounds.length;i++){
      const [x,z]=along(-17,v-6.46*i-(i?.46:0))
      place(x,h,z,heading)
      bounds[i](x,z,h+(i?1.98:3.74),heading)
      const r=i?.38:.546
      for(const s of sides)for(const d of (i?[-1.85,1.85]:[-1.36,0,1.36])){
        add(disk,s*.74,r,d,r*2,.18,r*2,coal,0,half)
        add(disk,s*.83,r,d,r*1.6,.062,r*1.6,rust,0,half)
        add(disk,s*.9,r,d,.24,.14,.24,iron,0,half)
      }
      if(i){
        b(0,.84,0,2.38,.36,5.94,iron)
        b(0,.71,3.21,.47,.29,.88,coal)
        for(let j=0;j<5;j++)b(0,1.08+j*.154,0,2.12,.146,4.68,j%2?steel:0x555d5e)
        for(const s of sides){
          b(0,1.43,s*1.44,2.13,.91,.095,iron)
          b(1.13*s,1.38,0,.14,.89,5,oak)
        }
        continue
      }
      b(0,.96,0,2.61,.39,6.93,iron)
      b(0,2.19,-2.31,2.48,2.24,2.01,green)
      b(0,3.35,-2.31,2.76,.18,2.41,coal)
      for(const s of sides){
        b(0,.99,s*3.48,2.7,.37,.14,rust)
        b(1.24*s,2.69,-2.31,.1,.95,1.38,0xb79b61)
        b(1.26*s,2.69,-2.31,.12,.84,1.26,0x354854)
        b(1.24*s,2,-2.31,.15,.37,.74,brass)
        b(1.01*s,1.58,.12,.39,.87,2.9,green)
        const angle=distance/.546+s*PI/4
        const rise=.546-.24*cos(angle),slide=.24*sin(angle)
        b(1.01*s,rise,slide,.104,.114,2.96,steel)
        for(const d of [-1.36,0,1.36])add(disk,.98*s,rise,d+slide,.165,.22,.165,brass,0,half)
        add(disk,s*.82,1,3.61,.36,.25,.36,coal,0,0,half)
      }
      add(disk,0,1.99,.84,1.51,4.11,1.51,green,0,0,half)
      for(const d of [-.76,.42,1.55,2.27])add(disk,0,1.99,d,1.55,.094,1.55,brass,0,0,half)
      add(disk,0,1.99,2.73,1.55,.84,1.55,coal,0,0,half)
      add(disk,0,2.87,.31,.71,.67,.71,brass)
      add(disk,0,3.14,2.5,.51,1.14,.51,coal)
      add(disk,0,3.66,2.5,.72,.24,.72,coal)
      emit.x=x+sin(heading)*2.5
      emit.z=z+cos(heading)*2.5
      emit.y=h+3.78
      emit.strength=.6+.7*pace
    }
  })
}

// Timber lighter alongside the quay. Run the ropes over the top sheave
// while the platform slews. The sling picks up a bundle from the stack,
// sets it down in the hold, then returns to the quay empty.
export function lighter({scene,obstacle}){
  const crane=along(-8,151),boat=along(4,151)
  obstacle(...crane,4.6,4.6,deck+17,heading)
  const cargo=movingObstacle(obstacle,3.3,1.96)
  const hull=movingObstacle(obstacle,6.51,26.6)
  const rope=movingObstacle(obstacle,.41,.41)
  function ease(t){
    const u=Math.max(0,Math.min(1,t))
    return u*u*(3-2*u)
  }
  movingParts(scene,'Sestao • carga de la gabarra',(t,{place,b,add,disk})=>{
    const [X,Z]=boat,h=tide(t)+.14*sin(t*.71)
    place(X,h,Z,heading)
    hull(X,Z,h+2.18,heading)
    b(0,.08,0,6.14,1.54,21.18,coal)
    for(const s of sides){
      for(let j=0;j<5;j++)b(3.1*s,.3+j*.37,0,.26,.38,21.33,j%2?timber:0x563623)
      b(3.09*s,2.05,0,.34,.19,21.4,oak)
      for(let j=-5;j<=5;j++)b(s*2.88,1.49,j*1.88,.18,1.23,.26,timber)
      for(let k=0;k<6;k++){
        const w=6.38-.63*k
        b(0,.37+.05*k,s*(10.78+.45*k),w,2.75,.51,timber)
        b(0,1.81+.05*k,s*(10.78+.45*k),w,.16,.51,oak)
      }
      for(let j=0;j<6;j++)b(0,.91+j*.13,s*5.7,4.65,.112,6.95,j%2?steel:0x56595c)
      for(const k of sides)b(k*1.64,1.35,s*5.7,.098,.91,6.96,iron)
      const dh=deck+.49-(h+2.14),dist=1.48
      b(-3.64,2.14+dh*.5,s*9.46,Math.hypot(dist,dh),.096,.092,oak,0,-Math.atan2(dh,dist))
    }
    const p=(t+8)%29
    const turn=half*(1-ease((p-6)/6)+ease((p-21)/6))
    const [x,z]=crane
    place(x,deck,z,heading+turn)
    add(disk,0,.73,0,4.26,1.46,4.26,rust)
    add(disk,0,1.46,0,4.48,.21,4.48,iron)
    b(0,9.12,0,.57,15.77,.57,timber)
    b(-2,1.78,0,4.31,.59,3.17,iron)
    b(-3.17,2.53,0,1.79,1.18,2.71,steel)
    const low=1.46,hold=h+.93-deck
    const y=low+(7-low)*ease((p-1)/5)+(hold-7)*ease((p-12)/5)
      +(7-hold)*ease((p-18)/3)+(low-7)*ease((p-27)/2)
    for(const s of sides){
      b(-1.63,9.48,s*.71,.28,15.54,.29,timber,0,-.214)
      b(5.5,8,s*.44,.44,16.3,.32,oak,0,-.742)
      b(5.5,15,s*.31,11.67,.061,.061,iron,0,-.327)
      b(5.5,14.61,s*.31,11.67,.061,.061,iron,0,-.327)
      b(11,(13.98+y+2.49)/2,s*.17,.061,13.98-y-2.49,.061,iron)
      b(11+s*.69,y+1.48,0,.069,2.39,.069,iron,0,s*.619)
      add(disk,-1.7,2.61,.71*s,1.68,.22,1.68,iron,0,0,half)
      for(let j=0;j<4;j++)b(-1.7,2.61,s*.84,1.38,.071,.082,steel,0,y+j*PI/4)
    }
    for(const [u,v] of [[11,13.92],[0,16.73],[11,y+2.57]])add(disk,u,v,0,.76,.58,.76,iron,0,0,half)
    const u=-8+cos(turn)*11,v=151-sin(turn)*11
    rope(...along(u,v),deck+14.28,heading)
    // Keep an identical instance layout while cargo is concealed in the hold.
    const loaded=p<17.5,Y=loaded?y:-10
    for(let j=0;j<5;j++)b(11,Y+.05+j*.11,0,3.17,.102,1.92,j%2?iron:steel)
    for(const s of sides)b(11+s*1.3,Y+.26,0,.12,.61,1.98,iron)
    cargo(...along(u,v),deck+Y+.6,heading+turn)
  })
}
