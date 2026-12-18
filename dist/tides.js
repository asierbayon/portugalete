import {fixedParts,movingParts} from './motion.js'
import {round} from './market.js'
import {tide} from './weather.js'
const {sin,cos,PI}=Math

export function waterside(scene,lines){
  fixedParts(scene,'Muelle • zona intermareal',({place,add,b})=>{
    for(let i=0;i<58;i++){
      place(-79.91,.38+.21*sin(i*17),-174+i*6.41,PI/2)
      for(let j=0;j<9;j++){
        add(round,sin(12*j+i)*.27,.13*cos(j*7),.016,.15,.13,.19,j%4?0x363332:0xc7bc94,0,j)
        b(.3*sin(j),-.17,.062,.055,.38+.19*cos(i+j),.055,j%2?0x45522b:0x626130,0,.29*cos(i+j))
      }
    }
  })
  movingParts(scene,'Mareómetro • aguja', (t,{place,b})=>{
    const a=2.2-4.4*tide(t)/.36
    place(-82.291,6.63,-191.6,PI/2)
    b(-.109*sin(a),.109*cos(a),0,.021,.39,.014,0x25212a,0,a)
  })
  movingParts(scene,'Ría • amarras', (t,{place,b})=>{
    for(const {anchor,x,z,behindWall} of lines){
      // Lead the rope over the lip and through the opening to the noray.
      const lip=-79.58,hitch=behindWall?3.17:3.45
      if(behindWall){
        place(x,3.45,z,PI/2)
        b(0,(hitch-3.45)/2,(lip-x)/2,.044,.044,Math.hypot(lip-x,3.45-hitch),0x75563b,0,0,Math.atan2(3.45-hitch,lip-x))
      }
      const dx=(behindWall?lip:x)-anchor.x,dz=z-anchor.z,d=Math.hypot(dx,dz)
      place(anchor.x,anchor.y,anchor.z,Math.atan2(dx,dz))
      const slack=.1+.08*sin(t*1.72+z*.43)
      const height=u=>(hitch-anchor.y)*u-4*slack*u*(1-u)
      for(let i=0;i<6;i++){
        const y=height(i/6),h=height((i+1)/6)
        b(0,(y+h)/2,d*(i+.5)/6,.044,.044,Math.hypot(d/6,h-y)+.01,0x75563b,0,0,-Math.atan2(h-y,d/6))
      }
    }
  })
  movingParts(scene,'Ría • corchos, ramas y bancos de peces',(t,{place,add,b,disk})=>{
    for(let i=0;i<46;i++){
      const q=t*.77+i*29
      place(-76+2*cos(q*.11),tide(t)+.03*sin(q),-180+i*7+2*sin(q*.18),q*.12)
      if(i%3)add(disk,0,0,0,.12,.15,.12,0xb07b49,0,1.3)
      else{
        b(0,0,0,.13,.12,.79,0x6f4934)
        b(.12,0,.13,.066,.068,.31,0x765132,.83)
      }
    }
    for(let i=0;i<26;i++){
      const a=t*.49+i*.047,k=t*8+i*4
      place(-70+4*sin(a)+.52*cos(i),tide(t)-.038+.1*Math.max(0,sin(t*1.6+i*.17))**6,
        -158+4*cos(a)+.51*sin(i*11),a+PI/2)
      add(round,0,0,0,.092,.137,.35,0x839ba1)
      b(.038*sin(k),0,-.17,.043,.118,.109,0x41585f,-.65*sin(k))
    }
  })
}
