import {grade,trackX} from './railway.js'

// u points out across the quay, v runs upstream towards Barakaldo.
// A shared datum keeps the dock, slipways and the playable bank aligned.
export const heading=Math.atan(.5), level=4.2
const c=Math.cos(heading),s=Math.sin(heading)
export const along=(u,v)=>[830+c*u+s*v,1800-s*u+c*v]
export const slips=[-432,-390,-348],dock=-490
export function sestaoDistricts(detail,axis){
  const fade=d=>Math.min(1,Math.max(0,d))
  function bank(x,z,h){
    const u=c*(x-830)-s*(z-1800),v=s*(x-830)+c*(z-1800)
    const edge=fade(Math.min(x,1280-x,z-1152,2432-z)/40)
    const apron=fade(Math.min(u+260,85-u,v+615,565-v)/55)
    let y=level
    // The stone retaining walls complete the last few metres of land.
    if(u>-9||u>-161&&Math.abs(v-dock)<23)y=-3
    for(const a of slips)if(Math.abs(v-a)<19.8&&u>-115)y=Math.min(y,-.045*u-.9)
    y=h+(y-h)*apron
    const railway=fade((20-Math.abs(x-trackX(z)))/11)*fade((2180-z)/30)
    y=h+edge*(y+(grade(z)-y)*railway-h)
    // Keep the passage and its apron clear right through the tenement.
    return y+(5.25-y)*fade(Math.min(32-Math.abs(u+338),61-Math.abs(v+172))/12)
  }
  function centre(x,z,y){
    y+=(65.72-y)*fade(Math.min(68-Math.abs(x+370),61-Math.abs(z-1294))/14)
    return y+(66.55-y)*fade(Math.min(65-Math.abs(x+218),68-Math.abs(z-1638))/14)
  }
  return [detail('Sestao • Vega del Nervión',
    axis(0,[[256,16],[1152,8],[1280,16]]),
    axis(1152,[[1280,12],[1664,5],[2304,10],[2432,16]]),bank),
    detail('Sestao • Las Llanas y el Casco',axis(-448,[[-128,8],[0,32]]),
      axis(1152,[[1728,8],[1792,24]]),centre)]
}
