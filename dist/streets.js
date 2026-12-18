import * as T from './three.js'
import {fixedParts,movingParts} from './motion.js'
import {villager,round} from './market.js'
import {walker} from './people.js'
import {wind} from './weather.js'

const ink=0x243d40,wood=0x834831,cream=0xffe7bc
const shops=['PANADERÍA','TABERNA','PESCADERÍA','ULTRAMARINOS']
const lanes=['COSCOJALES','DEL MEDIO','SANTA MARÍA']

// Paint every legend into a single atlas. Local +Z faces the lane, +X
// follows the order of the bays. Numbers are illustrative.
export function streets(scene,fronts,district='Casco Viejo'){
  const atlas=document.createElement('canvas')
  // Two legends fit per row. Count the actual shops, doors and lane
  // names before allocating so adding a street cannot wrap a label.
  const legends=fronts.map(({lane,number,shop,index})=>[
    shop??shops[index%4],String(number),...(number<=2?[lanes[lane]??lane]:[])
  ])
  const rows=Math.ceil(new Set(legends.flat()).size/2)
  atlas.width=1024;atlas.height=128*Math.max(1,rows)
  const g=atlas.getContext('2d'),labels=new Map(),positions=[],uv=[]
  function label({x,y,z,a},u,h,d,w,l,text,tile=false){
    if(!labels.has(text)){
      const i=labels.size,px=i%2*512,py=(i>>1)*128
      labels.set(text,[px,py])
      g.fillStyle=tile?'#f3e6c9':'#19373b';g.fillRect(px,py,512,128)
      g.strokeStyle=g.fillStyle=tile?'#1c3e6d':'#f6deb1'
      g.lineWidth=4;g.strokeRect(px+10,py+8,492,112)
      g.font=tile?'bold 92px Georgia, serif':'bold 79px Georgia, serif';g.textAlign='center'
      g.fillText(text,px+256,py+91,465)
    }
    const [px,py]=labels.get(text)
    for(const [r,s] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]]){
      const q=u+(r-.5)*w
      positions.push(x+q*Math.cos(a)+d*Math.sin(a),y+h+(s-.5)*l,z-q*Math.sin(a)+d*Math.cos(a))
      uv.push((px+2+508*r)/1024,1-(py+126-124*s)/atlas.height)
    }
  }
  fixedParts(scene,district+' • escaparates',({place,b,add,disk})=>{
    for(const [i,f] of fronts.entries()){
      const {x,y,z,a,bay,index,balcony}=f
      const [shop,door,lane]=legends[i]
      place(x,y,z,a)
      const type=index%4,w=Math.min(bay*.84,2.46)
      label(f,0,2.29,.49,w,.39,shop)
      label(f,f.door,2.36,.04,.43,.24,door,true)
      if(lane)label(f,0,2.77,.085,1.47,.34,lane)
      // Recessed display with two rows of merchandise and narrow glazing bars.
      b(0,1.23,.06,w,2.43,.1,ink)
      for(const side of [-1,1]){
        b(side*w*.48,1.22,.27,.09,2.39,.46,ink)
        b(side*w*.23,1.33,.46,.035,1.5,.04,cream)
      }
      b(0,-.36,.26,w,2,.43,ink)
      b(0,2.3,.26,w,.45,.44,ink)
      for(const row of [0,1]){
        const h=.66+row*.7
        b(0,h,.29,w,.08,.42,wood)
        for(let j=-2;j<=2;j++){
          const u=j*w*.176
          if(type===0){
            add(round,u,h+.16,.29,.365,.26,.31,0xd59143)
            b(u,h+.243,.37,.17,.024,.035,cream,.32)
          }else if(type===1){
            add(disk,u,h+.21,.29,.15,.35,.15,0x426044)
            add(disk,u,h+.427,.29,.066,.11,.066,0x28392a)
            add(disk,u,h+.18,.29,.155,.109,.155,cream)
          }else if(type===2){
            add(round,u,h+.28,.29,.17,.46,.14,0x9baeb0,0,.22)
            for(const s of [-1,1])b(u+s*.047-.054,h+.48,.29,.075,.13,.045,0x677e80,0,-s*.62)
            b(u+.05,h+.15,.35,.03,.03,.02,ink)
          }else{
            add(disk,u,h+.19,.28,.23,.32,.23,j%2?0xc08b51:0xbb5334)
            add(disk,u,h+.36,.28,.24,.043,.24,cream)
          }
        }
      }
      if(!balcony)continue
      place(x,balcony,z,a)
      if(index%3===0){
        add(disk,0,1.1,.66,.48,.07,.48,wood)
        for(let j=0;j<10;j++)b(.21*Math.cos(.628*j),1.38,.66+.21*Math.sin(.628*j),.017,.55,.017,ink)
        add(disk,0,1.66,.66,.47,.06,.47,wood)
        add(round,0,1.28,.66,.15,.14,.24,0xe6ab31)
      }else if(index%3===1){
        b(0,1.74,.81,2.27,.017,.02,wood)
        for(const s of [-1,1])b(s*1.12,1.74,.41,.04,.04,.86,ink)
      }
      // A curled cat on the broad sill.
      add(round,-.69,.266,.61,.51,.27,.34,0xb47843)
      add(round,-.54,.4,.72,.24,.23,.22,0xc68851)
      for(const s of [-1,1]){
        b(-.54+s*.065,.504,.72,.073,.114,.06,wood,0,s*.2)
        b(-.54+s*.045,.415,.815,.036,.018,.019,ink)
      }
    }
  })
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.computeVertexNormals()
  const map=new T.CanvasTexture(atlas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  const signs=new T.Mesh(geo,new T.MeshLambertMaterial({map}))
  signs.name=district+' • placas';scene.add(signs)
  movingParts(scene,district+' • balcones',(t,parts)=>{
    for(const {x,z,a,index,balcony} of fronts){
      if(!balcony)continue
      if(index%3===1){
        parts.place(x,balcony,z,a)
        for(let j=-1;j<=1;j++){
          const tilt=wind(t+x*.012+j*.08)*.44
          parts.b(j*.64,1.74-.388*Math.cos(tilt),.81+.388*Math.sin(tilt),.59,.78,.031,j===0?0x76999d:cream,0,0,-tilt)
        }
      }else if(index%3===2){
        parts.place(.28*Math.cos(a)+x+.51*Math.sin(a),balcony+.1,z-.28*Math.sin(a)+.51*Math.cos(a),a)
        walker(parts,villager(index,true),0,0,0,.44*Math.sin(t*.51+x),0)
      }
    }
  })
}
