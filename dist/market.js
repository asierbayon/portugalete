import * as T from './three.js'
import {fixedParts,movingParts} from './motion.js'
import {walker,outfit} from './people.js'

export const round=new T.IcosahedronGeometry(.5)
const basket=new T.CylinderGeometry(.5,.38,1,12)
const linen=0xffedcd,oak=0x75442b,gold=0xe5b35b
const {sin,cos,PI}=Math
export function villager(i,dress){
  return {...outfit(i),dress,skin:i%2?0xc48058:0xe6aa78,hat:i%2?0x40352e:0xdab884,
    frock:[0x943f2c,0x33565d,0x6d7045,0x6c4358][i%4],coat:0x39434b,blouse:i%3!==0}
}

// R.170 shows baskets and stalls around the old bandstand. Leave the
// promenade, bandstand stairs and the town hall approaches open.
export function market(scene,surface,obstacle){
  const stalls=[[-116,106],[-116,112],[-116,118],[-116,135],[-116,141],[-116,147]]
    .map(([x,z],i)=>({x,z,i,y:surface(x,z),vendor:villager(i,true),buyer:villager(i+5,i%2===0)}))
  fixedParts(scene,'Solar • puestos',({place,b,add,disk})=>{
    for(const {x,y,z,i,vendor} of stalls){
      place(x,y,z,PI/2)
      obstacle(x,z,3.1,2.45,y+2.62,PI/2)
      for(const a of [-1,1]){
        for(const side of [-1,1])b(a*1.33,1.19,side*.88,.065,2.47,.065,oak)
        b(a*1.33,2.41,0,.09,.08,2.44,oak)
        b(a*1.17,.4,.32,.11,.82,.67,oak)
      }
      for(let j=-6;j<=6;j++){
        const color=j%2?linen:vendor.frock
        b(j*.24,2.49,0,.242,.047,2.56,color,0,0,.045)
        b(j*.24,2.33,1.27,.242,.25,.04,color)
        add(round,j*.24,2.21,1.27,.27,.15,.05,color)
      }
      b(0,.81,.32,2.76,.09,.83,oak)
      b(0,.59,.748,2.74,.52,.03,linen)
      for(let j=0;j<3;j++){
        const u=j*.64-1
        add(basket,u,.961,.35,.58,.22,.58,0xc18749)
        for(let k=0;k<4;k++)add(disk,u,.89+k*.058,.35,.49+k*.036,.023,.49+k*.036,0x975e33)
        for(let k=0;k<12;k++){
          const r=k<8?.183:.086,a=k*2.4,type=(i+j)%4
          add(round,u+r*sin(a),k<8?1.087:1.17,.35+r*cos(a),.145,type===2?.27:.15,.155,
            [0xa33e1e,0x789645,0xe8882b,0xe3bf65][type],0,.26*sin(k))
        }
      }
      // Counter scale, brass pans and suspension wires.
      b(.94,1.16,.32,.044,.62,.044,oak)
      b(.94,1.46,.32,.7,.031,.031,gold)
      for(const a of [-1,1]){
        add(disk,.94+a*.29,1.19,.32,.27,.041,.27,gold)
        for(const s of [-1,1])b(.94+a*.29+s*.055,1.33,.32,.013,.3,.013,gold,0,s*.39)
      }
    }
  })
  movingParts(scene,'Solar • trato', (t,parts)=>{
    for(const {x,y,z,i,vendor,buyer} of stalls){
      const phase=t*1.45+i,reach=.51+.48*cos(phase*2)
      for(const customer of [false,true]){
        const side=customer?1:-1
        parts.place(x+.35+side*.61,y,z+.245*side,-side*PI/2)
        walker(parts,customer?buyer:vendor,0,0,0,.17*sin(phase),.08*sin(phase),{
          reach:reach*.84+.42,bend:1.66,
          hold({add,disk},u,h,v){
            // The handoff occurs at full extension.
            // Keep one instance per hand so the colour slots stay fixed.
            const diameter=customer===(sin(phase)>0)?.061:.0001
            add(disk,u,h+.082,v+.032,diameter,.011,diameter,gold)
          }
        })
      }
    }
  })
}
