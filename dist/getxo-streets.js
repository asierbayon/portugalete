import * as T from './three.js'
import {walkway} from './walkway.js'
import {walkingSurface} from './walking.js'
const {cos,sin,PI,atan2,hypot}=Math

// Fill the eroded strip of sand between Las Arenas and the old cliff line.
// The 64 m relief omits most of this low strip. Use the same triangles for
// the drawn dunes and for contact with the ground, including at the tide.
function dunes({scene,ground,paint}){
  const material=paint(128,(r,g)=>{
    for(let i=0;i<32;i++)r(0,i*4,128,4,g(224+14*sin(i*.54)))
  },38).clone()
  material.color.setHex(0xe4c99c)
  const sand=walkway(scene,'Getxo • Arenales camino de Arriluze',material)
  let prev
  for(let x=598;x<=1378;x+=10){
    const t=(x-598)/780,z=-1012-289*t+13*sin(PI*3*t)
    const row=[]
    for(let j=0;j<=36;j++){
      const v=-45+j*14
      const h=Math.min(1,(v+26)/54,(459-v)/44)
      const tail=Math.min(1,t*10,(1-t)*9)
      const y=4.83*h*tail+.64*sin(x*.057+j)*cos(x*.028-j*.5)-1.12
      row.push([x,y,z+v,x/14,(z+v)/14])
      if(prev&&j)sand.quad(prev[j-1],prev[j],row[j],row[j-1])
    }
    prev=row
  }
  return walkingSurface(sand.finish(),ground)
}

