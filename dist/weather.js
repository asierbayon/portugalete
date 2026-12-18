// One gust envelope for fabric, vegetation and smoke.
export const wind=t=>.51+.29*Math.sin(t*1.48)+.2*Math.sin(t*3.27)
// A shortened cycle and a modest range keep the old landing stages usable.
export const tide=t=>.18*(1-Math.cos(t*Math.PI/120))
export const wash=t=>tide(t)+.024*(1+Math.sin(t*2.1))
export const minutes=t=>6*60+57+t*2
