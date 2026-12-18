// West bank before the harbour infill. In metres, +X seaward and –Z
// towards Mamariga. The bend in front of San Jorge shelters the old dock.
// See the 1888 and 1901 plans linked in docs/portugalete-1900.md.
export const coast=[
  [-710,-236],[-770,-266],[-805,-292],[-882,-347],[-939,-398],
  [-975,-412],[-1025,-449],[-1080,-482],[-1107,-498],[-1132,-534],
  [-1138,-581],[-1155,-612],[-1178,-638],[-1198,-648],[-1212,-651],
  [-1228,-650],[-1236,-642],[-1250,-637],[-1267,-631],[-1274,-618],
  [-1300,-617],[-1310,-589],[-1336,-570],[-1360,-563],[-1388,-581],
  [-1442,-565],[-1486,-573],[-1543,-596],[-1592,-595],[-1650,-625],
  [-1695,-637],[-1750,-658],[-1789,-653],[-1843,-647],[-1920,-639],
  [-1984,-640],[-2048,-704],[-2112,-704],[-2240,-773],[-2400,-840],[-2600,-900],
  [-2900,-970],[-3200,-1220],[-3500,-1350],[-4000,-1580]
]
export function shoreline(z){
  for(let i=1;i<coast.length;i++){
    const [b,x]=coast[i]
    if(z>=b){
      const [a,y]=coast[i-1]
      return y+(x-y)*(z-a)/(b-a)
    }
  }
  return coast.at(-1)[1]
}
const {min,max}=Math
function smooth(a,b,x){
  const t=max(0,min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
const mix=(a,b,x)=>a+(b-a)*x
export const quayLevel=3.35
// Keep the lane from Peñota on a shelf above the reef. The road drops
// towards the square, then climbs inland again past the palace gardens.
export function shoreHeight(x,z,d,dem){
  const t=-z
  const shelf=quayLevel+15.6*(1-smooth(766,1132,t))
  const ascent=36*smooth(1342,1750,t)
  const street=shelf+ascent
  const rise=max(0,mix(d-124,-x-727,smooth(1000,1120,t)))
  const inland=smooth(0,108,rise)*min(rise*.19,22)
  const port=smooth(1110,1132,t)*(1-smooth(1360,1395,t))
  const cliff=smooth(0,34+49*smooth(1400,1740,t),d)
  const local=(street+inland)*mix(cliff,1,port)
  // Inland grades stay independent of the sharp dogleg at the dock.
  const hills=mix(smooth(174,349,d),smooth(804,1030,-x),smooth(965,1110,t))
  const fade=max(hills,smooth(1820,1998,t))
  return mix(local,dem,fade)
}
