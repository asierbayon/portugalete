import {barakaldoBank,barakaldoHeight} from './barakaldo-plan.js'

// Local bridge axes. Each station is [x,z,half-width] in metres, going
// upstream. Use the pre-canal bend around Zorrotzaurre, not the modern cut.
// Widths and quay positions are fitted to the game, not a navigation chart.
export const bilbaoReach=[
  // The surviving dry docks face the turn below Deusto. Control points
  // projected via tools/relief.py include the pumping house forecourt
  // (43.266834,-2.947145) and midchannel at 43.269716,-2.940554.
  [420,7850,65],[800,8120,62],[1200,8270,58],[1550,8310,56],
  [1860,8430,55],[2180,8690,50],[2390,9170,48],[2450,9390,46],
  [2420,9600,43],[2325,9815,41],[2180,9950,38],[1990,10080,34],
  [1892,10190,32],[1867,10300,29],[1885,10420,28],[1925,10530,29],
  // The river turns south past San Antón, between the Atxuri tracks
  // and the ore yards of Urazurrutia.
  [1990,10620,29],[1914,10870,34]
]
export const nervion=[
  [876,5376,70],[754,5504,68],[622,5632,68],[550,5888,67],[423,6144,66],
  [294,6420,63],[283,6690,65],[414,7010,64],[401,7210,66],[273,7480,68],
  [259,7650,66],[309,7770,66],...bilbaoReach,
  [1898,10931,34],[1895,11020,32],[1900,11122,31],
  [1855,11304,32],[1894,11544,31],[1924,11809,29],[1860,12160,30]
]
const {min,max,abs,hypot}=Math
function clamp(t){return min(1,max(0,t))}
function ease(t){t=clamp(t);return t*t*(3-2*t)}
function channel(points){
  const sections=points.slice(1).map(([x,z,r],i)=>{
    const [u,v,s]=points[i],dx=x-u,dz=z-v
    return {u,v,s,dx,dz,dr:r-s,inv:1/(dx*dx+dz*dz)}
  })
  return (x,z)=>{
    let best=Infinity,width=0
    for(const {u,v,s,dx,dz,dr,inv} of sections){
      const a=x-u,b=z-v,k=clamp((a*dx+b*dz)*inv)
      const d=(a-k*dx)**2+(b-k*dz)**2
      if(d<best){best=d;width=s+k*dr}
    }
    return Math.sqrt(best)-width
  }
}
export const riverDistance=channel(nervion)
const cadagua=channel([[598,5596,38],[410,5640,37],[128,5724,36],[-157,5840,35],
  [-252,6020,32],[-329,6238,31],[-570,6488,28],[-651,6768,25],
  [-602,6991,24],[-681,7260,24],[-832,7424,22],[-1110,7650,21]])
export const erandioBank=z=>barakaldoBank(z)+140+56*ease((4100-z)/900)
function banks(x,z,h){
  if(z<5376){
    const left=barakaldoBank(z),right=erandioBank(z)
    if(x<=left)return barakaldoHeight(x,z,h)
    if(x<right)return -3
    return h+(4.8-h)*(1-ease((x-right-120)/226))*ease((z-2432)/80)
  }
  const d=riverDistance(x,z)
  const tributary=z<7950&&x<730?cadagua(x,z):Infinity
  const shore=min(d,tributary)
  // Narrow foreshore at the Cadagua and in the meanders. Restore the land
  // where modern docks and the Deusto canal have lowered the coarse DEM.
  let valley=max(4.7,h)
  if(shore<145)valley=4.7+(valley-4.7)*ease((shore-32)/113)
  if(shore<16)valley=max(-3,.29375*shore)
  // The quays cap the stepped grid right up to the water. Cut the DEM back
  // underneath the coping to keep grass clear of the vertical stone face.
  const town=ease((z-7650)/170)*(1-ease((z-10878)/260))*
    ease((x-40)/330)*(1-ease((x-2560)/380))
  const pad=town+(1-town)*(1-ease((d-86)/125))*ease((z-7640)/185)*(1-ease((z-10860)/250))
  const urban=d<6?-3:5.5
  const level=valley+(urban-valley)*pad
  const edge=min(x+1792,3584-x,12032-z)
  const original=z<5504?banks(x,5375.999,h):h
  return original+(level-original)*ease((z-5376)/128)*ease(edge/216)
}

// Keep short cells just around the bends, dock walls and urban grades.
// At each seam the finer tile follows the coarse tile's straight edges.
export function estuaryDistricts(detail,axis){
  const sections=[
    ['Barakaldo y Erandio',2432,3840,8,-768,1792,8],
    ['Lutxana',3840,5376,8,384,1536,8],
    ['Zorroza y Olabeaga',5376,7680,16,-960,960,16],
    ['Bilbao • Abandoibarra',7680,8960,8,128,2432,8],
    ['Bilbao • El Arenal y la Ribera',8960,11008,8,1664,2688,8],
    ['Bilbao • La Peña',11008,12032,16,1664,2432,16]
  ]
  const tiles=sections.map(([name,z,end,gap,l,r,step])=>{
    const xs=axis(-1792,[[l,64],[r,step],[3584,64]])
    return detail(name,xs,axis(z,[[end,gap]]),banks)
  })
  for(let n=1;n<tiles.length;n++){
    const a=tiles[n-1],b=tiles[n],set=new Set(a.xs)
    const knots=b.xs.filter(x=>set.has(x))
    const heights=knots.map(x=>b.h[b.xs.indexOf(x)])
    for(const tile of [a,b]){
      const row=tile===a?tile.h.length-tile.xs.length:0
      let k=0
      for(const [j,x] of tile.xs.entries()){
        while(x>knots[k+1])k++
        const t=(x-knots[k])/(knots[k+1]-knots[k])
        tile.h[row+j]=heights[k]+t*(heights[k+1]-heights[k])
      }
    }
  }
  return tiles
}
