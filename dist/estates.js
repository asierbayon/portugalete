import {threshold} from './threshold.js'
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
  // Use a continuous curved soffit on each side of the entrance porch.
  // The side opening and the return veranda can both be seen from the chapel.
  const archShape=new T.Shape()
  archShape.moveTo(-.5,0)
  archShape.bezierCurveTo(-.42,1.28,.42,1.28,.5,0)
  archShape.lineTo(.5,1.23);archShape.lineTo(-.5,1.23);archShape.closePath()
  const head=new T.ExtrudeGeometry(archShape,{depth:1,curveSegments:15,bevelEnabled:false})
  const ivory=0xffedcd,shutter=0x453730
  const y=terrace(-239,-332,23.76,26,-east,.41)
  add(wall,0,6.88,0,20,13.76,18,0xf9e5c3)
  for(const s of [-1,1])for(const t of [-1,1]){
    for(let k=0;k<17;k++)b(9.78*s,.47+k*.8,8.76*t,k%2?.63:.94,.76,.71,0xd8bc95)
  }
  for(let f=0;f<4;f++){
    offset(0,0,0,f*east)
    const v=f%2?10.04:9.04
    for(let i=-1;i<=1;i++){
      const u=i*(f%2?5.58:6.31)
      for(const h of [2.39,7.22,11.51]){
        if(!i&&h<3&&f%2===0){
          opening(0,.12,v,2.56,3.95,wood)
          continue
        }
        const high=h>10,wide=h>3&&f===0
        const span=wide?2.26:1.46,height=high?2.55:3.12
        b(u,h,v,span+.46,height+.43,.189,ivory)
        b(u,h,v+.095,span+.14,height+.1,.117,wood)
        inlay(u,h,v+.17,span,height,glass)
        b(u,h,v+.23,.091,height,.114,shutter)
        b(u,h+.44,v+.23,span,.09,.114,shutter)
        const closed=(i===1&&f===0)||f%2&&i!==0
        for(const s of [-1,1]){
          const size=closed?span*.49:.57
          const x=u+s*(closed?span*.25:span/2+.35)
          b(x,h,v+.31,size,height+.08,.122,shutter)
          for(let k=-1;k<=1;k++)b(x,h+k*height*.326,v+.38,size-.13,height*.27,.043,0x534334)
        }
        b(u,h-height/2-.12,v+.21,span+.6,.19,.46,cream)
        if(!high){
          rail(u,h-height/2,v+.59,span+.39)
          b(u,h-height/2-.09,v+.37,span+.54,.15,.69,stone)
        }
      }
    }
    for(let i=-11;i<=11;i++){
      const u=i*(f%2?.886:.975)
      b(u,13.57,v+.67,.23,.33,1.93,wood)
      b(u,13.36,v+.31,.19,.22,1.35,wood,0,0,-.43)
    }
  }
  offset(0,0,0)
  // Carved shield below the upper centre window, visible in the old print.
  b(0,9.06,9.17,1.21,1.55,.28,stone)
  add(ball,0,8.9,9.34,1.05,1.22,.24,base)
  for(const s of [-1,1]){
    b(s*.38,8.91,9.5,.13,1.06,.16,cream,0,-s*.21)
    add(ball,s*.58,9.57,9.42,.37,.28,.25,cream)
  }
  b(0,9.49,9.45,1.1,.17,.22,cream)
  b(0,13.86,0,23.61,.28,21.64,wood)
  add(pyramid,0,15.86,0,23.94,3.82,21.96,0x844735)
  // Entrance arcade, with open arches in the returns as well as the front.
  const spacing=3.75
  b(0,4.74,11.18,12.96,.38,5.28,ivory)
  b(0,4.98,11.18,13.24,.18,5.53,wood)
  rail(0,5.08,13.71,12.75)
  for(let j=0;j<=3;j++){
    const u=(j-1.5)*spacing
    b(u,1.71,13.04,.81,3.53,.83,ivory)
    b(u,.36,13.04,.94,.62,.97,stone)
    b(u,3.32,13.04,.99,.19,1,stone)
    if(j!==3)add(head,u+spacing/2,3.46,12.63,spacing,1,.82,ivory)
  }
  for(const s of [-1,1]){
    add(head,s*5.625-.41,3.46,11.02,4.03,1,.82,ivory,east)
    offset(s*6.19,0,11.23,s*east)
    rail(0,5.08,0,4.92)
  }
  // Shaded timber veranda with cross-braced panels on the chapel side.
  offset(0,0,0,east)
  add(rock(16,6,4),0,-2.92,11.08,15.88,5.92,3.49,base)
  b(0,.01,11.08,16,.29,3.62,stone)
  b(0,4.64,11.32,16.34,.28,3.79,wood)
  b(0,4.86,11.32,16.53,.18,3.89,ivory)
  for(let i=-3;i<=3;i++){
    const x=i*2.49
    b(x,2.22,12.47,.18,4.5,.18,shutter)
    for(const s of [-1,1])b(x+s*.34,4.01,12.47,.13,1,.14,wood,0,-s*.82)
    if(i===3||i===0)continue
    b(x+1.245,1.06,12.47,2.49,.11,.13,wood)
    for(const s of [-1,1])b(x+1.245,.6,12.47,2.58,.092,.11,wood,0,s*.35)
  }
  // Six columns support the river-facing balcony.
  offset(0,0,0,PI)
  b(0,4.66,11,19.49,.41,4.43,cream)
  rail(0,4.87,13,19.12)
  for(let j=0;j<6;j++){
    const u=(j-2.5)*3.61
    cylinder(u,2.21,12.36,.51,4.49,cream)
    for(const h of [.35,4.22])b(u,h,12.36,.81,.55,.91,stone)
  }
  obstacle(-239,-331,28,26,y+5.9)
  obstacle(-239,-332,21.64,23.61,y+17.83)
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
  for(const s of [-1,1])for(let i=0;i<6;i++)grove(-308+i*8,-332+s*5,1,1,1,8+i*.71,true)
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
      if(i===2&&j===0){
        const sill=Math.max(2.88,threshold(ground,-399,-556,-east,x,z,1.29)-home)
        opening(x,sill,z,2.04,6.26-sill,wood)
      }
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
  // Cortés, beach view towards Santurtzi, 1896. The tall corner has one
  // opening per face above a glazed return. The long wing is one storey.
  const maz=terrace(-302,-667,29,13.7,east,1.39)
  add(wall,-3,2.3,-.62,20,4.6,8.69,white)
  add(H,-3,4.66,-.62,9.1,.78,20.62,tile,east)
  for(const s of [-1,1]){
    offset(-2.3,0,-.62,s>0?0:PI)
    b(0,4.59,4.36,15.92,.27,.37,cream)
    for(let j=-1;j<=1;j++){
      b(j*4.7,2.1,4.36,1.65,3.2,.13,wood)
      inlay(j*4.7,2.1,4.45,1.34,2.93,glass)
      b(j*4.7,3.84,4.42,2.03,.17,.25,plaster)
    }
  }
  offset(-11.02,0,0)
  add(wall,0,2.57,0,5.42,5.14,8.96,plaster)
  add(pyramid,0,6.77,0,6.16,3.34,9.57,tile)
  finial(0,8.36,0)
  sash(0,2.37,4.5,1.37,2.74)
  offset(9.11,0,0)
  add(wall,0,2.29,0,8.28,4.58,9.41,plaster)
  add(wall,0,7.39,0,8.28,5.62,9.41,0xb65a3f)
  for(const h of [4.53,9.89,10.21])b(0,h,0,8.78,.23,9.93,cream)
  // Taper then flare at the break in the four-sided roof, as in the print.
  const profile=[[4.49,10.34],[3.55,12.62],[3.87,12.71],[2.62,13.29],[1.08,14.63],[.34,15.86],[.09,16.38]]
  const bellRoof=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r*Math.SQRT2,y)),4,PI/4)
  add(bellRoof,0,0,0,1,1,1.11,0xa74427)
  finial(0,16.3,0)
  b(-3.52,10.94,-3.66,.79,3.51,.89,plaster)
  b(-3.52,12.73,-3.66,1.04,.26,1.12,wood)
  for(let i=0;i<4;i++){
    offset(9.11,0,0,i*east)
    const v=i%2?4.18:4.73,w=i%2?4.5:3.92
    b(0,7.02,v,2.07,3.95,.18,wood)
    inlay(0,7.03,v+.127,1.69,3.64,glass)
    b(0,7.03,v+.172,.09,3.64,.12,wood)
    b(0,9.24,v+.18,2.71,.24,.48,stone)
    rail(0,4.99,v+.28,2.13)
    for(const s of [-1,1]){
      b(w*s,7.31,v,.41,5.04,.34,stone)
      b(w*s,7.38,v+.19,.16,4.96,.096,cream)
      b(w*s,9.69,v,.7,.37,.53,cream)
      b(s*2.84,10.79,v-.27,.3,.86,.33,stone)
    }
    if(i<2){
      b(0,11.44,v-.48,1.54,1.97,.99,cream)
      opening(0,10.66,v+.06,1.15,1.63,wood)
      add(G,0,12.39,v-.5,2.03,.91,1.57,tile)
    }
  }
  // Three arched lights on the short side and a run of five on the return.
  function gallery(n,pitch){
    const width=n*pitch
    b(0,2.47,0,width,4.59,.17,0x483a30)
    for(let i=0;i<n;i++){
      const u=(i-(n-1)/2)*pitch
      inlay(u,2.52,.111,pitch-.17,2.16,glass)
      b(u,.88,.11,pitch-.19,.91,.11,0x956247)
      b(u,2.53,.18,.063,2.27,.056,cream)
      for(let j=0;j<9;j++){
        const a=(j+.5)*PI/9
        b(u+cos(a)*pitch*.47,3.61+sin(a)*.77,.16,pitch*.19,.09,.12,cream,0,a-east)
      }
    }
    for(let i=0;i<=n;i++)b((i-n/2)*pitch,2.47,.13,.125,4.48,.2,cream)
    for(const h of [.34,1.4,3.64,4.58])b(0,h,.21,width+.31,.16,.29,cream)
  }
  offset(9.11,0,5.73)
  gallery(5,1.66)
  for(const s of [-1,1]){
    offset(9.11+s*4.18,0,3.34,s*east)
    gallery(3,1.59)
  }
  offset(9.11,0,5.1)
  b(0,4.82,0,9.01,.24,2.23,wood)
  b(0,2.41,0,8.21,4.81,1.11,wood)
  obstacle(-302,-667,14,29,maz+9.93)
  obstacle(-302,-676,12.8,9.1,maz+17.9)
  grove(-308,-640,5,13,9,11)
  grove(-331,-669,10,21,16,12)
  grove(-306,-641,4,5,5,7.2)
  // The wall shields the lower wing in the 1896 view.
  for(let j=0;j<19;j++){
    const z=-646.2-j*1.85,x=-294.26-.043*j,h=maz+.98-ground(x,z)
    place(x,maz+.98,z)
    add(rock(.8,6,2),0,-h/2-.63,0,.84,h+1.26,1.86,base)
    b(0,0,0,1,.21,1.87,stone)
  }
  border([[-294,-647],[-288,-631],[-283,-616]])
  border([[-295,-680],[-302,-686],[-316,-698]])
  // Small double-door gabled building visible downhill at the left edge.
  const shed=terrace(-269,-627,5.77,8.36,.91,.22)
  // The bank falls a metre across the pair of doors.
  for(let i=0;i<6;i++)b(0,-.68-i*.17,4.54+i*.34,4.35,1.12,.34,stone)
  add(wall,0,1.79,0,5.3,3.58,7.93,white)
  add(G,0,3.58,0,6.07,1.95,8.68,tile)
  for(const s of [-1,1]){
    b(s*1.13,1.49,4,1.49,3,.18,wood)
    b(s*1.13,1.53,4.13,.061,2.93,.091,iron)
  }
  const endPanel=new T.BufferGeometry()
  endPanel.setAttribute('position',new T.Float32BufferAttribute([-2.84,3.55,0,2.84,3.55,0,0,5.38,0],3))
  endPanel.computeVertexNormals()
  for(const s of [-1,1]){
    add(endPanel,0,0,s*4.38,1,1,1,white,s===1?0:PI)
    b(s*1.53,4.53,4.44,3.63,.18,.18,cream,0,-s*.57)
    b(s*1.23,1.64,4.15,.073,2.72,.11,iron)
    b(s*1.13,1.62,4.16,1.55,.076,.11,iron)
  }
  b(0,4.13,4.43,.73,.85,.11,wood)
  obstacle(-269,-627,6.07,8.68,shed+5.57,.91)
  finish()
}
