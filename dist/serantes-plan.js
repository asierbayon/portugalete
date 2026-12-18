// The posts on the eastern ridge use the bridge axes in tools/relief.py.
// Project the traces in the PNOA orthophoto into each site's own frame.
// At Nueve Cruces the barracks, not the outer ditch, define the axes.
const {abs,cos,sin,hypot,max,min}=Math
export const tower={x:-2335,z:-3121,y:451,a:.31}
export const fort={x:-2143,z:-2850,y:358,a:-.922}
export const llano={x:-1624,z:-2282,y:218,a:.547}
export const magazine={x:-1509,z:-2071,y:245,a:.774}
export const circuit=[[-27,-50],[42,-46],[58,16],[1,57],[-34,44]]
export const alley=12.6
const edges=circuit.map(([x,z],i)=>{
  const [u,v]=circuit[(i+1)%circuit.length],dx=u-x,dz=v-z,length=hypot(dx,dz)
  return (p,q)=>((p-x)*dz-(q-z)*dx)/length
})
export function world(site,u,v){
  return [site.x+u*cos(site.a)+v*sin(site.a),site.z-u*sin(site.a)+v*cos(site.a)]
}
export const fortPoint=(u,v)=>world(fort,u,v)
export const magazinePoint=(u,v)=>world(magazine,u,v)
export const llanoPoint=(u,v)=>world(llano,u,v)
export const towerPoint=(u,v)=>world(tower,u,v)
function ease(x){
  x=max(0,min(1,x))
  return x*x*(3-2*x)
}
// The 64 m DEM cannot resolve the cut of the ditch or the level parade
// ground. Grade the aprons directly into the same mesh used for landing.
export function serantesHeight(x,z,h){
  let d=hypot(x-tower.x,z-tower.z)
  if(d<94){
    const ridge=tower.y-.46*max(0,d-10)
    return h+max(0,ridge-h)*(1-ease((d-58)/36))
  }
  d=hypot(x-llano.x,z-llano.z)
  if(d<40)return h+(llano.y-h)*(1-ease((d-21)/19))
  // Grade the storehouse and the two platforms as one narrow terrace.
  // Let the slopes resume directly behind it, especially on the ascent.
  if(hypot(x-magazine.x,z-magazine.z)<148){
    const dx=x-magazine.x,dz=z-magazine.z
    const u=dx*cos(magazine.a)-dz*sin(magazine.a)
    const v=dx*sin(magazine.a)+dz*cos(magazine.a)
    d=hypot(max(abs(u-20)-40,0),max(abs(v)-23,0))
    return h+(magazine.y-h)*(1-ease(d/68))
  }
  const dx=x-fort.x,dz=z-fort.z
  if(abs(dx)>145||abs(dz)>145)return h
  const u=dx*cos(fort.a)-dz*sin(fort.a),v=dx*sin(fort.a)+dz*cos(fort.a)
  d=max(...edges.map(edge=>edge(u,v)))
  const cut=ease((d+1.4)/2)*(1-ease((d-5.3)/2.6))
  return h+(fort.y-h)*(1-ease((d-11)/56))-3.6*cut
}

// Trodden gravel around the barracks and the summit. The grass comes
// through again beyond the parapet and in the corners of the enclosure.
export function paradeGround(x,z){
  const d=hypot(x-tower.x,z-tower.z)
  if(d<18)return .89*(1-ease((d-5)/12))
  for(const site of [fort,magazine,llano]){
    const dx=x-site.x,dz=z-site.z
    if(abs(dx)>77||abs(dz)>77)continue
    const u=dx*cos(site.a)-dz*sin(site.a),v=dx*sin(site.a)+dz*cos(site.a)
    if(site===llano)return .85*(1-ease(max(abs(u)-6,abs(v)-14)/5))
    if(site===magazine){
      const yard=max(abs(u)-10,abs(v+1)-12)
      const annexe=max(abs(u-32)-7,abs(v-9)-6)
      const battery=max(abs(u-48)-6,abs(v-1)-16)
      return .82*(1-ease(min(yard,annexe,battery)/6))
    }
    const apron=max(abs(u)-21,abs(v)-22)
    const entry=max(abs(v-alley)-1.75,abs(u+28)-21)
    const ditch=max(...edges.map(edge=>edge(u,v)))
    return max(.79*(1-ease((apron-1)/11)),.94*(1-ease(entry/3)),.42*(1-ease(abs(ditch-3)/4)))
  }
  return 0
}

