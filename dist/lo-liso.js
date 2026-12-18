// Lo Liso before the infill. Berriozabal's 1877 project specifies a
// 50 × 2 m pier and a small square. The paths down among the rocks are
// inferred from the photographs, which show more than one way to the sea.
import * as T from './three.js'
import {quayLevel} from './santurce-plan.js'
import {gardens} from './santurce-gardens.js'
const {sin,atan2,PI}=Math
const level=quayLevel+.194
const dx=.37,dz=Math.sqrt(1-dx*dx)
const edge=u=>[-566.8+dx*u,-1342+dz*u]
export const pierEnd=edge(50)
export const lisoHeight=x=>level+.019-Math.max(0,x+559)*.101
export const huts=Array.from({length:6},(_,i)=>[-576.86+i*.686,-1337.18-i*2.35])

export function bathingDeck(strip){
  // Run the inner coping into the new square, then out over the shallows.
  const side=u=>{
    const [x,z]=edge(u)
    return [x-2/dz,z,x,z,level]
  }
  strip([0,13,26,38,50].map(side))
  strip([0,7,15,21,26].map(u=>{
    const [x,z]=side(u)
    return [Math.min(-580,x-2)-.37*u,z,x,z,level]
  }))
  const [x,z]=pierEnd
  strip([[x-1.8,z,x-1.8,z-1.86,level],[x+6,z,x+6,z-1.86,level-.34],
    [x+11,z-1,x+11,z-2.88,level-.75]])
  // The broad, gently falling access and the narrow path curving away
  // north. Both pass through the waterline at every stage of the tide.
  strip([[-567,2.52],[-559,2.52],[-552,2.29],[-545,2.44],[-534,1.91],
    [-529,2.15],[-519,1.77]].map(([u,r])=>[u,-1330+r,u,-1330-r,lisoHeight(u)]))
  strip([[-546,-1331,-548,-1331,lisoHeight(-547)],[-546,-1340,-548,-1340,1.97],
    [-544,-1351,-546,-1351.43,1.47],[-539,-1359,-540.61,-1360.1,1.26],
    [-533,-1365,-534.22,-1366.46,.96],[-520,-1370,-520.6,-1371.76,.31],
    [-514,-1370,-514,-1371.84,-.39]])
}
export function loLiso(kit){
  const {scene,ground,obstacle,place,offset,add,b,rock,cylinder,coat,cutStone,finish}=kit
  const linen=0xf3ead5,oak=0x815735,iron=0x373830,navy=0x345266,lime=0xd9c59f
  const perches=scene.userData.perches
  const wheel=new T.CylinderGeometry(.5,.5,1,15)
  // The 1881 ordinance called for wooden wheels, a high vent and an
  // inside latch. Show the six standing along the seafront in the photo.
  const colors=[navy,0x995143,0x49716a,0x827349,navy,0x80483c]
  for(const [i,[x,z]] of huts.entries()){
    const a=1.287,band=colors[i],h=ground(x,z)+.178
    place(x,h,z,a)
    b(0,.394,0,1.83,.153,1.83,oak)
    b(0,1.535,0,1.759,2.152,1.759,linen)
    for(const s of [-1,1])for(const v of [-.58,.58]){
      add(wheel,.917*s,.231,v,.46,.11,.46,oak,0,PI/2)
      add(wheel,.978*s,.231,v,.15,.05,.15,iron,0,PI/2)
      for(let j=0;j<3;j++)b(.971*s,.231,v,.022,.397,.026,0xc09765,0,0,j*PI/3)
    }
    for(let k=0;k<4;k++){
      offset(0,0,0,k*PI/2)
      for(let j=-5;j<=5;j++){
        b(j*.16,1.53,.89,.151,2.1,.045,(j+i)%2||i===3?linen:band)
      }
      for(const s of [-1,1])b(.86*s,1.53,.91,.087,2.16,.082,band)
      if(k>0){
        b(0,2.29,.934,.65,.359,.08,linen)
        b(0,2.29,.98,.556,.285,.02,iron)
        for(let r=-1;r<=1;r++)b(0,2.29+.082*r,.998,.551,.039,.041,oak,0,0,-.34)
      }
      b(0,.493,.93,1.921,.155,.096,band)
      b(0,2.564,.943,1.973,.136,.141,band)
      // Four striped canvas pitches, with a finial over the centre.
      for(let j=0;j<9;j++){
        const q=(j+.5)/9
        b(0,3.262-q*.61,q*.997,q*2.01+.11,.071,.142,j%2?linen:band,0,0,.549)
      }
    }
    offset(0,0,0)
    b(0,1.47,.957,1.04,2.062,.11,band)
    for(let j=-2;j<=2;j++)b(.174*j,1.446,1.027,.164,1.914,.074,j%2?0xe7d9ba:linen)
    for(const t of [.73,2.12])b(-.325,t,1.079,.323,.062,.038,iron)
    b(.331,1.35,1.092,.093,.152,.064,oak)
    for(let j=0;j<2;j++)b(0,.288-j*.158,1.16+j*.28,1.009,.135,.32,oak)
    cylinder(0,3.291,0,.124,.222,oak)
    obstacle(x,z,1.96,2.07,h+3.36,a)
    perches.push({x,y:h+3.39,z})
  }
  finish('Lo Liso • Casetas de baño')

  const {fence,plant,grove}=gardens(kit)
  fence([[-587,-1363],[-599,-1380],[-604,-1388],[-622,-1393],[-635,-1398]],1.26,false)
  for(const [x,z] of [[-590,-1361],[-596,-1370],[-601,-1377],[-607,-1383],
    [-613,-1385],[-621,-1387],[-629,-1393]])plant(x,z,6.81+1.33*sin(x))
  for(const [x,z] of [[-598,-1403],[-587,-1433],[-591,-1468]])grove(x,z,3,4,5.54)
  finish('Lo Liso • Paseo de La Llana')

  // Wet marks on the masonry, rings and the ladder at the end of the arm.
  for(let j=0;j<25;j++){
    const [x,z]=edge(1+2*j)
    place(x,0,z,atan2(dx,dz))
    b(0,.18,0,.084,.82,2.05,0x6b674f)
    b(0,level-.107,0,.11,.21,1.982,lime)
  }
  for(const d of [2,23,47]){
    const [x,z]=edge(d)
    place(x-.25,level,z,atan2(dx,dz))
    add(rock(.46,.74,.46),0,.367,0,.46,.742,.46,lime)
    b(0,.769,0,.52,.099,.512,oak)
    perches.push({x:x-.25,z,y:level+.824})
  }
  const [X,Z]=pierEnd
  place(X+10.71,level-.75,Z-1.9,PI/2)
  for(const s of [-1,1]){
    b(.39*s,-1.27,.34,.081,4.02,.079,iron)
    b(.39*s,.67,0,.078,.084,.71,iron)
  }
  for(let j=0;j<10;j++)b(0,.03-.322*j,.34,.843,.064,.074,iron)
  finish('Lo Liso • Caminos de los baños')

  // At low water, long ridges emerge between the channels. Build their
  // slanted faces in world space for both foot placement and lighting.
  shelves(scene)

  // Exposed beds strike across the foreshore. Leave passages for the
  // bathers on both sides of the shallow slip and the winding causeway.
  const crag=coat(new T.DodecahedronGeometry(.5),cutStone,2.5,1.4)
  let seed=1877
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  for(const [x,z,n] of [[-600,-1290,14],[-595,-1296,13],[-582,-1302,15],
    [-577,-1311,14],[-565,-1316,11],[-550,-1305,13],[-550,-1312,11],
    [-541,-1314,9],[-544,-1319,9],[-552,-1332,6],[-560,-1341,11],
    [-566,-1346,14],[-575,-1357,20],[-571,-1368,21],[-568,-1376,19],
    [-568,-1384,14],[-541,-1332,10],[-540,-1337,12],[-539,-1341,8],
    [-531,-1346,5],[-523,-1376,7]]){
    for(let i=0;i<n;i++){
      const u=x+i*2.03,v=z-i*.92+random()*1.54
      if(Math.abs(v+1330)<4.8||v< -1331&&v> -1360&&Math.abs(u+547-Math.max(0,-1347-v)*.76)<3)continue
      const w=1.78+random()*3.23,h=.86+random()*1.82,r=.61+random()*.25
      place(u,-.32,v,.43)
      add(crag,0,0,0,w,h,w*.49,random()<.46?0x716450:0x574c40,.075,r,.11)
      if(u> -548&&u< -521&&v< -1320&&v> -1363)continue
      if(h>1.89)obstacle(u,v,w*.55,w*.36,h*.45-.16,.43)
    }
  }
  finish('Lo Liso • Peñas')
}

