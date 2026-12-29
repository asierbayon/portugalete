import {erandioBank,nervion} from './estuary.js'

// West bank before the harbour infill. In metres, +X seaward and –Z
// towards Mamariga. The bend in front of San Jorge shelters the old dock.
// See the 1888 and 1901 plans linked in docs/portugalete-1900.md.
// Approximate districts for the flight heading and the postcard caption.
export function townAt(x,z){
  // Before the 1925 annexation the university and San Pedro belonged
  // to Deusto. Use the old bend as the boundary, including the peninsula.
  if(z>5376&&z<8690){
    for(let i=1;i<nervion.length;i++){
      const [u,v]=nervion[i]
      if(z>v)continue
      const [a,b]=nervion[i-1]
      if(x>a+(u-a)*(z-b)/(v-b))return z<5700?'Erandio':'Deusto'
      break
    }
  }
  if(z>10260&&x>2630)return 'Begoña'
  if(z>5376)return 'Bilbao'
  if(z>=2680&&x>=erandioBank(z)-65)return 'Erandio'
  if(z>=610&&z<2680&&x>Math.max(490,.5*z+80))return 'Leioa'
  if(z>2550&&x> -3000)return 'Barakaldo'
  if(x< -4550)return 'Muskiz'
  if(z< -3980&&x< -1520)return 'Zierbena'
  if(z>1080&&x<.58*z+220)return 'Sestao'
  if(x>65&&z<1080)return 'Getxo'
  if(z< -710&&x< -224)return 'Santurce'
  return 'Portugalete'
}
// Oráa's 1888 sketch shows the Docke and fishing harbour divided by a
// pier running out from San Jorge. +u follows the quay to the Fonda,
// +v goes down the slip. The church quay is v=0, or x+z=-1918.
export const portYaw=Math.PI/4
export const portPoint=(u,v)=>[-656+Math.SQRT1_2*(u+v),-1262+Math.SQRT1_2*(v-u)]
export const dockBank=[
  [-1198,-648],[-1212,-654.5],[-1215,-656.7],[-1218,-662.17],[-1225,-662.17],
  [-1238,-664.23],[-1243,-666.4],[-1252,-671.4],[-1258,-665],[-1260,-658],
  [-1273,-645],[-1280,-638],[-1287,-631],[-1295,-623],[-1301,-605],[-1314,-584]
]
export const coast=[
  [-710,-236],[-770,-266],[-805,-292],[-882,-347],[-939,-398],
  [-975,-412],[-1025,-449],[-1080,-482],[-1107,-498],[-1132,-534],
  [-1138,-581],[-1155,-612],[-1178,-638],...dockBank,
  [-1336,-570],[-1360,-563],[-1388,-581],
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
// Centre of the square main block. The front normal is local +v.
// With the bridge at 55.5° this is a bearing of 125.6°, towards the SE.
// The long street runs beside the eastern corner, parallel to this axis.
export const torre={x:-711.65,z:-1380,w:21.6,d:21.6,a:.348,y:4.7}
// The old Quintana house overlooked the mouth of the square. Its
// glazed corner looks between the fishing harbour and the bathing pier.
export const isabelon={x:-602.6,z:-1347.1,w:17,d:13.6,a:1.725}
export const torrePoint=(u,v)=>villaPoint(torre,u,v)
// The two seaside estates sit between the cliff path and the tram.
// Bellamar is on the uphill side of the road.
export const arana={x:-452,z:-894,w:22,d:17,a:2.183,y:14.65}
export const sangines={x:-508,z:-966,w:17,d:16,a:2.166,y:10.12}
export const bellamar={x:-486,z:-843,w:20,d:15,a:2.137,y:18.8}
export const villas=[arana,sangines,bellamar]
export function villaPoint({x,z,a},u,v){
  return [x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)]
}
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
  const headland=smooth(1409,1610,t)
  const cliff=smooth(0,25+24*headland+3.6*Math.sin(t/17)+2.1*Math.cos(t/7),d)
  const local=(street+inland)*mix(cliff,1,port)
  // Inland grades stay independent of the sharp dogleg at the dock.
  const hills=mix(smooth(174,349,d),smooth(804,1030,-x),smooth(965,1110,t))
  const fade=max(hills,smooth(1820,1998,t))
  // The narrow road from the harbour rises in stages. Let the small
  // gardens and the two squares sit on shelves in the hillside. Leave
  // the sloping meadow above the village and the cliff below it intact.
  const apron=smooth(1358,1380,t)*(1-smooth(1818,1938,t))
    *smooth(41,80,d)*(1-smooth(865,989,-x))
  const hill=quayLevel+1.2*smooth(1355,1371,t)+7*smooth(1403,1449,t)
    +12.5*smooth(1483,1556,t)+17*smooth(1559,1678,t)
  const back=smooth(772,863,-x)*(1-smooth(1530,1660,t))
  let ground=mix(mix(local,dem,fade),hill+9*back,apron)
  // Keep the forecourt high enough for the steps down to the lower lane.
  if(t>1335&&t<1420){
    const dx=x-torre.x,dz=z-torre.z,c=Math.cos(torre.a),s=Math.sin(torre.a)
    const u=dx*c-dz*s,v=dx*s+dz*c
    const edge=max(Math.abs(u+2)-13,-v-13,v-18)
    ground=mix(torre.y,ground,smooth(2,10,edge))
  }
  if(t>800&&t<1010)for(const site of villas){
    const dx=x-site.x,dz=z-site.z,c=Math.cos(site.a),s=Math.sin(site.a)
    const outside=max(Math.abs(dx*c-dz*s)-site.w/2,Math.abs(dx*s+dz*c)-site.d/2)
    ground=mix(site.y,ground,smooth(6,16,outside))
  }
  return ground
}