// Hand-drawn tracks based on the ridge, surviving paths and the old
// approaches. Shared endpoints keep the line on the chart continuous.
const fork=[-1487,-1886],turn=magazinePoint(0,17),cross=[-1661,-2273]
const junction=fortPoint(-52,alley)
export const ridgeTrails=[
  [3.28,[[-917.8,-1706],[-927,-1710],[-939,-1733],[-962,-1762],[-992,-1769],[-1034,-1795],
    [-1072,-1816],[-1086,-1848],[-1119,-1874],[-1151,-1893],[-1195,-1925],
    [-1187,-1950],[-1188,-1989],[-1202,-2022],[-1239,-2056],[-1255,-2060],[-1272,-2045],
    [-1284,-2002],[-1298,-1957],[-1321,-1933],[-1345,-1895],[-1381,-1860],
    [-1425,-1855],[-1466,-1872],fork]],
  [2.49,[fork,[-1478,-1908],[-1452,-1936],[-1457,-1951],[-1499,-1962],
    [-1546,-1978],[-1570,-1988],[-1574,-1996],[-1561,-2002],[-1527,-1999],[-1506,-1999],
    [-1473,-2012],[-1471,-2024],[-1492,-2030],magazinePoint(-15,19),turn,magazinePoint(0,6.15)]],
  [2.16,[turn,magazinePoint(13,16),magazinePoint(20,12),magazinePoint(23,8.2)]],
  [1.74,[magazinePoint(13,16),magazinePoint(17,4),magazinePoint(31,-2),
    magazinePoint(40,-2),magazinePoint(42,-7)]],
  [1.92,[magazinePoint(40,-2),magazinePoint(41,8.8),magazinePoint(45,8.8)]],
  [2.38,[magazinePoint(42,-7),magazinePoint(39,-15),magazinePoint(23,-19),
    magazinePoint(7,-20),magazinePoint(-10,-21),[-1571,-2122],[-1602,-2148],[-1652,-2170]]],
  [2.67,[fork,[-1528,-1879],[-1564,-1908],[-1610,-1943],[-1658,-1988],
    [-1718,-2041],[-1751,-2088],[-1751,-2123],[-1724,-2162],[-1681,-2179],
    [-1652,-2170],[-1638,-2200],cross]],
  [2.14,[cross,[-1641,-2280],llanoPoint(-11,0)]],
  ...[-7.5,7.5].map(v=>[2.1,[llanoPoint(-11,0),llanoPoint(-9,v),llanoPoint(-4.2,v)]]),
  [3.06,[cross,[-1708,-2307],[-1729,-2360],[-1765,-2391],[-1804,-2398],
    [-1841,-2427],[-1873,-2473],[-1907,-2502],[-1938,-2506],[-1961,-2521],
    [-1989,-2563],[-2016,-2602],[-2046,-2630],[-2093,-2663],[-2149,-2693],
    [-2201,-2712],[-2234,-2734],[-2243,-2762],[-2253,-2792],[-2269,-2827],
    [-2261,-2868],[-2246,-2885],[-2215,-2874],junction,fortPoint(-44.48,alley)]],
  [1.92,[junction,[-2199,-2897],[-2211,-2924],[-2244,-2970],[-2266,-3015],
    [-2289,-3041],[-2305,-3050],[-2331,-3061],[-2353,-3075],[-2356,-3081],
    [-2349,-3083],[-2312,-3078],[-2303,-3083],[-2306,-3092],[-2329,-3100],
    towerPoint(1,17),towerPoint(0,6.2)]]
]
