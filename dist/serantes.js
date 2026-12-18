// The three posts on the eastern ridge. Coordinates follow tools/relief.py.
// The fort enclosure is traced in its own axes from BOPV 2017/3658, p. 4.
import * as T from './three.js'
const {abs,cos,sin,hypot,atan2,PI,max,min}=Math
const tower={x:-2334,z:-3137,y:451,a:.18}
const fort={x:-2143,z:-2850,y:358,a:-.30}
const magazine={x:-1509,z:-2071,y:245,a:-.47}
const circuit=[[1,-60],[56,-13],[33,49],[-40,49],[-63,16]]
const edges=circuit.map(([x,z],i)=>{
  const [u,v]=circuit[(i+1)%circuit.length],dx=u-x,dz=v-z,length=hypot(dx,dz)
  return (p,q)=>((p-x)*dz-(q-z)*dx)/length
})
function world(site,u,v){
  return [site.x+u*cos(site.a)+v*sin(site.a),site.z-u*sin(site.a)+v*cos(site.a)]
}
export const fortPoint=(u,v)=>world(fort,u,v)
export const magazinePoint=(u,v)=>world(magazine,u,v)
export const towerPoint=(u,v)=>world(tower,u,v)
function ease(x){
  x=max(0,min(1,x))
  return x*x*(3-2*x)
}
// The 64 m DEM cannot resolve the cut of the ditch or the level parade
// ground. Grade the aprons directly into the same mesh used for landing.
export function serantesHeight(x,z,h){
  let d=hypot(x-tower.x,z-tower.z)
  if(d<60)return h+(tower.y-h)*(1-ease((d-10)/50))
  d=hypot(x-magazine.x,z-magazine.z)
  if(d<93)return h+(magazine.y-h)*(1-ease((d-39)/54))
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
  for(const site of [fort,magazine]){
    const dx=x-site.x,dz=z-site.z
    if(abs(dx)>77||abs(dz)>77)continue
    const u=dx*cos(site.a)-dz*sin(site.a),v=dx*sin(site.a)+dz*cos(site.a)
    if(site===magazine)return .83*(1-ease((max(abs(u)-15,abs(v)-18))/8))
    const apron=max(abs(u)-21,abs(v+5)-22)
    const entry=max(abs(v-5)-1.75,abs(u+36)-29)
    const ditch=max(...edges.map(edge=>edge(u,v)))
    return max(.79*(1-ease((apron-1)/11)),.94*(1-ease(entry/3)),.42*(1-ease(abs(ditch-3)/4)))
  }
  return 0
}

