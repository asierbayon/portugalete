import * as T from './three.js'
import {bathingDeck,loLiso} from './lo-liso.js'
import {docke} from './docke.js'
import {quayLevel,shoreline,portPoint as at,portYaw} from './santurce-plan.js'
import {waterfront} from './santurce-streets.js'
const {hypot,atan2,cos,sin,PI}=Math
const lip=quayLevel+.178
// From the head of the slipway to its submerged foot. Boats can be drawn
// up at the top, while the bottom steps in and out of the tide.
export const slipHeight=v=>lip-v*(lip+.19)/29.5
export const mole=[
  [39,0,45.6,0],[39,12,45.6,12],[39,23,45.6,23],
  [38.5,29,44.9,30.6],[36.7,33,42.1,36.6],
  [33,36.5,36.8,41.7],[27.5,39,29.2,45.06],[20,40.22,20.4,46.5],[12,40.6,12,46.86]
].map(([u,v,U,V])=>[...at(u,v),...at(U,V)])
export const lamp=at(14.1,45.41)
export function santurceQuay(kit){
  const {scene,ground,obstacle,place,add,b,rock,cylinder,finish,cutStone,coat,tree}=kit
  const buff=0xdac5a2,stone=0xab9271,wet=0x605c42,wood=0x69412b,iron=0x343537
  const perches=scene.userData.perches
  const stoneBox=(x,y,z,w,h,d,c)=>add(rock(w,h,d),x,y,z,w,h,d,c)
  const ring=new T.TorusGeometry(.132,.027,5,12)
  function bollard(x,y,z){
    place(x,y,z)
    b(0,.041,0,.56,.11,.58,iron)
    cylinder(0,.31,0,.282,.53,iron)
    cylinder(0,.58,0,.449,.154,iron)
    for(const s of [-1,1])for(const k of [-1,1])cylinder(.207*s,.106,.21*k,.056,.072,stone)
    perches.push({x,y:y+.657,z})
    obstacle(x,z,.42,.42,y+.65)
  }
  // Limestone tide wall. Each reach follows a straight segment of the
  // bank, including the tall corner in front of the Murrieta façades.
  for(let i=1;i<waterfront.length;i++){
    const [x,z]=waterfront[i-1],[X,Z]=waterfront[i],dx=X-x,dz=Z-z
    const length=hypot(dx,dz),a=atan2(dx,dz),n=Math.ceil(length/3.1)
    place((X+x)/2,0,(Z+z)/2,a)
    for(let j=0;j<n;j++){
      const u=length*((j+.5)/n-.5),d=length/n
      stoneBox(.03,1.12,u,.86,4.47,d+.063,j%3?stone:0xb19b7b)
      stoneBox(0,.092,u,.95,1.19,d+.072,wet)
      b(.02,lip-.168,u,1.151,.334,d-.014,j%3?buff:0xc8b395)
      if(j%3===1){
        add(ring,-.48,2.42,u,1,1,1,iron,PI/2)
        b(-.463,2.56,u,.22,.088,.11,iron)
      }
    }
    if(length>11&&i>2&&i<11)bollard((X+x)/2+.71*cos(a),lip,(Z+z)/2-.71*sin(a))
  }
  // Short connecting skirts where the ends of the quay return to rock.
  for(const [start,end] of [[-1110,-1132],[-1360,-1395]]){
    for(let z=start;z>end;z--){
      const x=shoreline(z),X=shoreline(z-1),y=ground(x-.16,z)
      if(y<.08)continue
      place((x+X)/2,0,z-.5,atan2(X-x,-1))
      stoneBox(0,y/2-.55,0,.81,y+1,hypot(X-x,1)+.06,stone)
    }
  }
  // Use the very same deck triangles for walking and rendering, including
  // the tapered ramp and the opening between the two heads of the mole.
  const top=[],sides=[],texture=[],sideTexture=[]
  function face(a,b,c,d,wall=false){
    const p=wall?sides:top,uv=wall?sideTexture:texture
    const l=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/6
    for(const [v,u] of [[a,0],[b,l],[c,l],[a,0],[c,l],[d,0]]){
      p.push(...v)
      if(wall)uv.push(u,v[1]/4)
      else uv.push(v[0]/7,v[2]/6)
    }
  }
  const down=([x,,z])=>[x,-1.9,z]
  function strip(rows){
    let prev
    for(const [x,z,u,v,h] of rows){
      const a=[x,h,z],b=[u,h,v]
      if(prev){
        const [c,d]=prev
        face(c,a,b,d)
        face(c,a,down(a),down(c),true)
        face(b,d,down(d),down(b),true)
      }
      prev=[a,b]
    }
    const [a,b]=prev
    face(a,b,down(b),down(a),true)
  }
  strip(mole.map(row=>[...row,lip]))
  bathingDeck(strip)
  finish('Santurce • Muro de la ribera')
  docke(kit,strip)
  strip([0,10,20,29.5].map(v=>[...at(22.5,v),...at(39,v),slipHeight(v)]))
  const surface=new T.MeshLambertMaterial({map:cutStone.map,color:0xd4be9e,side:T.DoubleSide})
  for(const [positions,uv,name,walkway] of [[top,texture,'Rampa y muelle',true],[sides,sideTexture,'Escollera',false]]){
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.computeVertexNormals()
    const mat=surface.clone()
    if(!walkway)mat.color.setHex(stone)
    const mesh=new T.Mesh(g,mat)
    mesh.name='Santurce • '+name
    mesh.castShadow=!walkway;mesh.receiveShadow=true;mesh.userData.walkway=walkway
    scene.add(mesh)
  }
  for(let i=1;i<mole.length;i++){
    const [x,z,u,v]=mole[i-1],[X,Z,U,V]=mole[i]
    const dx=U-u,dz=V-v,length=hypot(dx,dz),a=atan2(dx,dz)
    place((u+U)/2,lip,(v+V)/2,a)
    const n=Math.ceil(length/3.6)
    for(let j=0;j<n;j++){
      const k=length*((j+.5)/n-.5)
      stoneBox(-.36,.227,k,.79,.73,length/n+.12,stone)
      b(-.36,.61,k,.91,.188,length/n+.059,buff)
    }
    obstacle((u+U)/2,(v+V)/2,.93,length,lip+.71,a)
    for(let j=1;j<length;j+=1.56)
      perches.push({x:u+dx*j/length-.36*cos(a),z:v+dz*j/length+.36*sin(a),y:lip+.71})
    if(i>1)bollard(x*.859+u*.141,lip,z*.859+v*.141)
    // Tide line along the harbour face, below the projecting coping.
    const L=hypot(X-x,Z-z)
    place((x+X)/2,0,(z+Z)/2,atan2(X-x,Z-z))
    if(i>1){
      stoneBox(.035,.05,0,.21,1.12,L+.21,wet)
      b(.04,lip-.176,0,.19,.33,L+.15,buff)
    }
  }
  // Ladder and oak rubbing posts on the sheltered face.
  for(const u of [13.53,17.1,21.5,25.8]){
    const v=40.26+(20-u)*(u<20?.048:.163)
    place(...xyz(u,0,v-.22),portYaw)
    b(0,1.38,0,.362,4.36,.34,wood)
    for(const y of [.75,2.9])b(0,y,0,.407,.169,.385,iron)
  }
  function xyz(u,y,v){
    const [x,z]=at(u,v)
    return [x,y,z]
  }
  place(...xyz(22.8,0,39.82),portYaw+PI-.16)
  for(const s of [-1,1]){
    b(s*.39,1.95,.27,.076,4.42,.08,iron)
    b(s*.39,4.1,-.15,.08,.077,.9,iron)
  }
  for(let k=0;k<14;k++)b(0,.21+.29*k,.27,.83,.069,.068,iron)
  // Wood-framed shelter for the harbour watch and an oil lantern.
  place(...xyz(41.37,lip,29.7),portYaw-PI/2+.17)
  b(0,.56,0,2.27,1.14,1.97,0xe4d6b8)
  b(0,1.63,0,2.11,1.24,1.84,0x56717b)
  for(let j=-2;j<=2;j++)for(const k of [-1,1])b(j*.54,1.71,k*.968,.089,1.24,.102,buff)
  for(const s of [-1,1])b(0,2.54,s*.61,2.81,.159,1.42,0x774636,0,0,s*.46)
  b(0,2.83,0,2.83,.16,.23,0x94523d)
  obstacle(...at(41.37,29.7),2.69,2.8,lip+2.93,portYaw+.17)
  place(lamp[0],lip,lamp[1])
  cylinder(0,2.81,0,.132,5.7,iron)
  cylinder(0,5.75,0,.59,.19,iron)
  cylinder(0,6.11,0,.42,.69,0xffdea3)
  cylinder(0,6.51,0,.63,.16,iron)
  perches.push({x:lamp[0],z:lamp[1],y:lip+6.59})
  obstacle(...lamp,.35,.35,lip+6.6)
  // An old gun barrel served as a bollard in Ángel Velasco's 1891 view.
  const cannon=at(12.91,41.74)
  place(cannon[0],lip,cannon[1])
  b(0,.104,0,.93,.218,.83,stone)
  for(const [y,w,h] of [[.26,.57,.165],[.68,.422,.885],[.52,.48,.081],[.94,.482,.09],[1.12,.56,.18]])
    cylinder(0,y,0,w,h,iron)
  cylinder(0,1.215,0,.28,.018,0x191d19)
  for(let i=0;i<4;i++)cylinder(0,.35+i*.065,0,.509,.062,0xb18c5d)
  obstacle(...cannon,.54,.54,lip+1.23)
  perches.push({x:cannon[0],z:cannon[1],y:lip+1.23})
  // Pollarded plane trees line the walk above the reefs.
  for(const [x,z] of [[-622,-1159],[-611,-1154],[-601,-1149],[-590,-1144],
    [-658.6,-1212.1],[-679,-1236],[-675,-1256],[-650,-1273.8],[-616,-1318],[-606,-1315]]){
    place(x,ground(x,z),z)
    tree(0,0,0,5.25+.62*sin(z))
    obstacle(x,z,1.7,1.7,ground(x,z)+5.48)
  }
  finish('Santurce • Muelle viejo')

  // Parallel beds of tilted, wave-worn rock, interrupted by the boat channel.
  const reef=coat(new T.DodecahedronGeometry(.5),cutStone,4,2)
  let seed=963
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  for(let j=0;j<117;j++){
    const z0=-744-random()*911
    if(z0< -1130&&z0> -1308)continue
    const x0=shoreline(z0)+random()*(z0> -1000?34:54)
    for(let i=0;i<7;i++){
      const x=x0+i*2.7,z=z0-i*1.95+random()*2
      if(x<shoreline(z)-3||z< -1144&&z> -1305)continue
      const w=1.26+random()*4.7,h=w*(.23+random()*.39)
      const color=random()>.54?0x78624e:0x695c4e,angle=random()*.28
      if(z< -1305&&z> -1398)continue
      place(x,-.5,z,.66)
      add(reef,0,0,0,w,h,w*.54,color,.04,.33,angle)
      if(h>1.64)obstacle(x,z,w*.69,w*.4,h*.46-.36,.66)
    }
  }
  finish('Santurce • Arrecifes')
  loLiso(kit)
}
