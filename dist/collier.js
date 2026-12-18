import * as T from './three.js'

// A small tramp steamer between the lighters, bow downriver (+Z).
// Keep the origin on the open hatch, directly under the stream of ore.
export function collier({scene,place,b,cylinder,obstacle},{x,z,a,lip}){
  const reach=lip+8.3,X=x-reach*Math.cos(a),Z=z+reach*Math.sin(a)
  const coal=0x242934,red=0x9f3e2b,cream=0xffedc7,ochre=0xe3a446,
    teak=0x895036,deck=0xad7950,iron=0x393539,glass=0x324854
  place(X,0,Z,a)
  function clearance(v,w,d,y){
    obstacle(X+v*Math.sin(a),Z+v*Math.cos(a),w,d,y,a)
  }
  clearance(5.5,9.6,41,4.85)
  clearance(-9.32,7.8,6.84,8.23)
  clearance(-11,1.9,1.9,12.44)
  clearance(8,.48,.48,15.3)
  clearance(21,2.83,.88,4.84)

  // Loft the hull, sheer strake and side decks together. Leave a real
  // opening between the coamings so the tank top is visible from above.
  const vertices=[],colors=[],tint=new T.Color()
  function panel(color,p,q,r,s){
    tint.setHex(color)
    vertices.push(...p,...q,...r,...p,...r,...s)
    for(let j=0;j<6;j++)colors.push(tint.r,tint.g,tint.b)
  }
  const sections=[[-15,.35,3.9],[-14,2.82,3.76],[-12,4.18,3.56],[-9,4.8,3.4],
    [-5,4.8,3.4],[5,4.8,3.4],[14,4.8,3.4],[19,4.15,3.53],[23,2.33,3.81],[26,.06,4.4]]
  for(let i=1;i<sections.length;i++){
    const [v,w,h]=sections[i-1],[V,W,H]=sections[i]
    for(const k of [-1,1]){
      const p=w*k,q=W*k,u=v===-5?k*3.35:0
      panel(red,[p*.78,-1,v],[q*.78,-1,V],[q*.93,.58,V],[p*.93,.58,v])
      panel(coal,[p*.93,.58,v],[q*.93,.58,V],[q,H,V],[p,h,v])
      panel(cream,[p,h,v],[q,H,V],[q,H+.18,V],[p,h+.18,v])
      panel(deck,[u,h,v],[p,h,v],[q,H,V],[u,H,V])
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  const hull=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  hull.name='La Benedicta • vapor'
  hull.position.set(X,0,Z);hull.rotation.y=a
  hull.castShadow=hull.receiveShadow=true
  scene.add(hull)
  b(0,1.8,-15,.7,4.2,.09,coal)
  b(0,2,26,.13,4.8,.08,coal)
  b(0,1.11,0,7,.22,10.3,0x332620)
  for(const k of [-1,1]){
    b(k*3.35,2.68,0,.18,2.98,10.2,iron)
    b(0,2.68,k*5,6.7,2.98,.18,iron)
    b(k*3.35,4.18,0,.32,.12,10.36,teak)
    b(0,4.18,k*5,6.7,.12,.32,teak)
    b(k*4.64,4.43,2.5,.09,.11,23.1,teak)
    for(let j=-9;j<=14;j++){
      b(k*4.64,3.92,j,.055,1.04,.055,cream)
      if(j%2===0)b(k*4.73,2.62,j,.12,.29,.39,iron)
    }
    for(const v of [-12.7,19.5]){
      cylinder(k*2.21,3.91,v,.42,.69,iron)
      cylinder(k*2.21,4.24,v,.59,.13,coal)
    }
  }
  // After deckhouse, bridge wings and a banded funnel.
  b(0,4.65,-9.32,6.4,2.55,6.58,cream)
  b(0,5.97,-9.32,7.6,.23,6.84,teak)
  b(0,6.98,-7.75,5.1,1.96,2.9,teak)
  b(0,8.04,-7.75,5.72,.22,3.46,cream)
  for(let j=-2;j<=2;j++){
    b(j*.94,7.27,-6.28,.81,.92,.08,glass)
    if(j)b(j*1.18,4.87,-12.63,.7,.76,.07,glass)
  }
  b(0,4.45,-12.65,.92,2.15,.08,teak)
  for(const k of [-1,1]){
    for(let j=0;j<5;j++)b(k*3.21,4.87,-6.96-j*1.19,.07,.75,.64,glass)
    for(let j=-1;j<=1;j++)b(k*2.56,7.27,-7.75+j*.89,.06,.92,.76,glass)
    b(k*3.14,6.47,-6.32,1.27,.82,.15,cream)
    b(k*3.71,6.47,-7.55,.15,.82,2.61,cream)
    cylinder(k*1.76,7.04,-11,.49,2.08,ochre)
    cylinder(k*1.76,8.05,-11,.76,.34,iron)
  }
  cylinder(0,9.21,-11,1.76,6.31,coal)
  cylinder(0,9.12,-11,1.8,4.34,red)
  cylinder(0,10.75,-11,1.84,.46,ochre)
  cylinder(0,12.31,-11,1.93,.19,iron)
  // Foremast, stays, covered forward hatch and windlass.
  cylinder(0,9.32,8,.32,11.85,teak)
  b(0,13.47,8,5.18,.14,.15,teak)
  clearance(8,5.18,.15,13.55)
  for(const k of [-1,1])b(k*1.83,8.42,8,.046,10.71,.046,iron,0,k*.35)
  b(0,3.74,13,6.5,.7,7.4,iron)
  for(let j=0;j<12;j++)b(0,4.14,9.7+j*.6,6.63,.14,.56,j%2?teak:deck)
  b(0,4.02,21,2.83,.77,.88,iron)
  for(const k of [-1,1])cylinder(k*.94,4.58,21,.68,.49,coal)
  return hull.position
}
