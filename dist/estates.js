import * as T from './three.js'

// Lexarza, the former Martínez de las Rivas gardens and the Peñota road.
// Coordinates anchor surviving structures. Private paths and elevations are
// approximations. See docs/portugalete-1900.md for the maps and photographs.
export function estates({ground,obstacle,place,offset,add,b,rock,wall,H,G,S,tree,cylinder,opening,inlay,glass,finish,paint,coat}){
  const {PI,sin,cos,hypot,atan2}=Math, east=PI/2
  const cream=0xffedcd, stone=0xd1b48a, base=0xa38b6e, plaster=0xe8d5b3,
    wood=0x5d4131, iron=0x383735, green=0x3d5647, tile=0x9b4931, slate=0x50505c
  let seed=1853
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pyramid=new T.ConeGeometry(.707,1,4).rotateY(PI/4)
  const spire=new T.ConeGeometry(.5,1,6)
  const drum=new T.CylinderGeometry(.5,.5,1,6)
  const ball=new T.SphereGeometry(.5,9,6)
  function terrace(x,z,w,d,a,cut=0){
    let y=0
    for(const u of [-w/2,w/2])for(const v of [-d/2,d/2])
      y=Math.max(y,ground(x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)))
    y+=.22-cut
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
      if(h<=4)add(S,0,h*.28,0,h*.76,h*(.61+random()*.3),h*.85,0x596c36,a)
      else tree(0,0,0,h*(.63+random()*.53),slim)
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
  border([[-311,-340],[-292,-340]],true)
  border([[-286,-342],[-265,-351],[-255,-351]],true)
  border([[-311,-324],[-292,-324]],true)
  border([[-286,-322],[-269,-315],[-255,-315]],true)
  grove(-302,-356,8,10,9,13)
  grove(-281,-288,6,19,7,12,true)
  grove(-292,-261,14,7,8,8)
  grove(-261,-383,20,9,15,13)
  grove(-240,-363,13,6,5,12)
  grove(-240,-288,11,7,6,8)
  grove(-304,-300,6,12,4,11)
  for(const s of [-1,1])for(let i=0;i<7;i++)grove(-308+i*8,-332+s*5,1,1,1,8+i*.71,true)
  // Enclosed orchards and kitchen plots behind the shoreline gardens.
  // Keep the later castle and the villas on the west side out of this view.
  // Leave openings at the carriage lane, ridge path and Epalza lane.
  border([[-214.4,-234.6],[-212,-186],[-253,-177],[-313,-193],[-316,-247],
    [-274,-233],[-215,-248],[-214.6,-239.4]])
  border([[-221,-112.8],[-221,-59],[-283,-40],[-306,-48],[-306.16,-55]],true)
  border([[-306.3,-61],[-309,-183],[-221,-161],[-221,-118.3]],true)
  lodge(-294,-215,12,7.1,slate)
  lodge(-270,-68,10.4,7.4)
  grove(-241,-205,20,13,18,12)
  grove(-289,-145,13,24,12,14)
  grove(-240,-84,12,18,14,9)
  grove(-248,-149,19,7,8,10,true)
  for(let i=0;i<4;i++)for(let j=0;j<6;j++)grove(-295+6.4*i,-113+5.8*j,1,1,1,4.67)
  for(let i=0;i<5;i++){
    border([[-274-2*i,-191],[-272.6-2*i,-212]],true)
    border([[-272.25-2*i,-218],[-272-2*i,-222]],true)
  }
  finish()

  // Bailey's Miraflores, later Mugakoa. The c.1895 design and two later
  // photographs guide the two polygonal bays, high basement and mansard.
  const bevel=new T.CylinderGeometry(.5412,.5412,1,8).rotateY(PI/8)
  const cap=new T.CylinderGeometry(.333,.5412,1,8).rotateY(PI/8)
  const mansard=new T.CylinderGeometry(.548,.7071,1,4).rotateY(PI/4)
  const white=0xf8efde, trim=0xfff6e5, lead=0x666573, zinc=0x958f83
  const scales=paint(256,(r,g)=>{
    for(let i=0;i<16;i++)for(let j=-1;j<12;j++){
      const x=j*22+(i%2)*11
      r(x,i*16,22,16,g(132))
      r(x+1,i*16,21,14,g(187+random()*60))
      r(x+1,i*16+13,21,1,g(248))
    }
  },22)
  const lower=coat(mansard.clone(),scales,19,1.21)
  const hood=coat(cap,scales,7,1.26)
  const upper=coat(new T.CylinderGeometry(.316,.7071,1,4).rotateY(PI/4),scales,17,1.63)
  const turret=coat(pyramid.clone(),scales,6,1.28)
  // The lower floor follows the slope. Its windows face the garden.
  // No terraced podium or monumental front stair appears in either view.
  const home=ground(-390,-556)-.46
  place(-399,home,-556,east)
  function finial(x,y,z){
    cylinder(x,y+.75,z,.056,1.55,iron)
    for(const [v,d] of [[.07,.24],[.36,.16],[.76,.14],[1.2,.086]])
      add(ball,x,y+v,z,d,d*1.5,d,iron)
    b(x,y+.65,z,.54,.039,.045,iron)
  }
  function dormer(x,z){
    // A shallow pediment on a full-height stone surround, proud of the slate.
    b(x,12.59,z-.75,1.46,2.17,1.53,white)
    b(x,12.64,z+.052,1.13,1.91,.088,wood)
    inlay(x,12.64,z+.112,.95,1.78,glass)
    b(x,12.64,z+.16,.063,1.84,.079,white)
    for(const s of [-1,1]){
      b(x+s*.66,12.65,z+.14,.17,1.98,.23,trim)
      b(x+s*.48,13.98,z+.12,1.17,.16,.34,trim,0,-s*.59)
    }
    add(G,x,13.61,z-.58,1.98,.68,1.35,white)
    b(x,13.63,z+.15,1.83,.16,.28,trim)
    b(x,11.64,z+.1,1.82,.17,.41,trim)
  }
  function french(x,h,z,shut=false,tall=false){
    const y=h-(tall?.27:0),height=tall?3.23:2.69
    b(x,y,z,1.93,height+.45,.23,trim)
    b(x,y,z+.12,1.56,height,.071,0x392b28)
    if(shut){
      for(const s of [-1,1]){
        b(x+s*.37,y,z+.181,.69,height-.086,.079,0x533831)
        for(let i=-1;i<=1;i++)b(x+s*.37,y+i*.83,z+.228,.52,.69,.036,0x6c4c41)
      }
    }else{
      inlay(x,y,z+.18,1.37,height-.15,glass)
      b(x,y,z+.23,.078,height,.062,wood)
      b(x,y+.73,z+.22,1.46,.094,.081,wood)
    }
    b(x,h+1.49,z+.094,2.08,.16,.31,trim)
    b(x,h+1.57,z+.17,.34,.28,.22,white)
    b(x,y-height*.5-.11,z+.11,2.03,.18,.44,trim)
  }
  function cellar(x,z){
    b(x,1.36,z,.83,1.16,.15,0x392c26)
    inlay(x,1.36,z+.095,.64,1,glass)
    b(x,1.36,z+.14,.07,1.11,.052,wood)
  }
  function course(h,w,d){
    b(0,h,0,w+.24,.35,d+.24,white)
    b(0,h+.18,0,w+.51,.13,d+.51,trim)
    b(0,h-.26,0,w+.32,.11,d+.32,trim)
  }
  add(rock(17,5,13),0,.24,0,17,5,13,0xded2bd)
  add(wall,0,7,0,17,8.67,13,white)
  for(const h of [2.75,7,11.25])course(h,17,13)
  for(let i=0;i<4;i++){
    offset(0,0,0,i*east)
    const z=i%2?8.53:6.53
    for(let j=-1;j<=1;j++){
      const x=j*(i%2?3.82:5.45)
      if(!i&&j)continue
      if(i===2&&j===0)opening(x,2.88,z,2.04,3.38,wood)
      else french(x,4.99,z,!i||j===-1)
      french(x,9.16,z,!i||j===1)
      cellar(x,z)
      if(i||!j)dormer(x,z+.13)
    }
    for(let j=-8;j<=8;j++)b(j*(i%2?.75:1),10.93,z+.12,.17,.44,.42,trim)
  }
  offset(0,0,0)
  add(lower,0,13.05,0,18.12,3.24,14.27,lead)
  add(upper,0,15.57,0,14.19,1.84,11.25,lead)
  b(0,14.69,0,14.32,.11,11.36,zinc)
  b(0,16.51,0,6.46,.13,5.09,zinc)
  for(const s of [-1,1]){
    for(const k of [-1,1]){
      finial(s*3.16,16.55,k*2.5)
      for(const [y,x,z,u,v,rise] of [[13.05,8.98,7.07,7.02,5.55,3.21],[15.6,7.04,5.57,3.15,2.5,1.87]]){
        const run=hypot(x-u,z-v)
        b(s*(x+u)/2,y,k*(z+v)/2,.1,.105,hypot(run,rise),zinc,atan2(s*(x-u),k*(z-v)),0,atan2(rise,run))
      }
    }
    b(s*4.76,15.67,-1.81,.83,2.27,.98,white)
    b(s*4.76,16.83,-1.81,1.14,.19,1.23,zinc)
    b(s*4.76,17.06,-1.81,.87,.25,.97,iron)
  }
  // The left bay has a flat roof terrace. Only the other bay has a
  // mansard and small balcony above an enclosed oriel on twin piers.
  for(const sign of [-1,1]){
    const x=sign*5.76
    offset(x,0,6.05)
    add(bevel,0,.2,0,5.78,5.04,5.78,0xded2bd)
    add(bevel,0,7,0,5.78,8.51,5.78,white)
    for(const h of [2.75,7,11.25]){
      add(bevel,0,h,0,6.04,.42,6.04,white)
      add(bevel,0,h+.22,0,6.29,.16,6.29,trim)
    }
    if(sign===1){
      add(hood,0,13.05,0,6.41,3.23,6.41,lead)
      add(bevel,0,14.69,0,4,.14,4,zinc)
      add(spire,0,15.28,0,4.47,1.12,4.47,lead)
      finial(0,15.8,0)
      dormer(0,2.79)
    }
    for(let j=-2;j<=2;j++){
      const a=j*PI/4
      offset(x+2.916*sin(a),0,6.05+2.916*cos(a),a)
      cellar(0,0)
      const oriel=!j&&sign===1
      french(0,9.16,0,!oriel,oriel)
      if(!oriel)french(0,4.99,0,sign<0||j<0)
      if(sign<0)b(0,11.72,0,2.51,.47,.36,white)
      for(const i of [-1,0,1])b(i*.77,10.88,.13,.18,.44,.45,trim)
      if(j!==-2){
        for(let i=0;i<16;i++)b(1.09,3.16+i*.49,.034,.19,.45,.17,trim)
      }
      if(oriel){
        for(const s of [-1,1]){
          b(s*1.04,1.05,1.28,.45,3.42,.48,white)
          b(s*1.04,.59,1.28,.61,1.31,.64,0xcabda5)
          b(s*1.04,2.61,1.28,.63,.29,.67,trim)
          b(s*1.04,4.98,.75,.16,4.01,1.61,white)
          b(s*1.14,4.98,.88,.1,2.67,1.22,glass)
          b(s*1.23,7.68,.84,.065,1,1.68,iron)
        }
        b(0,2.88,.83,2.64,.36,1.8,trim)
        b(0,4.93,1.51,2.32,3.85,.22,white)
        inlay(0,5.12,1.66,1.95,2.65,glass)
        b(0,5.82,1.74,2.03,.1,.11,wood)
        b(0,6.99,.91,2.74,.26,1.99,trim)
        rail(0,7.14,1.82,2.52)
      }
    }
  }
  offset(7.71,0,-6.27)
  add(wall,0,5.4,0,4.54,14.28,4.84,white)
  course(12.32,4.61,4.91)
  add(turret,0,15.18,0,5.55,5.35,5.71,lead)
  finial(0,17.87,0)
  offset(10,0,-6.27,east)
  for(const h of [5,9.09])french(0,h,0,true)
  obstacle(-398,-556,19.7,21,home+11.84)
  obstacle(-399,-556,17.1,18.3,home+17.5)
  obstacle(-405.27,-563.71,5.55,5.71,home+19.44)
  for(const s of [-1,1]){
    border([[-381,-556+s*3],[-376,-556+s*4],[-374,-556+s*13]],true)
    grove(-396,-556+13*s,3.18,1.47,7,2.14)
  }
  // Gravel approach and specimen trees in the garden photograph.
  for(const [x,z,h] of [[-385,-553,4.25],[-378,-540,4.8],[-386,-568,5.7]]){
    place(x,ground(x,z),z)
    tree(0,0,0,h)
  }
  for(const s of [-1,1])for(let i=0;i<8;i++){
    const u=-381-i*1.13,v=-556-i*.79+s*2.24
    place(u,ground(u,v),v)
    add(S,0,.42,0,1.74,1.33+random()*.23,1.45,0x63793e,i)
  }
  place(-378,ground(-378,-572),-572)
  cylinder(0,3.21,0,.65,6.72,wood)
  for(let i=0;i<21;i++){
    offset(0,6.23,0,i*2.4)
    const a=i*.078-.42,r=1.92*cos(a)
    add(S,0,1.92*sin(a),r,1.18,.62,4.72,i%2?0x4e672b:0x364a23,0,0,-a)
    add(S,0,3.69*sin(a)-.64,2*r,.78,.37,2.25,0x52682d,0,0,.84-a)
  }
  lodge(-425,-606,18,8)
  lodge(-370,-498,9,7,slate)
  border([[-335,-557],[-352,-626],[-411,-645],[-451,-596],[-448,-491],[-353,-475],[-337,-547]])
  for(const s of [-1,1]){
    grove(-382,-556+38*s,9,12,5,10,true)
    grove(-413,-556+25*s,17,10,6,12)
    border([[-338,-552+4*s],[-352,-554+6*s],[-362,-556+14*s],[-374,-556+14*s]],true)
    for(let i=0;i<3;i++){
      const x=-365+(i-1)*5,z=-556+s*(8-Math.abs(i-1))
      place(x,ground(x,z),z,s<0?0:PI)
      b(0,.55,0,2.26,.13,.59,wood)
      for(const j of [-1,1]){
        b(j*.91,.53,-.25,.14,1.3,.14,wood)
        b(j*.91,.23,.16,.12,.49,.13,wood)
      }
      b(0,1,-.25,2.17,.28,.11,wood)
    }
  }
  grove(-428,-534,11,28,16,14)
  grove(-399,-625,18,6,7,8)
  grove(-361,-594,6,14,7,8)
  grove(-297,-467,15,37,19,10.2)
  grove(-323,-444,6,13,9,11,true)
  grove(-318,-562,7,27,9,8.5)
  border([[-336,-476],[-324,-523],[-301,-528],[-286,-515]],true)
  grove(-279,-432,9,9,6,8)
  grove(-251,-396,9,7,4,9)
  finish()

  // Chalet de Mazas (1882), beyond the Peñota stream on the Santurtzi side.
  // The shoreline plan inset shows a low white wing and a red corner tower.
  const maz=terrace(-302,-667,28,13,east)
  add(wall,0,2.87,0,25,5.74,9.6,white)
  add(H,0,5.82,0,10.91,2.15,26.52,tile,east)
  for(let s of [-1,1]){
    offset(0,0,0,s>0?0:PI)
    for(let j=-2;j<=2;j++)sash(j*3.48,3.17,4.88,1.29,2.89)
  }
  offset(-10,0,0)
  add(wall,0,3.65,0,6.03,7.3,10.81,plaster)
  add(pyramid,0,9.37,0,7.38,4.28,11.91,tile)
  sash(0,4.93,5.45,1.4,2.71)
  offset(9,0,0)
  add(rock(8,6,11),0,3.07,0,8,6.14,11,plaster)
  b(0,9.51,0,8,6.85,11,0xbd6040)
  for(let h of [5.69,6.19,12.41,12.87])b(0,h,0,8.74,.28,11.73,cream)
  add(mansard,0,14.43,0,8.93,3.07,11.82,tile)
  add(pyramid,0,17.22,0,7.5,2.79,9.58,tile)
  for(let i=0;i<4;i++){
    offset(9,0,0,i*east)
    const v=i%2?4.05:5.55
    for(let j of [-1,1]){
      sash(j*1.69,9.23,v,1.53,3.23)
      opening(j*1.69,.43,v,1.71,3.47,wood)
      b(j*(i%2?5.25:3.75),9.42,v,.46,6.29,.26,stone)
    }
    b(0,7.11,v+.55,5.78,.28,1.42,cream)
    rail(0,7.23,v+1.18,5.57)
  }
  for(const s of [-1,1]){
    offset(9,0,0,s<0?PI:0)
    b(0,14.27,5.02,1.87,2.3,1.13,plaster)
    opening(0,13.19,5.61,1.21,1.93,wood)
    add(G,0,15.39,5.1,2.17,.81,1.53,tile)
    for(const k of [-1,1]){
      b(k*3.96,14.57,5.14,.21,3.26,.28,cream,0,k*.31,-.41)
      cylinder(k*3.94,13.49,5.53,.16,1.49,iron)
      add(ball,k*3.94,14.11,5.53,.34,.34,.34,iron)
    }
  }
  obstacle(-302,-667,13,28,maz+11.82)
  obstacle(-302,-676,13,9,maz+18.63)
  grove(-308,-640,5,13,9,11)
  grove(-331,-669,10,21,16,12)
  border([[-281,-623],[-290,-660],[-299,-691],[-316,-698]])
  finish()
}