// Local +Z looks out through the door. Build in the same limestone,
// weathered brick and fired tile as the churches and houses below.
export function serantes({scene,ground,obstacle,place,offset,add,b,rock,G,cylinder,inlay,glass,finish,S,coat,cutStone}){
  const lime=0xc7baa0,grey=0x9d9787,pale=0xe1d2b6,brick=0xa45b42,oak=0x684831,
    dark=0x302b29,iron=0x36393a,tile=0x9c553e,lead=0x525957
  const stone=(x,y,z,w,h,d,c=lime,a=0)=>add(rock(w,h,d),x,y,z,w,h,d,c,a)
  const perches=scene.userData.perches??=[]
  function set(site,u=0,v=0,angle=0){
    const [x,z]=world(site,u,v)
    place(x,site.y,z,site.a+angle)
  }
  function block(site,u,v,w,d,top,a=0){
    const [x,z]=world(site,u,v)
    obstacle(x,z,w,d,site.y+top,site.a+a)
  }
  function perch(site,u,v,h){
    const [x,z]=world(site,u,v)
    perches.push({x,y:site.y+h,z})
  }
  function door(x,y,z,w=1.6,h=2.3){
    b(x,y+h/2,z,w+.3,h+.22,.23,pale)
    for(let i=-3;i<=3;i++)b(x+i*w/7,y+h/2,z+.139,w/7-.014,h,.1,i%2?oak:0x795134)
    for(const s of [-1,1])for(const k of [.18,.83]){
      b(x+s*w*.34,y+k*h,z+.206,.31*w,.078,.047,iron)
      b(x+s*w*.34,y+k*h,z+.242,.051,.054,.04,grey)
    }
    b(x,y+h+.12,z,w+.54,.22,.34,lime)
    b(x,y+.02,z+.11,w+.32,.16,.58,grey)
  }
  // Eight slightly battered faces, including four canted corners. The
  // projecting boxes above the loopholes rest on pairs of corbels.
  function ring(y,r,bevel){
    const p=r-bevel
    return [[p,y,r],[r,y,p],[r,y,-p],[p,y,-r],[-p,y,-r],[-r,y,-p],[-r,y,p],[-p,y,r]]
  }
  function shell(y,h,r,R,bevel,color){
    const bottom=ring(y,r,bevel),top=ring(y+h,R,bevel),pos=[],uv=[]
    for(let i=0;i<8;i++){
      const j=(i+1)%8
      const a=bottom[i],b=bottom[j],u=hypot(a[0]-b[0],a[2]-b[2])/5
      pos.push(...a,...b,...top[j],...a,...top[j],...top[i])
      uv.push(0,0,u,0,u,h/5,0,0,u,h/5,0,h/5)
      pos.push(0,y+h,0,...top[i],...top[j])
      uv.push(.5,.5,...[i,j].flatMap(k=>[top[k][0]/5+.5,top[k][2]/5+.5]))
    }
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
    add(coat(g,cutStone),0,0,0,1,1,1,color)
  }
  set(tower)
  shell(-.7,4,4.47,4.22,1.1,grey)
  shell(3.29,.17,4.32,4.32,1.16,pale)
  shell(3.45,3.1,4.19,4.07,1.08,0xb6ad9a)
  shell(6.54,.17,4.13,4.13,1.12,lime)
  for(let j=0;j<8;j++){
    offset(0,0,0,j*PI/4)
    const corner=j%2,range=corner?0:2
    const radius=r=>corner?(2*r-1.1)*Math.SQRT1_2:r
    for(let k=-range;k<=range;k++){
      for(const [y,r,w,h] of [[2.33,4.29,.29,.58],[5.5,4.12,.36,.62]]){
        if(!j&&!k&&y>4)continue
        const z=radius(r)
        b(1.24*k,y,z,w+.18,h+.17,.146,lime)
        b(1.24*k,y,z+.079,w,h,.052,0x665f53)
        b(1.24*k,y,z+.109,w*.64,h*.91,.026,0x231f1d)
        b(1.24*k,y-h/2,z+.114,w+.17,.068,.13,grey)
      }
    }
    const z=radius(4.07),w=corner?1.68:1.49
    for(const s of [-1,1]){
      b(s*.51,6.26,z+.16,.29,.55,.61,grey,0,0,-.48)
      b(s*.51,6.49,z+.25,.37,.19,.8,pale)
      stone(s*(w/2-.11),7.21,z+.22,.26,1.5,.93,lime)
      if(!corner){
        stone(s*1.9,7.07,z-.14,2.5,.82,.32,lime)
        stone(s*2.33,7.69,z-.14,1.56,.48,.33,lime)
        b(s*2.33,7.96,z-.14,1.64,.087,.43,pale)
        b(s*1.17,7.5,z-.14,.86,.085,.41,pale)
      }
    }
    stone(0,6.6,z+.25,w+.11,.21,1.14)
    stone(0,7.28,z+.66,w,1.42,.31,lime)
    b(0,7.29,z+.832,.086,.56,.05,dark)
    b(0,8.01,z+.64,w+.13,.108,.46,pale)
  }
  offset(0,0,0)
  door(0,3.46,4.22,1,2.34)
  // Removable ladder to the first storey, as on the 1879 elevation.
  for(const s of [-1,1])b(s*.34,1.81,5.25,.103,4,.105,oak,0,0,-.38)
  for(let i=0;i<12;i++)b(0,.22+i*.288,5.88-i*.115,.72,.066,.085,0x98704b)
  b(1.22,6.76,-1.07,1.12,.11,1.4,oak)
  for(const z of [-1.44,-.7])b(1.22,6.83,z,1.08,.05,.098,iron)
  cylinder(0,7.64,3.17,.86,1.97,lime)
  for(let i=0;i<8;i++){
    offset(0,0,3.17,i*PI/4)
    b(0,8.25,.422,.075,.36,.058,dark)
  }
  offset(0,0,0)
  cylinder(0,8.63,3.17,1.16,.18,pale)
  add(new T.SphereGeometry(.5,12,6,0,PI*2,0,PI/2),0,8.71,3.17,1.03,.94,1.03,lead)
  cylinder(0,9.24,3.17,.085,.37,iron)
  block(tower,0,0,9.5,9.5,8.06)
  block(tower,0,3.35,1,1.4,9.44)
  for(const s of [-1,1])for(const t of [-1,1])perch(tower,2.34*s,t*3.93,8.01)
  // Exposed limestone, low gorse and heather along the edge of the ridge.
  let seed=8901
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const crag=coat(new T.DodecahedronGeometry(.5),cutStone,4,3)
  function scrub(site,inner,count){
    for(let i=0;i<count;i++){
      const a=random()*PI*2,d=inner+random()*65
      const x=site.x+d*cos(a),z=site.z+d*sin(a)
      if(paradeGround(x,z)>.15)continue
      place(x,ground(x,z),z,a)
      const w=1+random()*4
      if(i%4===0)add(crag,0,-.3,0,w,w*.71,w*.72,0x988f7b,a,random(),random())
      else{
        add(S,0,.12,0,w,w*.47,w*.7,0x636a35,a)
        add(S,0,w*.16,.28,w*.64,w*.32,w*.51,i%7?0x838142:0xab8b44,a+.4)
      }
    }
  }
  scrub(tower,10,94)
  finish('Serantes • Torreón')

  // Gable ends are limestone walls. Only the two sloping planes are tiled.
  const gable=new T.BufferGeometry()
  gable.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,0,1,0],3))
  gable.setAttribute('uv',new T.Float32BufferAttribute([0,0,1.65,0,.825,.55],2))
  gable.computeVertexNormals();coat(gable,cutStone)
  function pavilion(site,u,v,w,d,yaw=0,kind='barracks'){
    const high=kind==='officers',store=kind==='store',h=high?7.7:store?5.1:4.22,rise=w*.255
    set(site,u,v,yaw)
    stone(0,h*.5-.21,0,w,h+.42,d,high?0xe5d7b9:0xc0b399)
    stone(0,.32,0,w+.1,.68,d+.1,grey)
    add(G,0,h,0,w+.85,rise,d+.89,tile)
    b(0,h+rise,0,.23,.22,d+1,tile)
    for(let k=0;k<4;k++){
      offset(0,0,0,k*PI/2)
      const front=!(k%2),z=(front?d:w)/2,length=front?w:d
      b(0,h-.11,z,length+.49,.21,.41,oak)
      if(front){
        add(gable,0,h-.06,z+.45,w+.63,rise-.035,1,lime)
        for(const s of [-1,1]){
          b(s*w*.25,h+rise/2,z+.49,hypot(w/2+.43,rise),.155,.145,oak,0,-s*.47)
          stone(s*(w/2-.14),h/2,z-.18,.37,h,.47,pale)
        }
        b(0,h+.54,z+.465,.65,.48,.089,dark)
        for(const j of [-1,0,1])b(0,h+.54+j*.135,z+.536,.65,.06,.08,oak)
      }
      const n=front?3:2*Math.floor(d/(store?10:6.5))+1
      for(let i=0;i<n;i++){
        const x=length*((i+.5)/n-.5)
        if(x===0&&(k===0||!front&&!store)){
          door(0,0,z,store?2.34:1.51)
          if(!high)continue
        }
        for(const level of high?[0,1]:[0]){
          if(high&&!level&&!x&&k!==2)continue
          const y=high?2.09+3.56*level:store?3.29:2.49
          const a=high?1.24:store?.43:.42,l=high?1.79:store?.43:.86
          inlay(x,y,z+.028,a+.31,l+.29,high?pale:brick)
          inlay(x,y,z+.047,a,l,high?glass:dark)
          b(x,y-l/2-.07,z+.075,a+.41,.127,.28,grey)
          if(high)b(x,y,z+.083,.071,l,.072,oak)
          else b(x,y,z+.079,.047,l,.04,iron)
        }
      }
    }
    if(!store){
      offset(0,0,0)
      for(const s of [-1,1]){
        stone(w*.21,h+rise-.2,s*d*.32,.72,1.96,.7,lime)
        b(w*.21,h+rise+.77,s*d*.32,.89,.19,.85,brick)
        b(w*.21,h+rise+.88,s*d*.32,.54,.042,.52,dark)
      }
    }
    block(site,u,v,w+.82,d+.88,h+rise+.14,yaw)
    perch(site,u,v,h+rise+.11)
  }
  // A low parapet on the inner scarp. Omit a break for the western bridge.
  function wall(site,a,bp,h,base=-.33,depth=.66){
    const [x,z]=a,[X,Z]=bp,l=hypot(X-x,Z-z),yaw=atan2(X-x,Z-z)
    const u=(x+X)/2,v=(z+Z)/2
    set(site,u,v,yaw)
    const n=Math.ceil(l/8)
    for(let j=0;j<n;j++){
      const t=l*((j+.5)/n-.5)
      stone(0,(base+h)/2,t,depth,h-base,l/n+.04,grey)
      b(0,h,t,depth+.19,.17,l/n+.065,lime)
    }
    block(site,u,v,depth,l,h+.09,yaw)
  }
  for(let i=0;i<4;i++)wall(fort,circuit[i],circuit[i+1],1.29,-4)
  const gate=v=>-63+(16-v)*64/76
  wall(fort,circuit[4],[gate(8),8],1.29,-4)
  wall(fort,[gate(2),2],circuit[0],1.29,-4)
  // Caponier overlooking the ditch at the north angle.
  set(fort,55,-13)
  const drum=new T.CylinderGeometry(.5,.5,1,16)
  add(coat(drum,cutStone,4,1),0,-1.1,0,9.1,5.7,9.1,lime)
  cylinder(0,1.78,0,9.45,.28,pale)
  for(let i=0;i<16;i++){
    offset(0,0,0,PI*i/8)
    b(0,.49,4.51,.31,.81,.18,dark)
  }
  block(fort,55,-13,9.3,9.3,2)
  // Recreate the enclosed alley and the separate transverse ranges on
  // the north side, including the split line of the two stores.
  for(const x of [-15,-4,7])pavilion(fort,x,-10,7.1,21)
  for(const z of [-5,-16])pavilion(fort,18,z,7.1,9,0,'store')
  pavilion(fort,3,-26,7.3,39,PI/2)
  pavilion(fort,2,13.5,9,42,-PI/2,'officers')
  for(const s of [-1,1]){
    wall(fort,[-25,5+s*2.77],[-18,5+s*2.77],2.84)
    wall(fort,[-20,5+s*2.77],[-20,s===1?17:-23],3.27)
    wall(fort,[23,5+s*2.77],[23,s===1?17:-23],3.27)
  }
  // Gatehouse over an open passage with a shallow arch and brick voussoirs.
  set(fort,-30,5,-PI/2)
  for(const s of [-1,1]){
    stone(s*3.37,1.84,0,3.1,4.16,7,lime)
    b(s*3.37,1.98,3.53,.4,.83,.09,dark)
    b(s*1.81,1.23,0,.41,2.62,7.22,pale)
    b(s*1.81,2.44,0,.62,.2,7.39,grey)
    add(gable,0,3.88,s*3.95,10.53,2.34,1,lime,s<0?PI:0)
    for(let j=0;j<18;j++){
      const x=(j-8.5)*.18,y=2.49+.74*Math.sqrt(1-(x/1.62)**2)
      b(x,(y+3.95)/2,0,.184,3.95-y,7.07,lime)
      b(x,y+.085,s*3.58,.2,.31,.22,j%2?brick:0xad6549,0,-Math.atan(.74*x/2.62/Math.sqrt(1-(x/1.62)**2)))
    }
  }
  add(G,0,3.92,0,10.81,2.44,7.88,tile)
  b(0,6.36,0,.22,.23,7.9,brick)
  block(fort,-30,5,7.85,10.8,6.51)
  // A timber crossing with white diagonal cross braces.
  set(fort,-56,5)
  for(let i=0;i<41;i++)b((i-20)*.48,0,0,.474,.22,4.6,i%3?oak:0x916e46)
  for(const s of [-1,1]){
    b(0,-.29,1.8*s,20,.48,.34,oak)
    b(0,1.23,s*2.15,19.55,.13,.14,pale)
    for(let j=-6;j<=6;j++){
      b(j*1.6,.67,s*2.15,.15,1.22,.15,pale)
      if(j<6)for(const t of [-1,1])b(j*1.6+.8,.69,s*2.15,1.88,.084,.085,pale,0,t*.58)
    }
  }
  block(fort,-56,5,19.8,4.61,1.33)
  scrub(fort,78,120)
  finish('Serantes • Fuerte')

  // El Mazo: an enclosed magazine with high vents, a detached quarters
  // building and a walled access. The outbuildings are interpretations.
  pavilion(magazine,-7,-3,12.3,28.6,0,'store')
  pavilion(magazine,11,-7,7.3,20,0)
  pavilion(magazine,12.5,14,6.5,10.3,-PI/2)
  const fence=[[3,24],[21,24],[21,-24],[-21,-24],[-21,24],[-3,24]]
  for(let i=1;i<fence.length;i++)wall(magazine,fence[i-1],fence[i],2.61)
  set(magazine)
  for(const s of [-1,1]){
    stone(2.86*s,1.58,24,1.06,3.4,1.03,lime)
    b(2.86*s,3.36,24,1.37,.24,1.31,pale)
    for(let j=0;j<12;j++)b(s*2.35,1.28,23.87-j*.19,.1,2.51,.18,oak)
    for(let h of [.37,2.19])b(s*2.39,h,22.86,.13,.15,2.26,iron)
  }
  wall(magazine,[2,-21],[2,9],3.25)
  wall(magazine,[-18,16],[-3,16],2.72)
  scrub(magazine,37,102)
  finish('Serantes • Polvorín de El Mazo')
}
