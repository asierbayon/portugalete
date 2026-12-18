import * as T from './three.js'

// Lexarza, the former Martínez de las Rivas gardens and the Peñota road.
// Coordinates anchor surviving structures. Private paths and elevations are
// approximations. See docs/portugalete-1900.md for the maps and photographs.
export function estates({ground,obstacle,place,offset,add,b,rock,wall,H,G,S,tree,cylinder,opening,inlay,glass,finish}){
  const {PI,sin,cos,hypot,atan2}=Math, east=PI/2
  const cream=0xffedcd, stone=0xd1b48a, base=0xa38b6e, plaster=0xe8d5b3,
    wood=0x5d4131, iron=0x383735, green=0x3d5647, tile=0x9b4931, slate=0x50505c
  let seed=1853
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pyramid=new T.ConeGeometry(.707,1,4).rotateY(PI/4)
  const spire=new T.ConeGeometry(.5,1,6)
  const drum=new T.CylinderGeometry(.5,.5,1,6)
  const ball=new T.SphereGeometry(.5,9,6)
  function terrace(x,z,w,d,a){
    let y=0
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
      y=Math.max(y,ground(x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)))
    y+=.22
    place(x,y,z,a)
    add(rock(w,7,d),0,-3.52,0,w,7,d,base)
    b(0,-.06,0,w+.35,.22,d+.35,stone)
    return y
  }
  function rail(x,y,z,width){
    const n=Math.ceil(width/.36)
    for(const v of [.08,.93])b(x,y+v,z,width,.068,.09,iron)
    for(let j=0;j<=n;j++)b(x+width*(j/n-.5),y+.5,z,.052,.92,.056,iron)
  }
  function sash(x,y,z,w,h,shutters=false){
    b(x,y,z,w+.41,h+.31,.22,stone)
    inlay(x,y,z+.125,w,h,glass)
    b(x,y,z+.17,.066,h,.078,cream)
    b(x,y+h*.18,z+.17,w,.072,.074,cream)
    b(x,y-h/2-.12,z+.093,w+.54,.22,.37,cream)
    if(shutters)for(const s of [-1,1])b(x+s*(w/2+.44),y,z+.087,.68,h+.06,.16,green)
  }
  function steps(x,y,z,w){
    const n=25
    for(let j=0;j<n;j++){
      const u=x+.34*j,h=y+(ground(x+.34*n,z)+.14-y)*j/n
      const rise=Math.max(.18,h-ground(u,z)+.34)
      place(u,h,z)
      b(0,-rise/2,0,.36,rise,w,stone)
      if(j%5===0)obstacle(u,z,1.7,w,h)
    }
  }
  // Boundary walls follow the grade. No building-sized collision volumes
  // for hedges, which would occlude the approaches on the flight chart.
  function border(points,hedge=false){
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[X,Z]=points[i],a=atan2(X-x,Z-z),l=hypot(X-x,Z-z)
      const n=Math.ceil(l/(hedge?1.6:2.3))
      for(let j=0;j<n;j++){
        const u=x+(X-x)*(j+.5)/n,v=z+(Z-z)*(j+.5)/n
        place(u,ground(u,v),v,a)
        if(hedge)add(S,0,.61,0,1.29,1.73+random()*.4,l/n+1,random()>.5?0x4a6630:0x546938)
        else{
          add(rock(.51,2,2),0,.54,0,.51,2.25,l/n+.025,0xab9477)
          b(0,1.69,0,.63,.19,l/n+.035,stone)
        }
      }
    }
  }
  function grove(x,z,rx,rz,count,h,slim=false){
    for(let i=0;i<count;i++){
      const a=2.4*i, r=Math.sqrt((i+.3)/count)
      const u=x+rx*r*cos(a),v=z+rz*r*sin(a)
      place(u,ground(u,v),v)
      tree(0,0,0,h*(.63+random()*.53),slim)
    }
  }
  function lodge(x,z,w,d,cover=tile){
    const y=terrace(x,z,w+1,d+1,east)
    add(wall,0,2.32,0,w,4.64,d,plaster)
    add(H,0,4.65,0,d+1.15,2.43,w+1.17,cover,east)
    for(let s of [-1,1])sash(w*.31*s,2.32,d/2+.05,1.13,1.85,true)
    opening(0,.08,d/2+.08,2.32,3.65,wood)
    b(w*.32,5.84,-1,.86,2.95,.82,cream)
    obstacle(x,z,d+1,w+1,y+7.3)
  }

  // Palacio de los Perros. Three axes, a deep eave with exposed woodwork,
  // three low arches on the landward façade and six river-facing columns.
  const y=terrace(-239,-332,23.8,26,-east)
  add(rock(20,13,18),0,6.41,0,20,12.82,18,plaster)
  for(const s of [-1,1])for(const t of [-1,1]){
    for(let k=0;k<14;k++)b(9.78*s,.47+k*.9,8.76*t,k%2?.66:.91,.86,.69,stone)
  }
  for(let f=0;f<4;f++){
    offset(0,0,0,f*east)
    const v=f%2?10.04:9.04
    for(let i=-1;i<=1;i++){
      const u=i*(f%2?5.5:6.71)
      for(const h of [2.33,6.74,10.74]){
        if(!i&&h<3&&f%2===0)opening(0,.12,v,2.55,3.72,wood)
        else sash(u,h,v,h>10?1.65:2.02,h>10?2.16:2.8,true)
      }
    }
    for(let i=-10;i<=10;i++)b(i*.92,12.73,v+.48,.21,.31,1.63,wood)
  }
  offset(0,0,0)
  b(0,12.97,0,23.25,.32,21.33,wood)
  add(pyramid,0,15.26,0,23.61,4.31,21.68,0x7a4936)
  for(const side of [-1,1]){
    offset(0,0,0,side<0?PI:0)
    const bays=side<0?5:3, span=side<0?18:10.3, width=span/bays
    b(0,4.48,11,span+1.43,.38,4.4,cream)
    rail(0,4.69,13,span+.99)
    for(let j=0;j<=bays;j++){
      const u=(j-bays/2)*width
      if(side<0)cylinder(u,1.82,12.36,.48,3.46,cream)
      else b(u,1.71,12.36,.69,3.38,.8,cream)
      for(const h of [.29,3.15])b(u,h,12.36,.82,.43,.95,stone)
      if(j===bays)continue
      for(let k=0;k<15;k++){
        const t=(k+.5)*PI/15
        const h=3.15+sin(t)*.91
        b(u+width*.5*(1+cos(t)),(4.36+h)/2,12.36,width*.113,4.36-h,.77,cream)
      }
    }
  }
  obstacle(-239,-332,26,24,y+4.7)
  obstacle(-239,-332,20,22,y+17.5)
  steps(-225.84,y,-332,10.4)
  for(const s of [-1,1]){
    for(let i=0;i<=5;i++){
      const x=-225.84+1.66*i,z=-332+5.39*s,h=y+(ground(-217.34,z)+.14-y)*i/5
      place(x,h,z)
      b(0,.4,0,.52,1.18,.52,stone)
      b(0,1,0,.63,.15,.63,cream)
      add(ball,0,1.28,0,.41,.41,.41,stone)
      if(i<5)b(.83,.54,0,2.01,.15,.21,stone,0,Math.atan2(ground(-217.34,z)+.14-y,8.3))
    }
    grove(-225,-332+s*12,2.9,4,4,3.3)
  }
  // Two seated stone hounds on the original entrance piers.
  for(const s of [-1,1]){
    const z=-332+s*3.94,x=-319
    place(x,ground(x,z),z,-east)
    add(rock(1.38,3.9,1.38),0,1.66,0,1.38,4.09,1.38,stone)
    for(const h of [.35,3.59,3.82])b(0,h,0,1.81,.25,1.81,cream)
    add(ball,0,4.57,0,.65,1.37,.86,base,0,0,.31)
    add(ball,0,5.24,.27,.61,.69,.65,base)
    add(ball,0,5.21,.63,.44,.32,.47,base)
    for(const j of [-1,1]){
      add(ball,j*.25,5.14,.21,.21,.46,.27,wood)
      cylinder(j*.19,4.36,.41,.15,.88,base)
      add(ball,j*.26,4.17,-.21,.38,.59,.77,base)
    }
    obstacle(x,z,1.8,1.8,ground(x,z)+5.62)
  }
  // Cecilio Goytia's chapel, opened in 1895. Original side entrance
  // and bell gable, before the twentieth-century parish additions.
  const chapelY=terrace(-267,-298,22.4,9.54,east)
  add(wall,0,3.84,0,21.72,7.68,8.83,0xd69c76)
  add(G,0,7.69,0,9.69,2.89,22.56,slate,east)
  for(const s of [-1,1]){
    offset(0,0,0,s===1?0:PI)
    for(let i=-2;i<=2;i++){
      const x=i*4.17
      const gate=s===1&&i===2
      opening(x,gate?.12:2.34,4.48,gate?2.57:1.68,gate?5.39:4.19,gate?wood:glass,!gate)
      for(const j of [-1,1])b(x+j*(gate?.72:.47),gate?5.37:6.47,4.63,.154,gate?2.19:1.58,.18,cream,0,j*.76)
      b(x-2.07,3.74,4.65,.46,7.61,.76,stone)
      b(x-2.07,7.57,4.65,.57,.21,.85,cream)
    }
  }
  for(const s of [-1,1]){
    offset(0,0,0,s*east)
    opening(0,2.29,10.91,1.96,4.55,glass,true)
    for(const j of [-1,1])b(j*3.15,3.71,11.01,.6,7.42,.61,stone)
  }
  offset(8.34,0,4.47)
  add(G,0,7.39,-1.94,5.24,2.34,5.26,slate)
  for(const s of [-1,1])b(s*.81,9.49,0,.44,3.29,.8,cream)
  b(0,11.14,0,2.33,.44,.97,cream)
  cylinder(0,9.69,0,.83,.89,0x645537)
  cylinder(0,9.27,0,1.05,.21,wood)
  add(G,0,11.36,0,2.53,.89,1.31,slate)
  b(0,12.74,0,.14,1.57,.15,iron);b(0,12.92,0,1,.12,.15,iron)
  obstacle(-267,-298,10.73,23.1,chapelY+10.71)
  obstacle(-262.55,-306.34,3.8,3,chapelY+13.5)
  steps(-262,chapelY,-306.34,3.8)
  finish()

  // The two-storey hexagonal tea house described in the estate inventory.
  const teaY=terrace(-231,-272,8.6,8.6,east)
  add(drum,0,2.17,0,7.1,4.34,7.1,0xc5926a)
  add(drum,0,4.43,0,9.8,.28,9.8,wood)
  add(drum,0,6.39,0,5.77,3.83,5.77,0x78a093)
  for(let i=0;i<6;i++){
    offset(0,0,0,(i+.5)*PI/3)
    opening(0,.14,3.13,1.8,3.55,i===0?wood:glass)
    rail(0,4.55,4.02,4.56)
    cylinder(-2.3,6.35,4,.2,3.8,0x884431)
    sash(0,6.38,2.54,1.35,2.48)
  }
  offset(0,0,0)
  add(spire,0,9.04,0,11.8,1.82,11.8,green)
  add(ball,0,10.22,0,3.2,2.49,3.2,0x568379)
  add(spire,0,12.1,0,1.77,2.69,1.77,green)
  cylinder(0,13.28,0,.13,1.39,iron)
  obstacle(-231,-272,10,10,teaY+13.8)
  lodge(-297,-377,19,8.6)
  lodge(-302,-277,11,7)
  border([[-319,-336],[-317,-391],[-277,-409],[-223,-377],[-222,-338]])
  border([[-222,-326],[-220,-261],[-269,-242],[-316,-255],[-319,-328]])
  border([[-311,-340],[-290,-340],[-265,-351],[-255,-351]],true)
  border([[-311,-324],[-290,-324],[-269,-315],[-255,-315]],true)
  grove(-293,-356,15,10,9,13)
  grove(-281,-288,6,19,7,12,true)
  grove(-292,-261,14,7,8,8)
  grove(-261,-383,20,9,15,13)
  grove(-240,-363,13,6,5,12)
  grove(-240,-288,11,7,6,8)
  grove(-304,-300,6,12,4,11)
  for(const s of [-1,1])for(let i=0;i<7;i++)grove(-308+i*8,-332+s*5,1,1,1,8+i*.71,true)
  // Enclosed orchards and kitchen plots behind the shoreline gardens.
  // Keep the later castle and the villas on the west side out of this view.
  border([[-316,-247],[-274,-233],[-215,-248],[-212,-186],[-253,-177],[-313,-193],[-316,-247]])
  border([[-309,-183],[-221,-161],[-221,-59],[-283,-40],[-306,-48],[-309,-183]],true)
  lodge(-294,-215,12,7.1,slate)
  lodge(-270,-68,10.4,7.4)
  grove(-243,-214,23,22,18,12)
  grove(-289,-145,13,24,12,14)
  grove(-240,-88,14,21,14,9)
  grove(-248,-149,19,7,8,10,true)
  for(let i=0;i<4;i++)for(let j=0;j<6;j++)grove(-295+6.4*i,-113+5.8*j,1,1,1,4.67)
  for(let i=0;i<5;i++)border([[-274-2*i,-191],[-272-2*i,-222]],true)
  finish()
}