function shelves(scene){
  const pos=[],colors=[]
  let seed=1895
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  function face(a,b,c,tone){
    for(const [x,y,z] of [a,b,c]){
      const value=tone*(.53+Math.min(.61,Math.max(0,y))*.72)
      pos.push(x,y,z)
      colors.push(1.2*value,value,.81*value)
    }
  }
  for(const [x,z,len,n] of [[-609,-1288,46,6],[-598,-1299,34,4],[-582,-1301,28,5],
    [-558,-1290,36,9],[-543,-1305,21,7],[-567,-1337,14,7],[-574,-1349,22,7],
    [-576,-1363,32,8],[-566,-1377,38,7],[-543,-1334,18,7],[-541,-1348,14,3]]){
    for(let j=0;j<n;j++){
      const length=len*(.6+random()*.41),steps=Math.ceil(length/1.45)
      const left=x+random()*4,top=z-j*1.53
      const color=.084+random()*.071
      let last
      for(let k=0;k<=steps;k++){
        const u=length*k/steps,v=top-u*.38+.22*sin(k*.62+j)
        const height=.47+.2*sin(u*.78+j)+.62*random()
        const h=k&&k<steps?height:-.55
        const row=[[-.91,-.52],[-.38,h*.84],[.28,h],[.44,h*.41],[.65,-.5]]
          .map(([d,y])=>[left+u+d*.35,y,v+d])
        if(last)for(let q=0;q<4;q++){
          const tone=color*[.88,1.15,.76,.65][q]
          face(last[q],last[q+1],row[q+1],tone)
          face(last[q],row[q+1],row[q],tone*(1+random()*.16))
        }
        last=row
      }
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.computeVertexNormals()
  const shelf=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  shelf.name='Lo Liso • Bajíos de la playa'
  shelf.userData.walkway=true
  shelf.receiveShadow=true
  scene.add(shelf)
}
