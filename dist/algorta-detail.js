// Small boats and the sardineras gathered around their baskets, after the
// historic photographs in Getxo's Puerto Viejo booklet, pp. 6–7.
// https://www.getxo.eus/DocsPublic/turismo/Puerto_Viejo_de_Algorta_Getxo.pdf
// This summer 1900 haul-out and its timber windlass are interpretations.
// https://www.getxo.eus/es/turismo/descubre-getxo/txo
import * as T from './three.js'
import {planking,fittings} from './lanchas.js'
import {fixedParts} from './motion.js'
import {walker} from './people.js'
import {round,villager} from './market.js'

const {PI,cos,hypot,atan2}=Math
const oak=0x79492c,iron=0x353639,hemp=0xd0a367,linen=0xffedd2
const quay=2.86,z=-2369
const slip=x=>quay+(x-1666)*3.42/30

export function buildAlgortaDetail({scene,obstacle}){
  // The sheltered edge of the eight-metre slip in getxo.js. Keep the
  // southern half clear all the way from the water to the head of the ramp.
  const boat=new T.Mesh(planking(0x235f55),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  boat.name='Algorta • Lancha sobre rodillos'
  const pitch=-Math.atan(3.42/30)
  boat.rotation.set(pitch,PI/2,0,'YXZ')
  boat.position.set(1654,slip(1654)+.64/cos(pitch),z)
  boat.updateMatrix()
  boat.castShadow=boat.receiveShadow=true
  scene.add(boat)
  obstacle(1654,z,2.4,8.98,boat.position.y+1.91,PI/2)
  fixedParts(scene,'Algorta • Torno y maroma',parts=>{
    const {b,add,disk,place}=parts
    fittings(parts,boat)
    for(const v of [-5.2,-2.36,0,2.36,5.2,7.8]){
      add(disk,0,-.535,v,.21,2.52,.21,oak,0,PI/2)
      for(const s of [-1,1])add(disk,s*1.14,-.535,v,.223,.09,.223,iron,0,PI/2)
    }
    const drumX=1668.7
    place(drumX,quay,z)
    b(0,.1,0,1.52,.2,2.29,oak)
    for(const s of [-1,1]){
      b(0,.8,s*.85,.35,1.42,.27,oak)
      b(.36,.6,s*.85,.14,1.1,.19,oak,0,.62)
      add(disk,0,1.08,s*.58,.97,.113,.97,oak,0,0,PI/2)
      add(disk,0,1.08,s*.58,.99,.053,.99,iron,0,0,PI/2)
      for(const a of [.36,1.93])b(0,1.08,s*1.14,.095,1.79,.095,oak,0,a)
    }
    add(disk,0,1.08,0,.21,2.56,.21,iron,0,0,PI/2)
    for(let i=-6;i<=6;i++)add(disk,0,1.08,i*.079,.65,.081,.65,hemp,0,0,PI/2)
    const eye=new T.Vector3(0,1.06,4.4).applyMatrix4(boat.matrix)
    const dx=eye.x-drumX,dy=eye.y-quay-1.37
    b(dx/2,1.37+dy/2,0,hypot(dx,dy),.067,.067,hemp,0,atan2(dy,dx))
    obstacle(drumX,z,1.83,2.56,quay+2)
    obstacle((eye.x+drumX)/2,z,-dx,.09,quay+1.41)
    // The txo, a young apprentice, waits by the crew at the head of the slip.
    const sailor={...villager(4,false),workshirt:true,style:1,coat:linen}
    place(drumX,quay,z-1.47)
    // Both hands sit on the crossing handles at the near end of the axle.
    walker(parts,sailor,0,0,0,-.21,0,side=>({
      reach:side<0?1.77:.1,bend:side<0?2.93:1.83,hold(){}
    }))
    place(1670.4,quay,-2367.8,-2.2,0,.73)
    walker(parts,{...sailor,coat:0x537683,hat:0x562b23},0,0,0,-.21,0)
  })
  fixedParts(scene,'Algorta • Sardineras al pie de la escalinata',parts=>{
    const {place,b,add,disk}=parts
    for(const [i,[x,v,a]] of [[1692,-2375.7,1.34],[1694.7,-2375.3,-1.7],[1693.8,-2373.8,-2.9]].entries()){
      place(x,quay,v,a)
      walker(parts,{...villager(i,true),blouse:true,headscarf:[linen,0x965036,0x40566c][i]},0,0,0,.14*i,0)
    }
    for(const [x,v,a] of [[1693,-2375.8,.4],[1693.94,-2375.65,-.18],[1693.2,-2374.94,.65]]){
      place(x,quay,v,a)
      for(let j=0;j<5;j++)add(disk,0,.029+j*.053,0,.69+.05*j,.06,.47+.048*j,j%2?hemp:0xad713a)
      add(disk,0,.267,0,.84,.021,.61,oak)
      for(let j=-3;j<=3;j++){
        const u=.104*j,d=.42-.019*j*j,s=j%2?1:-1
        add(round,u,.308,0,.108,.096,d,0xc0d0cc)
        add(round,u,.333,0,.087,.07,d*.94,0x486878)
        for(const k of [-1,1])b(u+.024*k,.31,s*d*.478,.039,.028,.079,0x69848d,s*k*.68)
        add(round,u,.347,-s*d*.33,.026,.023,.026,iron)
      }
    }
    obstacle(1693.46,-2375.45,1.89,1.7,quay+.38)
  })
}