export function linkCoast(kit,perch){
  const {scene,add,b,place,finish,tree,rock,wall,S,H,G,cylinder,glass,inlay,obstacle}=kit
  const ground=dunes(kit)
  const surf=kit.paint(128,(r,g)=>{
    for(const i of [25,31,96,102])r(i,0,3,128,g(188))
  },44).clone()
  surf.color.setHex(0xd8bd92)
  const paving=walkway(scene,'Getxo • Callejas y camino costero',surf)
  function plant(x,z,h,slim=false){
    const y=ground(x,z)
    if(y<.8||hypot(x-1346,z+1420)<12)return
    place(x,y,z)
    tree(0,0,0,h,slim)
  }
  // Mitred cross sections keep both shoulders joined on the bends.
  function path(vertices,w=4,planting=0){
    let prev,travelled=0,next=7
    const bearing=(a,b)=>atan2(b[0]-a[0],b[1]-a[1])
    for(let k=1;k<vertices.length;k++){
      const [x,z]=vertices[k-1],[u,v]=vertices[k]
      const length=hypot(u-x,v-z),n=Math.ceil(length/2.63)
      const heading=bearing(vertices[k-1],vertices[k])
      for(let j=k===1?0:1;j<=n;j++){
        const X=x+(u-x)*j/n,Z=z+(v-z)*j/n
        const a=j===n&&k<vertices.length-1?bearing(vertices[k-1],vertices[k+1]):heading
        if(j)travelled+=length/n
        const sides=[-1,1].map(s=>{
          const U=X+cos(a)*s*w/2,V=Z-sin(a)*s*w/2
          return [U,ground(U,V)+.135,V,s*.5+.5,travelled/9]
        })
        if(prev)paving.quad(prev[0],sides[0],sides[1],prev[1])
        prev=sides
        if(planting&&travelled>=next){
          for(const sign of [-1,1]){
            if(sin(next*sign+X)<-.62)continue
            const d=(w/2+1.84+.49*sin(X))*sign
            plant(X+cos(a)*d,Z-sin(a)*d,7.87+1.56*cos(Z+sign))
          }
          next+=planting+sin(X)*1.86
        }
      }
    }
  }
  // At the turn of the century Arriluze's later palaces and galleries
  // had not yet been built. Small cottages stand back among the fields.
  path([[270,-554],[318,-644],[356,-726],[392,-807],[437,-910],[482,-981],[532,-1008],[612,-1012],
    [689,-1018],[785,-1032],[898,-1097],[1026,-1148],[1170,-1172],[1276,-1196],
    [1335,-1240],[1348,-1309],[1335,-1385],[1346,-1420]],5.1,21)
  function cottage(x,z,a,i){
    const y=ground(x,z)+.45,w=12+i%4,d=12,h=6.43+2.807*(i%2)
    const color=i%3?0x3e614e:0x814634
    place(x,y,z,a)
    add(rock(w,4,d),0,-1.73,0,w+.12,3.98,d+.13,0xa18b69)
    add(wall,0,h/2,0,w,h,d,i%2?0xf9eac5:0xf2d5a5)
    add(i%3?H:G,0,h,0,w+1.17,2.52,d+1.35,i%3?0xa64c32:0x535b63)
    b(0,h,0,w+.99,.19,d+1.07,0x71412c)
    b(w*.31,h+1.71,-1.42,.82,3.33,.89,0x985e43)
    for(let face=0;face<4;face++){
      kit.offset(0,0,0,face*PI/2)
      const front=face%2?w*.5:d*.5
      for(let j=-1;j<=1;j++){
        for(let k=0;k<2+i%2;k++){
          const px=j*3.86,py=1.79+2.77*k
          if(!j&&!k&&!face){
            b(0,1.29,front+.042,1.97,2.6,.15,0x855634)
            b(0,2.74,front+.72,3,.18,1.71,color)
          }else{
            inlay(px,py,front+.031,1.41,1.87,color)
            inlay(px,py,front+.052,1.12,1.58,glass)
            b(px,py-.94,front+.091,1.61,.14,.29,0xdfc79c)
          }
        }
      }
      if(!face&&i%2){
        b(0,3.41,front+.64,9.71,.16,1.41,0x754533)
        b(0,4.42,front+1.31,9.71,.13,.13,color)
        for(let k=-13;k<=13;k++)b(k*.37,3.92,front+1.31,.079,1,.082,color)
      }
    }
    obstacle(x,z,w,d,y+h+2.52,a)
    perch(x,y+h+2.52,z)
    for(let j=-2;j<=2;j++){
      const u=x+cos(a)*j*4.68-sin(a)*14,v=z-sin(a)*j*4.68-cos(a)*14
      plant(u,v,5.79+sin(i+j))
    }
  }
  for(const [i,[x,z,a]] of [[440,-739,-2.16],[465,-817,-2.06],[502,-915,-2.38],[572,-952,-2.65],
    [632,-936,-2.96],[709,-940,-3],[781,-979,-2.82],[938,-1012,-2.59],[1006,-1063,-2.83],
    [1108,-1100,-2.99],[1268,-1127,-2.4],[1380,-1269,-1.44],[1402,-1373,-1.74]].entries())cottage(x,z,a,i)
  finish('Getxo • Camino de Las Arenas')
  path([[1346,-1420],[1367,-1462],[1394,-1501],[1452,-1533],[1509,-1561],[1580,-1604],
    [1649,-1663],[1708,-1714],[1759,-1798],[1786,-1850],[1805,-1907],
    [1834,-1990],[1841,-2064],[1827,-2115],[1781,-2179],[1754,-2258],[1731,-2304],[1702,-2348],[1697,-2354]],5.24,17)
  path([[1781,-2179],[1814,-2202],[1833,-2248],[1859,-2286],[1875,-2313],[1906,-2345],[1957,-2373],[2000,-2386]],3.82,14)
  path([[1452,-1533],[1512,-1502],[1561,-1511],[1629,-1556],[1701,-1574],[1816,-1638],
    [1925,-1727],[1959,-1839],[1971,-1924],[2006,-2019],[2011,-2134],[1979,-2230],[1960,-2302],[1957,-2373]],4.71,21)
  for(const [i,[x,z,a]] of [[1540,-1446,-2.98],[1657,-1491,-2.74],[1786,-1546,-2.74],[1869,-1609,-2.1],
    [1964,-1715,-1.67],[1992,-1828,-1.5],[2015,-1932,-1.52],[2043,-2028,-1.62],[2053,-2116,-1.47],
    [2024,-2221,-1.83],[1929,-2300,-1.64],[1988,-2336,-1.68],[1934,-2334,-2.36]].entries())cottage(x,z,a,i)
  finish('Getxo • Camino alto de Algorta')
  // Vary the grouping along each contour, leaving open grass between groves.
  function thicket(X,Z,n){
    for(let j=0;j<n;j++){
      const r=Math.sqrt(j)*5.24,t=j*2.39+X
      const x=X+r*sin(t),z=Z+r*cos(t)
      plant(x,z,7.93+2.26*cos(j+z),j%5===1)
      if(j%2){
        place(x,ground(x,z),z)
        add(S,1.45,.78,1.42,4.18,2.77,3.16,0x577742,z)
      }
    }
  }
  for(const [x,z,n] of [[1431,-1380,13],[1487,-1495,9],[1577,-1520,11],[1652,-1609,10],[1710,-1641,9],
    [1799,-1748,22],[1873,-1821,15],[1857,-1883,21],[1895,-1971,23],[1906,-2034,19],[1904,-2111,25],
    [1859,-2191,11],[1899,-2243,12],[1841,-2313,13]])thicket(x,z,n)
  // Layered ribs of dark stone exposed below the dunes. Keep the work
  // railway and the gentle central part of Ereaga free of boulders.
  const reef=new T.IcosahedronGeometry(.5)
  for(const [x,z] of [[1304,-1347],[1310,-1380],[1382,-1495],[1450,-1549],[1556,-1635],[1640,-1711],[1667,-2309],[1669,-2421],[1667,-2456],[1663,-2505]]){
    for(let i=0;i<31;i++){
      const u=x+cos(i*17)*16,v=z+sin(i*11)*17,y=ground(u,v)
      place(u,y*.67-.43,v,.34+.31*sin(i))
      add(reef,0,0,0,3.54+.69*sin(i),3.22+sin(i*6),8.51+2.49*sin(i),i%2?0x877761:0x716656,0,.26,.21)
    }
  }
  finish('Getxo • Bosques y arrecifes')

  // Lanes between the little stepped houses are intentionally narrow.
  for(const [x,z,Z] of [[1701,-2439,-2347],[1721,-2450,-2312],[1741,-2459,-2306],
    [1771.98,-2470,-2304],[1794,-2472,-2307],[1815,-2465,-2311]]){
    const width=x<1720?3.72:2.86
    if(x<=1772){
      const offset=x<1746?2.54:12
      path([[x,z],[x,-2380-offset]],width)
      path([[x,-2380+offset],[x,Z]],width)
    }else path([[x,z],[x,Z]],width)
  }
  path([[1772,-2380],[1794,-2380],[1815,-2380],[1854,-2397],[1898,-2410],[1945,-2432],[1983,-2458],[1996,-2464]],4.29)
  path([[1731,-2457],[1783,-2479],[1822,-2474],[1854,-2435],[1854,-2397],[1859,-2286]],3.62)
  path([[1701,-2347],[1722,-2312],[1760,-2303],[1815,-2308],[1859,-2286]],3.27)
  for(const [x,z,n] of [[1711,-2460,8],[1733,-2487,13],[1796,-2519,17],[1821,-2495,13],[1872,-2478,15],[1889,-2440,10],
    [1906,-2373,7],[1834,-2340,9],[1778,-2283,8],[1746,-2274,7],[1679,-2440,5],[1689,-2423,5]])thicket(x,z,n)
  // Orchard fences and pollarded fruit trees above the roofline.
  for(const [X,Z] of [[1832,-2422],[1832,-2456],[1874,-2373],[1897,-2480],[1938,-2463]]){
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)plant(X+6.6*i,Z+j*6.4,4.66+sin(j*3.1+i))
    for(const side of [-1,1])for(let i=-5;i<=5;i++){
      const x=X+i*1.94,z=Z+side*9.52
      place(x,ground(x,z),z)
      b(0,.39,0,.11,1.09,.12,0x6f4935)
      if(i<5){
        const rise=ground(x+1.94,z)-ground(x,z)
        for(const y of [.36,.81])b(.97,y+rise/2,0,hypot(1.94,rise),.099,.075,0x996c42,0,atan2(rise,1.94))
      }
    }
  }
  // Continue the road on both sides of the raised square, leaving an
  // open approach to the church and a separate lane behind the town hall.
  path([[1983,-2458],[1994,-2497],[2017,-2498],[2088,-2498],[2120,-2495],[2122,-2431],[2103,-2428],[2024,-2428],[1992,-2432],[1983,-2458]],4.86)
  path([[1992,-2432],[1987,-2407],[2000,-2386],[2065,-2395],[2122,-2431]],4.41,12)
  path([[1922,-2514],[1973,-2511],[1994,-2497],[2011,-2544],[2132,-2551],[2120,-2495]],4.46,14)
  for(const [i,[x,z,a]] of [[2017,-2414,-3.02],[2035,-2412,-3.1],[2055,-2410,3.04],[2077,-2411,3.12],
    [2095,-2413,-3.11],[2019,-2514,.11],[2039,-2515,-.05],[2061,-2516,.12],[2083,-2516,-.1],[2107,-2516,.06],
    [2136,-2480,-1.47],[2138,-2461,-1.53],[2137,-2439,-1.72],[2137,-2418,-1.86],
    [1974,-2495,1.66],[1963,-2470,2.1],[1938,-2455,2.19],[1948,-2411,-.38],[1970,-2420,-.52],
    [1869,-2429,2.02],[1889,-2432,1.97],[1916,-2445,2.11]].entries())cottage(x,z,a,i)
  for(const [x,z,n] of [[1928,-2539,13],[1968,-2534,8],[2071,-2570,13],[2149,-2513,15],
    [2176,-2429,17],[2057,-2373,14],[1927,-2402,5],[1881,-2381,7],[1847,-2370,5]])thicket(x,z,n)
  // Low retaining walls along the uphill path just past the lamp.
  for(const sign of [-1,1])for(let i=0;i<15;i++){
    const x=1827+i*1.71+sign*1.17,z=-2385.23-.747*i+sign*2.7
    const y=ground(x,z)
    place(x,y,z,-1.159)
    add(rock(.43,1.2,2),0,.12,0,.47,1.31,1.91,0xad977a)
    b(0,.84,0,.54,.16,1.94,0xdfc79e)
    if(i%3===0)plant(x+sign*2.1,z+sign*5,5.63+cos(i),true)
  }
  finish('Algorta • Casas de San Nicolás')
  // Lamps stay attached to the same contact surface as the gull.
  const walk=walkingSurface(paving.finish(),ground)
  for(const [x,z] of [[1671,-2395],[1694,-2353],[1748,-2390],[1748,-2370],[1774,-2378],[1796,-2382],[1856,-2400]]){
    const y=x<1700?2.86:x<1770?9.53:walk(x,z)
    place(x,y,z)
    cylinder(0,.46,0,.31,.92,0x343936)
    cylinder(0,2.09,0,.129,2.98,0x343936)
    b(0,3.55,0,.66,.106,.66,0x343936)
    b(0,3.94,0,.47,.74,.47,0xffd69a)
    for(const a of [-1,1])for(const v of [-1,1])b(.24*a,3.94,.24*v,.047,.76,.047,0x393b36)
    add(H,0,4.31,0,.79,.43,.79,0x3f4b47)
    ;(scene.userData.quayLights??=[]).push(new T.Vector3(x,y+3.94,z))
    perch(x,y+4.74,z)
  }
  finish('Algorta • Setos, frutales y faroles')
  return walk
}
