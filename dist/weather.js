// One gust envelope for fabric, vegetation and smoke.
export const wind=t=>.51+.29*Math.sin(t*1.48)+.2*Math.sin(t*3.27)
// A shortened cycle and a modest range keep the old landing stages usable.
export const tide=t=>.18*(1-Math.cos(t*Math.PI/120))
export const wash=t=>tide(t)+.024*(1+Math.sin(t*2.1))
export const minutes=t=>6*60+57+t*2
export function light(t){
  const hour=minutes(t)/60%24
  return {mist:Math.max(0,1-Math.abs(hour-7)/3),dusk:Math.min(1,Math.max(0,(Math.abs(hour-13)-5)/1.25))}
}
