import * as T from './three.js'
import {walkway} from './walkway.js'
import {tide} from './weather.js'
import {collier} from './collier.js'
import {onFrame,movingParts,fixedParts,shuttle} from './motion.js'
import {walker,outfit} from './people.js'
import {stream,beachLine,barbadun} from './muskiz-plan.js'

const {PI,cos,sin,hypot,abs,atan2}=Math
const sides=[-1,1]
const pale=0xe6d7b6,cream=0xffefcb,stone=0xbfae94,grey=0x9a927f,red=0xb27556,
  roof=0xa35339,iron=0x393631,oak=0x704830,dark=0x352c28,ash=0x997253

export function buildMuskiz(kit){
  const {scene,ground,place,offset,obstacle,b,add,rock,coat,cutStone,wall,
    cylinder,tree,H,G,S,finish,glass,inlay}=kit
  const perches=scene.userData.perches??=[]
  let seed=12749
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const masonry=(x,y,z,w,h,d,c=stone,a=0)=>add(rock(w,h,d),x,y,z,w,h,d,c,a)
  const rubble=new T.DodecahedronGeometry(.5)
  const drum=coat(new T.CylinderGeometry(.5,.5,1,18),cutStone,3,1)
  const gable=new T.BufferGeometry()
  gable.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,0,1,0],3))
  gable.computeVertexNormals()
  // All registrations use the same local coordinates as the kit's geometry.
  function frame(X,Y,Z,a=0){
    const point=(u,v)=>[X+u*cos(a)+v*sin(a),Z+v*cos(a)-u*sin(a)]
    function set(u=0,v=0,turn=0){
      const [x,z]=point(u,v)
      place(x,Y,z,a+turn)
    }
    function block(u,v,w,d,h,turn=0,under=0){
      const [x,z]=point(u,v)
      obstacle(x,z,w,d,Y+h,a+turn,under?Y+under:0)
    }
    function perch(u,v,h){
      const [x,z]=point(u,v)
      perches.push({x,y:Y+h,z})
    }
    set()
    return {set,point,block,perch}
  }
  // Gently curve the country lanes across the DEM. Use the same triangles
  // for the texture and for walking, including on the steeper approaches.
  const pathTexture=kit.paint(128,(fill,grey,shade,patch)=>{
    shade(0,0,128,128,[[0,'#7f8647'],[.12,'#ba9b69'],[.29,'#d4b683'],
      [.5,'#b39866'],[.72,'#d4b584'],[.9,'#b69861'],[1,'#818653']],true)
    for(let i=0;i<100;i++)patch(i*31%128,i*71%128,i%5+1,'#6f482e54')
  },27)
  const pathMaterial=new T.MeshLambertMaterial({map:pathTexture.map,color:pathTexture.map?0xffffff:0xbba375,
    side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1})
  function lanes(site,name,paths){
    const deck=walkway(scene,'Muskiz • '+name,pathMaterial)
    for(const [index,[width,...points]] of paths.entries()){
      const curve=new T.CatmullRomCurve3(points.map(([u,v])=>{
        const [x,z]=site.point(u,v)
        return new T.Vector3(x,0,z)
      }))
      const list=curve.getSpacedPoints(Math.ceil(curve.getLength()/1.24))
      let prev
      for(const [i,p] of list.entries()){
        const a=list[i-1]||p,b=list[i+1]||p
        const dx=b.x-a.x,dz=b.z-a.z
        const row=[]
        for(let j=-1;j<=1;j++){
          const r=j*width*(.5+.03*sin(i*.27+j))/hypot(dx,dz)
          const x=p.x-r*dz,z=p.z+r*dx
          row.push([x,ground(x,z)+.047+.008*index,z,(j+1)/2,i/4])
        }
        if(prev)for(let k=0;k<2;k++)deck.quad(prev[k],prev[k+1],row[k+1],row[k])
        prev=row
      }
    }
    deck.finish()
  }
  function grove(site,count,inner,span){
    for(let i=0;i<count;i++){
      const a=i*2.39996,r=inner+random()*span
      const u=sin(a)*r,v=cos(a)*r
      const [x,z]=site.point(u,v),y=ground(x,z)
      if(y<1.6||abs(u)<5)continue
      place(x,y,z,a)
      tree(0,-.21,0,4.2+random()*6.5,i%6===1)
    }
  }
  function plankDoor(x,y,z,w,h){
    b(x,y+h/2,z,w+.45,h+.28,.24,pale)
    for(let j=-4;j<=4;j++)b(x+w*j/9,y+h/2,z+.129,w/9-.012,h,.09,j%2?oak:ash)
    for(const s of sides){
      for(const f of [.18,.8])b(x+s*w*.34,y+h*f,z+.197,.3*w,.083,.05,iron)
      b(x+s*.11,y+h*.45,z+.206,.064,.17,.1,iron)
    }
    b(x,y+.06,z+.17,w+.62,.15,.61,grey)
    b(x,y+h+.16,z,w+.74,.23,.47,stone)
  }
  function lancet(x,y,z,w,h){
    // Recessed pointed surrounds with a pair of meeting voussoirs.
    b(x,y+h*.5,z,w+.33,h+.2,.14,red)
    inlay(x,y+h*.5,z+.084,w,h,dark)
    add(gable,x,y+h,z+.078,w+.35,w*.71,1,red)
    for(const s of sides){
      b(x+s*w*.25,y+h+.21*w,z+.115,w*.77,.15,.19,stone,0,-s*.81)
    }
    add(gable,x,y+h,z+.101,w,w*.52,1,dark)
    b(x,y,z+.064,w+.43,.13,.31,stone)
  }
  // DFB, Muñatones, biografía de un castillo medieval, pp. 20–22.
  // https://www.bizkaia.eus/home2/Archivos/DPTO4/Temas/BOHS2008/2.1-Biografiadeuncastillomedieval.pdf?idioma=CA#page=21
  // The 1846 roof was gone after the Carlist war. The front right corner
  // fell first. The break lines and extent of later rear loss by 1900 are
  // conjectural. No parapet from the 1950 restoration.
  function munatones(){
    const keep=frame(-6043,11,-4432,-.44)
    // González Cembellín, Kobie 9, pp. 250–252, fig. 11. Keep the existing
    // shortened depth for the approach lane. The original pointed entrance
    // and much of the front window had fallen before the 1950 repairs.
    const w=13.37,d=13.3,h=19.6,thick=2.8,sideEnd=d/2-thick
    // Each run starts at a surviving corner. Shorter returns between the
    // two full-width walls leave the tower hollow, also for gliding.
    const breaks=[
      [[2.03,h],[2.48,17.4],[2.97,13.7],[3.73,11.9],[4.08,7.1],[4.9,5.8],[5.7,2.4],[w/2,1.3]],
      [[.24,19.1],[1.22,16.3],[1.74,11.8],[2.16,9.3],[2.82,5.4],[sideEnd,1.3]],
      [[4.32,19.3],[5.12,18.1],[5.76,16.4],[6.15,13.2],[w/2,12.7]],
      [[2.33,19.25],[3.22,17.8],[sideEnd,12.7]]
    ]
    for(let k=0;k<4;k++){
      const side=k%2,sign=side?-1:1,a=k*PI/2,r=(side?w:d)/2
      const half=side?sideEnd:w/2,mid=r-thick/2
      offset(0,0,0,a)
      let start=-half
      for(const [end,top] of breaks[k]){
        const u=sign*(start+end)/2,len=end-start
        // The 1.10 m original wall is visible within the later 1.70 m casing.
        masonry(u,top/2-.16,r-.85,len,top+.32,1.7,0xb7ad96)
        masonry(u,top/2-.21,r-2.25,len,top+.22,1.1,0x948974)
        keep.block(u*cos(a)+mid*sin(a),mid*cos(a)-u*sin(a),len,thick,top,a)
        // Frayed stone edges, with no regular battlements.
        for(let j=0;j<Math.ceil(len/.64);j++){
          const x=sign*(start+(j+.5)*len/Math.ceil(len/.64))
          add(rubble,x,top-.08,mid+.68*sin(j*4+k),.78,.5,.94,j%3?grey:stone,j)
        }
        start=end
      }
      const limit=y=>breaks[k].findLast(([,top])=>top>=y)[0]
      for(const s of sides){
        const x=s*(side?2.45:3)
        if(k===1&&s===1||k===2&&s===-1)
          for(const j of sides)lancet(x+j*.405,14.4,r,.61,1.52)
        if(k&&s===1&&sign*x+.55<limit(10))lancet(x,8.43,r,.54,1.13)
        if(k!==3&&sign*x<limit(12.37))b(x,11.87,r,.15,.98,.17,dark)
        if(!side)for(let i=0;i<24;i++){
          const y=.41+i*.795
          if(sign*s<0||limit(y+.39)===half)
            b(s*(half-.36),y,r,i%2?.62:.87,.77,.13,i%3?stone:0xc39c7c)
        }
      }
      // Sockets and surviving stone corbels for the lost adjoining wings.
      for(const y of [3.3,6.9,11.1,17.74])for(let i=-3;i<=3;i++){
        const x=i*1.72
        if(abs(x)+.28>=half||sign*x+.28>=limit(y+.25)||(!k&&!i))continue
        b(x,y,r,.23,.21,.076,0x554237)
        if(k!==3&&y<17)b(x,y-.22,r+.09,.38,.27,.54,grey)
      }
      if(!k){
        // Broken jamb and sill on the exposed edge of the opening.
        b(2.27,7.53,r,.37,2.65,.23,red)
        b(3.21,6.15,r,1.95,.27,.54,stone)
        b(1.43,14.4,r,1.18,.21,.56,stone)
        b(1.02,14.93,r,.27,1.12,.27,red)
      }
      if(k===3)b(0,2.4,r,.32,1.04,.17,dark)
      for(let j=0;j<10;j++){
        const x=-sign*(half-.87+.55*sin(j*2.7))
        add(S,x,1+j*.94,r,1.6+.7*cos(j),2.56,.84,j%3?0x4c6038:0x697b43)
      }
    }
    keep.perch(-3.4,d/2-thick/2,h+.03)
    keep.set()
    // Fallen stone at the breach, clear of the lane around the keep.
    for(let i=0;i<47;i++){
      const a=i*2.4,r=3.67*Math.sqrt(i/47)
      add(rubble,5.88+r*sin(a),.18,5.66+r*cos(a),1.6,2.8-r*.61,1.39,
        i%5?i%2?stone:grey:0x68763f,a,.3*sin(a))
    }
    // The aligned gaps in the two circuits lead to the foot of the keep.
    for(const outer of [true,false]){
      const U=outer?36:24.5,V=outer?30:20.5,depth=outer?1:2.85
      for(let k=0;k<4;k++){
        const yaw=k*PI/2,r=k%2?U:V,half=(k%2?V:U)+(k%2?-1:1)*depth/2
        const panel=(a,e)=>{
          const len=e-a,u=(e+a)/2,x=u*cos(yaw)+r*sin(yaw),z=r*cos(yaw)-u*sin(yaw)
          keep.set(x,z,yaw)
          const H=outer?1.87+.82*random():7.33
          masonry(0,H/2-.21,0,len,H+.42,depth,outer?grey:0xb1a78f)
          keep.block(x,z,len,depth,H+.17,yaw)
          const n=Math.ceil(len/1.53)
          for(let j=0;j<n;j++){
            const along=((j+.5)/n-.5)*len,chip=.11+random()*(outer?.59:.2)
            b(along,H+chip/2,0,len/n-.038,chip,depth-.08,j%3?stone:grey)
            if(j%3===1)b(along,H-1.11,depth/2,.13,.83,.09,dark)
            if(random()<.29){
              add(S,along,H-.63,depth*.52,2.31,2.35,.61,0x50663b)
              add(S,along+.26,H*.41,depth*.52,1.07,H,.62,0x5d713d)
              add(S,along-.69,H*.69,depth*.52,1.36,1.55,.59,0x657f41)
            }
          }
        }
        if(!k){
          panel(-half,-2.22);panel(2.22,half)
        }else panel(-half,half)
      }
      keep.set()
      if(outer){
        for(const s of sides)for(const t of sides){
          add(drum,s*U,1.78,t*V,6.8,4.04,6.8,stone)
          cylinder(s*U,3.82,t*V,7.13,.24,grey)
          keep.block(s*U,t*V,6.8,6.8,3.94)
          keep.perch(s*U,t*V,3.94)
          for(let i=0;i<10;i++){
            offset(s*U,0,t*V,i*PI/5)
            b(0,2.37,3.36,.19,.81,.11,dark)
          }
          keep.set()
        }
        for(const s of sides){
          masonry(s*3.13,1.82,V+.5,1.83,4.31,4.11,stone)
          keep.block(s*3.13,V+.5,1.83,4.11,3.98)
        }
        masonry(0,3.77,V+.5,4.46,1.34,4.09,red)
        keep.block(0,V+.5,4.46,4.09,4.45,0,3.1)
      }else{
        // A clear, through passage, with the three shields above its point.
        for(const s of sides)for(let i=0;i<7;i++)
          b(s*2.47,.23+i*.45,V,.51,.433,3.21,red)
        for(let i=0;i<24;i++){
          const x=((i+.5)/24-.5)*4.44
          const y=3.12+1.92*Math.sqrt(1-(abs(x)/2.23)**1.11)
          b(x,(y+7.5)/2,V,.188,7.5-y,depth,stone)
          b(x,y+.17,V,.215,.48,3.25,red)
        }
        keep.block(0,V,4.44,depth,7.5,0,3.1)
        for(const i of [-1,0,1]){
          b(i*.91,6.14,V+1.53,.74,.87,.32,pale)
          b(i*.91,6.16,V+1.72,.5,.61,.094,red)
          for(const s of sides)b(i*.91,6.16,V+1.781,.51,.071,.04,cream,0,.92*s)
        }
        keep.perch(0,V,7.5)
      }
    }
    lanes(keep,'Camino de San Martín',[
      [4.1,[0,7.3],[0,20],[0,33],[0,49],[-4,70],[-17,76]],
      [4.9,[177,44],[121,67],[63,81],[3,80],[-17,76],[-68,61],[-116,55],[-171,57]],
      [2.4,[0,12],[12,12],[16,8],[16,-6],[13,-13],[-12,-13],[-16,-8],[-16,9],[-11,12],[0,12]]
    ])
    for(let i=0;i<76;i++){
      const s=i%2?1:-1,z=random()*51-25.5,x=s*(26.4+random()*8.55)
      keep.set(x,z)
      add(i%3?S:rubble,0,.23,0,1.8,.66+random(),1.24,i%3?0x728244:stone,i)
    }
    cart(keep,-10,41,.93)
    street(keep,[[-18,38],[22,40],[11,43],[33,37],[-32,44],[-42,15],[-41,-9],[42,-4]])
    grove(keep,78,50,73)
    finish('Muskiz • Castillo de Muñatones')
  }
  munatones()
  function neighbours(name,people){
    fixedParts(scene,'Muskiz • '+name,parts=>{
      for(const [i,[x,z,a]] of people.entries()){
        parts.place(x,ground(x,z)+.02,z,a)
        const p={...outfit(i+1),skin:0xd19a74,hat:0x282728,workshirt:true,
          coat:i%2?0xa57e64:0xdedbc8}
        walker(parts,p,0,.052,0,.19,.04)
      }
    })
  }
  // Coastal chapel, with the single-bell gable added in 1859.
  function socorro(){
    const hill=frame(-5527,17,-6965,.08)
    masonry(0,2.1,0,7.88,5.02,14.4,cream)
    masonry(0,.27,0,8.05,.74,14.55,grey)
    add(G,0,4.6,0,8.93,2.37,15.43,roof)
    b(0,6.98,0,.24,.21,15.45,red)
    hill.block(0,0,8.89,15.42,7.08)
    hill.perch(0,0,7.085)
    for(const side of sides){
      offset(0,0,0,side<0?PI:0)
      add(gable,0,4.56,7.725,8.92,2.4,1,cream)
      for(const s of sides){
        b(s*2.15,5.69,7.755,5,.155,.14,oak,0,-s*.49)
        b(s*3.86,2.31,7.16,.33,4.61,.3,pale)
      }
      offset(0,0,0,side*PI/2)
      for(let j=-2;j<=2;j++){
        b(j*3.2,4.47,4.12,.21,.23,.74,oak)
        if(abs(j)===2)continue
        b(j*3.2,3.01,3.94,1.08,1.72,.13,stone)
        inlay(j*3.2,3.01,4.018,.81,1.47,glass)
        for(const s of sides)b(j*3.2+s*.18,3.01,4.061,.049,1.5,.063,iron)
        b(j*3.2,2.15,4,1.21,.16,.28,grey)
      }
    }
    hill.set()
    plankDoor(0,.08,7.21,1.74,2.52)
    for(const s of sides){
      b(2.42*s,1.85,7.21,1.02,1.09,.24,stone)
      inlay(2.42*s,1.85,7.348,.81,.82,dark)
      for(let i=-1;i<=1;i++)b(2.42*s+i*.22,1.85,7.39,.05,.87,.053,iron)
      masonry(s*.72,7.44,7.18,.44,2.87,.79,cream)
    }
    masonry(0,6.83,7.18,2.18,.31,1.04,pale)
    b(0,8.36,7.18,1.19,.152,.19,oak)
    const bell=new T.CylinderGeometry(.27,.47,1,14)
    add(bell,0,7.88,7.18,.87,.72,.87,0x80643b)
    cylinder(0,7.55,7.18,.91,.11,0xb28e52)
    cylinder(0,7.39,7.18,.15,.23,iron)
    masonry(0,8.86,7.18,2.07,.38,.99,pale)
    for(const s of sides)b(s*.55,9.3,7.18,1.45,.21,1.2,roof,0,-s*.48)
    b(0,10.03,7.18,.078,1.28,.074,iron)
    b(0,10.24,7.18,.74,.074,.073,iron)
    hill.block(0,7.18,2.25,1.2,10.68)
    hill.perch(0,7.18,10.67)
    masonry(-5.41,1.57,-3.18,3.18,3.58,5.38,pale)
    b(-5.46,3.51,-3.18,3.79,.22,6,roof,0,.26)
    hill.block(-5.46,-3.18,3.79,6,4.1)
    lanes(hill,'Senda de la ermita',[
      [2.4,[0,7.25],[0,12],[-7,17],[-17,15],[-26,6],[-36,-2],[-68,-4]]
    ])
    grove(hill,26,12,17)
    for(let i=0;i<95;i++){
      const a=i*2.39996,r=18+random()*27
      const [x,z]=hill.point(sin(a)*r,cos(a)*r)
      place(x,ground(x,z)-.48,z,a)
      const scale=1.6+random()*5.13
      add(rubble,0,0,0,scale,scale*.76,scale*.83,i%2?grey:0x716d5f,a,.3,.2)
    }
    finish('Muskiz • Ermita del Socorro')
  }
  socorro()

  function boat(x,z,a,tint){
    const y=ground(x,z)
    const skiff=frame(x,y,z,a)
    b(0,.14,0,.16,.28,7.92,oak)
    b(0,.38,0,1.17,.23,5.87,ash)
    const beam=v=>1.15*(1-(v/4)**2)
    for(const s of sides){
      for(let j=0;j<16;j++){
        const v=-3.75+.5*j,u=beam(v)
        const angle=atan2(s*(beam(v+.25)-beam(v-.25)),.5)
        for(const [h,c] of [[.28,oak],[.49,tint],[.7,tint],[.91,cream]]){
          const height=h+.023*v*v
          b(s*u*(h*.3+.739),height,v,.111,.227,.54/cos(angle),c,angle,-s*.29)
        }
        b(s*u*1.03,1.05+.023*v*v,v,.148,.098,.54/cos(angle),oak,angle)
      }
      b(0,.93,s*4,.14,1.41,.2,ash,0,0,s*.14)
      b(.47*s,1.01,0,.088,.088,4.54,ash,s*.078)
      b(.65*s,1.01,2.41,.216,.075,.91,ash,s*.078)
    }
    for(let i=-2;i<=2;i++)b(0,.83+.02*i*i,1.21*i,2*beam(1.21*i),.14,.36,ash)
    skiff.block(0,0,2.22,8,1.46)
    skiff.perch(0,0,.9)
    for(const s of sides)b(0,.02,1.76*s,3.26,.24,.32,oak)
  }
  function arena(){
    boat(-5010,-6873,1.23,0x2d675c)
    boat(-5024,-6869,1.71,0x8e4533)
    neighbours('Pescadores',[[-5004,-6872,1.89],[-5002.8,-6872.46,-1.34]])
    // Rack with hung nets and wooden floats above the high water mark.
    place(-5014,ground(-5014,-6864),-6864,-.08)
    for(let j=-1;j<=1;j++)b(j*4,.71,0,.12,2.16,.111,oak)
    for(let j=0;j<=32;j++){
      const x=j*.25-4,h=1.56-.27*abs(sin(x*PI/4))
      b(x,h-.41,0,.024,.91,.02,iron)
      if(j%2===0)b(x,h,0,.16,.086,.084,ash)
      if(j===32)continue
      const tilt=(h-1.56+.27*abs(sin((x+.25)*PI/4)))*4
      for(let i=0;i<=4;i++)b(x+.125,h-.2*i-.125*tilt,0,.27,.023,.02,i?iron:oak,0,-tilt)
    }
    obstacle(-5014,-6864,8,.13,ground(-5014,-6864)+1.78,-.08)
    for(let i=0;i<330;i++){
      const x=-5370+random()*744,z=beachLine(x)+89+random()*81
      const y=ground(x,z)
      place(x,y-.07,z,i)
      add(S,0,0,0,2+random()*5,.77+random(),3,i%3?0x9f9e52:0x888943)
      for(let j=0;j<4;j++)b(j*.2,.36,-.2,.085,.93,.079,0xb3a966,0,j*.21-.56)
    }
    finish('Muskiz • La Arena')
    // High-tide foam moves over the gently sloped intertidal strip.
    const pos=[],col=[],idx=[]
    for(let i=0;i<=360;i++){
      const x=-5360+i*2,z=beachLine(x),w=1+.22*sin(i/8)+.14*sin(i/3)
      const fade=Math.min(1,i/22,(360-i)/22)
      for(const [d,c,alpha] of [[2,0xfdf4c8,0],[.1,0xffffea,.82],[-2,0xeefff3,.51],[-5,0xaedacc,.21],[-11,0xabc8ac,0]]){
        const color=new T.Color(c)
        pos.push(x,.022,z+d*w+.59*sin(i*1.7))
        col.push(color.r,color.g,color.b,alpha*fade)
      }
      const k=i*5
      if(i)for(let j=k;j<k+4;j++)idx.push(j,j+1,j-4,j-4,j-5,j)
    }
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geometry.setAttribute('color',new T.Float32BufferAttribute(col,4))
    geometry.setIndex(idx)
    const foam=new T.Mesh(geometry,new T.MeshBasicMaterial({transparent:true,vertexColors:true,
      depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-2}))
    foam.material.forceSinglePass=true
    foam.name='Muskiz • Rompiente de La Arena'
    foam.userData.gpu=true
    scene.add(foam)
    onFrame(scene,t=>{
      foam.position.y=tide(t)
      foam.position.z=foam.position.y/.044+.53*sin(t*1.7)
    })
  }
  arena()
  function cottage(site,u,v,width,depth,h,a,tone,colour,hip=false){
    site.set(u,v,a)
    const rise=width*.27,z=depth/2
    add(wall,0,h/2-.69,0,width,h+1.38,depth,tone)
    masonry(0,-.4,0,width+.14,2,depth+.14,grey)
    add(hip?H:G,0,h,0,width+1.2,rise,depth+1.2,colour)
    b(0,h+rise,0,.24,.21,(depth+1.2)*(hip?.42:1),red)
    const floors=Math.floor(h/2.95)
    for(let k=0;k<4;k++){
      offset(0,0,0,k*PI/2)
      const r=k%2?width/2:z,span=k%2?depth:width
      b(0,h-.19,r,span+.56,.27,.39,oak)
      if(!hip&&!(k%2)){
        add(gable,0,h-.04,r+.61,width+1.22,rise+.03,1,tone)
        b(0,h+.66,r+.63,.77,.62,.12,dark)
        for(const s of sides)b(s*width*.24,h+rise*.5,r+.666,hypot(width*.5+.52,rise),.18,.13,oak,0,-s*.46)
      }
      for(const s of sides)b(s*(span/2-.2),h/2,r,.42,h,.16,pale)
      for(let f=0;f<floors;f++)for(let j=-1;j<=1;j++){
        const x=span*.294*j,y=(f+.57)*h/floors
        if(!k&&!f&&!j){plankDoor(0,0,r,1.67,2.38);continue}
        inlay(x,y,r+.022,1.23,1.62,stone)
        inlay(x,y,r+.047,.97,1.33,glass)
        b(x,y-.8,r+.087,1.38,.13,.26,pale)
        if(!k&&f)for(const s of sides)b(x+s*.77,y,r+.08,.43,1.39,.13,0x405e4e)
      }
    }
    site.set(u,v,a)
    masonry(-width*.22,h+rise-.66,-depth*.27,.76,2.52,.8,pale)
    b(-width*.22,h+rise+.61,-depth*.27,1,.19,.99,red)
    b(-width*.22,h+rise+.72,-depth*.27,.61,.039,.65,dark)
    site.block(u,v,width+1.18,depth+1.18,h+rise+.11,a)
    site.perch(u,v,h+rise+.106)
  }
  function riverReach(site,center,radius,level,start,end){
    const riffles=kit.paint(256,(fill,grey,shade,patch)=>{
      shade(0,0,256,256,[[0,'#506657'],[.21,'#67897a'],[.45,'#4e7473'],
        [.6,'#54797d'],[.78,'#6a8c7c'],[1,'#506657']],true)
      for(let i=0;i<950;i++){
        const x=random()*256,y=random()*256
        const hue=i%6?'#9ecec246':'#caf3e7ae'
        patch(x,y,random()*14+6,i%2?'#344e4333':'#d7e4c916')
        fill(x,y,random()*11+2,.25+random(),hue)
      }
    },18)
    const river=walkway(scene,'Muskiz • Barbadún',new T.MeshLambertMaterial({
      map:riffles.map,color:riffles.map?0xffffff:0x538781,side:T.DoubleSide}))
    const edge=(z,s)=>{
      const [x,t]=site.point(center(z)+radius*s,z)
      return [x,level,t,(s+1)/2,z/13]
    }
    for(let i=start;i<end;i+=2)river.quad(edge(i,-1),edge(i+2,-1),edge(i+2,1),edge(i,1))
    const water=river.finish()
    delete water.userData.walkway
    if(riffles.map)onFrame(scene,t=>{riffles.map.offset.y=-(t*.047)%1})
  }
  function forgeBridge(site){
    const v=28,u=stream(v)
    riverReach(site,stream,9,32.36,-136,110)
    // The flume is foreshortened. The outlet is low enough to see the
    // tailwater falling into the channel from beneath the bridge.
    site.set()
    masonry(13.13,-1,3.14,2.88,2,4.27,grey)
    b(14.65,-.79,3.14,.11,1.79,3.78,0x83b4ab)
    for(let i=0;i<24;i++)b(14.73,-.84,1.34+.155*i,.079,1.81,.064,i%2?0xaacabe:0x89b6b3)
    const foam=new T.IcosahedronGeometry(.5)
    movingParts(scene,'Muskiz • Salpicaduras del canal',(t,{place,add})=>{
      const [x,z]=site.point(14.73,3.14)
      place(x,32.36,z)
      for(let j=0;j<31;j++){
        const phase=(t*.94+j*.736)%1
        add(foam,phase*.83,.067+.1*sin(phase*PI),sin(7*j)*1.78+phase*.28,
          .67-phase*.34,.23-phase*.12,.3,j%3?0xb5ddd5:0xeff5e3,j)
      }
    })
    for(let i=0;i<260;i++){
      const sign=i%2?1:-1,z=random()*186-106
      if(abs(z-28)<4.5||sign<0&&z> -31&&z<7)continue
      const x=stream(z)+sign*(5.64+random()*3.92)
      const [X,Z]=site.point(x,z),y=ground(X,Z)
      place(X,y-.13,Z,i)
      if(i%5===1&&y>33&&abs(z)>34)tree(0,0,0,5+random()*6,true)
      else if(i%3)add(S,0,.16,0,1.41+random(),1.42,1.59,i%2?0x657337:0x48703f,i)
      else add(rubble,0,.23,0,2.1,1.42,1.33,i%2?0x737167:0x88816a,i)
    }
    site.set(u,v)
    // Follow the arch on the flight surface, including both approaches.
    const deck=walkway(scene,'Muskiz • Puente de El Pobal',
      new T.MeshLambertMaterial({color:0xc9ae83,side:T.DoubleSide}))
    const height=x=>.1+2.03*(1-(x/13)**2)
    const paving=(x,s)=>{
      const [X,Z]=site.point(u+x,v+s*1.78)
      return [X,34+height(x),Z]
    }
    for(let i=-26;i<26;i++){
      const x=(i+.5)*.5,h=height(x),slope=atan2(height(x+.25)-height(x-.25),.5)
      const arch=t=>-2.94+4.32*Math.sqrt(Math.max(0,1-(t/7.25)**2))
      const y=abs(x)<7.25?arch(x): -3.5
      const dy=arch(x+.25)-arch(x-.25)
      masonry(x,(y+h)/2-.045,0,.504,h-y-.09,3.54,grey)
      b(x,h-.16,0,.538,.22,3.56,stone,0,slope)
      deck.quad(paving(x-.25,-1),paving(x-.25,1),paving(x+.25,1),paving(x+.25,-1))
      for(const s of sides){
        b(x,h+.26,s*1.69,.526,.71,.36,stone,0,slope)
        b(x,h+.65,s*1.69,.516,.13,.42,pale,0,slope)
        if(abs(x)<=7.25)b(x,y+.13,s*1.79,hypot(.512,dy),.5,.21,i%2?pale:stone,0,atan2(dy,.5))
      }
    }
    deck.finish().userData.underside=33.12
    for(const s of sides)for(let i=-3;i<=3;i++)
      site.block(u+i*3.72,v+s*1.69,3.72,.38,height(i*3.72)+.71,0,1.08)
    for(const s of sides)site.block(u+s*10.15,v,5.72,3.55,0)
    site.block(u,v,12,3.55,1.38,0,1.07)
    for(const s of sides)site.block(u+s*6.86,v,1.72,3.55,1.05)
    site.perch(u,v+1.69,2.84)
  }
  function wheel(site){
    site.set()
    // One wheel drives the hammer. The flume is shortened and its near
    // side opened to show the mechanism and the two rims from the river.
    const water=0x6aada3
    masonry(7.16,1.86,-14.5,3.2,6.42,29,grey)
    for(const s of sides){
      masonry(7.16+s*1.39,5.31,-14.5,.42,.71,29,stone)
      masonry(7.16+s*1.39,2.31,.53,.42,5.02,1.21,stone)
    }
    b(7.16,5.21,-14.5,2.38,.11,29,water)
    for(const s of sides)b(7.16+s*.78,5.15,.84,.15,.47,1.97,oak,0,0,.08)
    b(7.16,5.14,1.01,1.47,.16,2.37,water,0,0,.09)
    b(7.16,3.14,1.62,1.26,.19,4.12,water,0,0,1.31)
    for(let j=0;j<7;j++)b(6.64+j*.17,3.12,1.75,.074,.11,4.15,0xbee0ca,0,0,1.31)
    masonry(8.42,1.04,3.14,.75,2.52,1.21,stone)
    b(8.42,2.34,3.14,.84,.27,1.34,oak)
    b(7.09,2.66,3.14,4.7,.42,.42,oak)
    b(10.21,.04,3.14,9.12,.15,3.9,water)
    for(const s of sides)masonry(10.22,.13,3.14+s*2.08,9.14,.43,.28,grey)
    site.block(7.16,-14.5,3.18,29,5.66)
    site.block(7.16,3.14,3.24,6.29,5.21)
    const [x,z]=site.point(7.16,3.14)
    movingParts(scene,'Muskiz • Rueda del mazo',(time,{place,add,b,disk})=>{
      const phase=time*.73
      place(x,36.66,z,0,phase)
      add(disk,0,0,0,.93,2.78,.93,ash,0,PI/2)
      for(let j=0;j<20;j++){
        const a=j*PI/10,c=cos(a),s=sin(a)
        for(const t of sides){
          b(t*.69,2.14*c,2.14*s,.15,.22,.71,oak,0,0,a)
          if(j%2===0)b(t*.69,1.18*c,1.18*s,.146,2.04,.17,ash,0,0,a)
          b(t*.78,2.14*c,2.14*s,.07,.092,.098,iron,0,0,a)
        }
        b(0,2.32*c,2.32*s,1.52,.46,.104,j%2?ash:oak,0,0,a+.16)
      }
    })
  }
  function pobal(){
    const works=frame(-8899,34,-2627)
    forgeBridge(works)
    // Separate roof heights distinguish the workshop and charcoal stores.
    for(const [x,w,d,h] of [[0,11,17,4.77],[-11.3,11.6,23,6.31]]){
      works.set(x,0)
      masonry(0,h/2-.53,0,w,h+1.06,d,0xb6a78e)
      const rise=w*.256
      add(G,0,h,0,w+1,rise,d+1,roof)
      b(0,h+rise,0,.32,.28,d+1.04,red)
      for(const s of sides){
        offset(0,0,0,s===1?0:PI)
        add(gable,0,h-.039,d/2+.52,w+.99,rise+.03,1,stone)
        b(0,h+.73,d/2+.54,1.29,.58,.092,dark)
        for(const t of sides){
          b(t*w*.27,h-.96,d/2,.83,.68,.084,dark)
          b(t*w*.27,h-1.36,d/2,.97,.14,.24,pale)
          b(t*w*.24,h+rise/2,d/2+.57,hypot(w/2+.5,rise),.19,.18,oak,0,-t*.45)
        }
        plankDoor(0,.045,d/2,2.3,2.64)
        offset(0,0,0,s*PI/2)
        for(let j=-2;j<=2;j++){
          b(j*d*.18,h-.91,w/2,1.3,.7,.074,dark)
          for(const t of sides)b(j*d*.18+t*.24,h-.91,w/2+.078,.061,.72,.084,oak)
        }
      }
      works.block(x,0,w+.94,d+.98,h+rise+.15)
      works.perch(x,0,h+rise+.14)
    }
    works.set()
    masonry(-5.47,4.18,0,.6,8.52,23.72,stone)
    b(-5.47,8.51,0,.86,.27,23.89,red)
    for(const s of sides){
      b(-11.3+s*3.14,8.43,-2,7.08,.54,.73,stone,0,-s*.46)
      b(-11.3+s*3.14,8.71,-2,7.14,.21,.9,red,0,-s*.46)
    }
    masonry(-10.68,9.6,5.61,1.51,5.2,1.61,0xaf7759)
    b(-10.68,12.24,5.61,1.82,.38,1.95,red)
    b(-10.68,12.45,5.61,1.21,.066,1.37,dark)
    works.block(-10.68,5.61,1.82,1.95,12.5)
    works.perch(-10.68,5.61,12.49)
    wheel(works)
    cottage(works,-34,-7,14,14,9.7,.01,cream,0x98462f,true)
    cottage(works,-34,-19.53,10.26,10,4.43,-PI/2,stone,roof)
    lanes(works,'Caminos de la ferrería',[
      [3.8,[stream(28)-12.8,28],[-1,28],[-21,29],[-34,28],[-36,16],[-34,0]],
      [3.4,[0,8.5],[0,14],[-1,28]], [3.25,[-11.3,11],[-11.3,19],[-9,28]],
      [3.54,[stream(28)+12.85,28],[49,28],[63,38],[77,58],[112,81]],
      [3,[-34,28],[-57,29],[-83,32],[-130,44]],
      [2.5,[-34,8],[-25,8],[-20,10],[-18,23],[-16,29]]
    ])
    // Bread ovens, split logs and two charcoal heaps on the service court.
    for(const s of sides){
      works.set(-24,4+s*2.27)
      masonry(0,.46,0,3.24,1.08,3.3,grey)
      add(rubble,0,1,0,3.24,2.8,3.27,red)
      b(0,1.34,1.49,.87,.64,.21,dark)
      b(0,1.04,1.74,1.15,.13,.71,stone)
      works.block(-24,4+s*2.27,3.24,3.3,2.25)
      works.set(-16.41,16.3+s*2.13)
      for(let i=0;i<32;i++)
        add(rubble,(random()-.5)*2.1,random()*.79,.94*sin(i),.95,.89,.92,i%2?iron:dark,i)
    }
    works.set(-23,12)
    for(let j=0;j<5;j++)for(let i=0;i<7-j;i++)
      b((i-3+j/2)*.24,.13+j*.22,random()*.27,.23,.22,2.66,i%2?ash:oak)
    for(let i=0;i<148;i++){
      const a=i*2.39996,r=58+random()*80
      const u=sin(a)*r,v=cos(a)*r
      if(abs(u-stream(v))<9||abs(v-28)<5||abs(u)<29&&v>0&&u>0&&r<72)continue
      const [x,z]=works.point(u,v)
      place(x,ground(x,z)-.13,z,a)
      tree(0,0,0,5.6+random()*8.61,i%4===0)
    }
    cart(works,-23,23,.81)
    street(works,[[-27,20],[-40,17],[-12,35],[-4,35],[5,21],[-23,-24],[-6,-28]])
    neighbours('Ferrones',[[-8897,-2616,1.3],[-8895.6,-2615.7,-1.7],[-8931,-2622,1.7]])
    finish('Muskiz • Ferrería de El Pobal')
  }
  pobal()
  // Housing along the two main lanes and the irrigated plots behind it.
  function cart(site,u,v,turn){
    site.set(u,v,turn)
    for(let j=-4;j<=4;j++)b(j*.163,.89,0,.151,.13,2.85,ash)
    b(0,.72,0,2.12,.16,.17,iron)
    for(const s of sides){
      for(let j=-2;j<=2;j++)b(s*.71,1.31,j*.62,.074,.88,.08,oak)
      for(let j=0;j<3;j++)b(s*.71,1.08+.22*j,0,.071,.18,2.91,ash)
      b(s*.57,.53,1.92,.1,.11,4.52,oak,0,0,.23)
      for(let j=0;j<18;j++){
        const a=j*PI/9
        b(s*.94,.72+.66*cos(a),.66*sin(a),.14,.11,.25,iron,0,0,a)
        if(j%2===0)b(s*.94,.72+.34*cos(a),.34*sin(a),.081,.68,.069,oak,0,0,a)
      }
      b(0,1.27,s*1.36,1.46,.65,.14,oak)
    }
    for(let j=0;j<9;j++)add(S,.36*sin(j),1.46+.21*sin(j*6.92),cos(j),.92,.77,.94,j%2?0xcaac67:0xc2a260,j)
    site.block(u,v,1.93,2.84,1.91,turn)
  }
  function street(site,points){
    for(const [i,[u,v]] of points.entries()){
      site.set(u,v,i)
      tree(0,-.08,0,5.6+random()*3.32)
      for(let j=0;j<4;j++)add(S,sin(j),.26,cos(j),1.22,.84,1.33,j%2?0x5d7339:0x688344,j)
    }
  }
  function village(site,homes,plots){
    for(const [i,[u,v,a,w=11,d=12,h=6.8]] of homes.entries()){
      cottage(site,u,v,w,d,h,a,[cream,0xe7d2b1,0xd5b996,0xdca67c,0xeee0ca][i%5],
        [0x9b4838,roof,0x854632,0x974f40][i%4],i%4===0)
      if(i%4&&h>=6){
        site.set(u,v,a)
        const z=d/2+.63
        b(0,3.28,z,w*.82,.23,1.31,oak)
        b(0,4.19,z+.62,w*.82,.12,.12,oak)
        for(let j=-12;j<=12;j++)b(w*.0335*j,3.76,z+.62,.063,.87,.062,ash)
        for(const s of sides){
          b(s*w*.4,3.76,z+.1,.071,.87,.071,oak)
          b(s*w*.4,4.19,z,.12,.12,1.3,oak)
          b(s*w*.33,2.77,z, .16,.16,1.53,oak,0,0,-.55)
        }
      }
    }
    for(const [u,v,a] of plots){
      site.set(u,v,a)
      for(let j=-3;j<=3;j++){
        b(j*1.41,.006,0,1.1,.14,13.3,0x87623e)
        for(let i=0;i<14;i++){
          const c=[0x88a141,0x677a3d,0x477040,0x688344][(j+4)%4]
          add(S,j*1.41,.25,i*.92-5.98,.86,.51+random()*.41,.83,c,i)
        }
      }
      for(const s of sides){
        for(let i=-4;i<=4;i++)b(s*5.2,.51,i*1.73,.14,1.1,.14,oak)
        for(const h of [.41,.86])b(s*5.2,h,0,.11,.11,13.92,ash)
        for(let i=-1;i<=1;i++)tree(s*7.46,-.08,i*5.72,4.6+random()*1.7)
      }
    }
  }
  function portico(site,u,v,length,turn=0){
    site.set(u,v,turn)
    b(0,4.27,0,length,.23,4.65,roof,0,0,.22)
    b(0,3.68,1.69,length,.24,.31,oak)
    for(let i=0;i<=4;i++){
      const x=(i/4-.5)*(length-1)
      masonry(x,.45,1.69,.55,.91,.55,stone)
      b(x,2.2,1.69,.25,2.88,.25,oak)
      for(const s of sides)b(x+s*.38,3.29,1.69,1.02,.16,.17,ash,0,s*.71)
      site.block(u+x*cos(turn)+1.69*sin(turn),v-x*sin(turn)+1.69*cos(turn),.38,.38,3.66,turn)
    }
    site.block(u,v,length,4.62,4.89,turn,3.53)
  }
  const cap=coat(new T.ConeGeometry(.707,1,4).rotateY(PI/4),cutStone,2,2)
  const bellShape=new T.CylinderGeometry(.28,.5,1,12)
  function belfry(site,x,z,w,h,top,spire){
    site.set(x,z)
    masonry(0,h/2-.2,0,w,h+.4,w,stone)
    for(const y of [.6,h*.55,h-.19])b(0,y,0,w+.43,.29,w+.43,pale)
    for(const s of sides)for(const t of sides){
      b(s*(w/2-.29),h*.5,t*(w/2-.29),.69,h,.69,pale)
      masonry(s*(w/2-.43),h+top/2,t*(w/2-.43),.92,top,.92,stone)
    }
    for(let k=0;k<4;k++){
      offset(0,0,0,k*PI/2)
      const span=w/2-.89
      for(let j=0;j<14;j++){
        const x=(j-6.5)*span/7
        const rise=span*Math.sqrt(1-(x/span)**2)
        b(x,h+top-.89-.47*span+.5*rise,w/2-.44,span/7+.012,1.78+.94*span-rise,.89,stone)
      }
      for(let i=0;i<=12;i++){
        const a=i*PI/12
        b((span+.14)*cos(a),h+top-1.78-.94*span+(span+.14)*sin(a),
          w/2+.04,.29,.29*span,.19,i%2?pale:stone,0,a)
      }
      for(const s of sides)b(s*(span+.14),h+1.12,w/2+.04,.32,2.24,.19,pale)
      if(k!==2)kit.opening(0,h*.68,w/2,.67,1.56,dark)
    }
    site.set(x,z)
    b(0,h+top-1.1,0,w-.51,.23,.31,oak)
    b(0,h+3.18,0,.13,2.38,.13,iron)
    add(bellShape,0,h+1.56,0,1.52,1.58,1.52,0xa7814d)
    cylinder(0,h+.84,0,1.69,.17,0x9b7840)
    cylinder(0,h+.54,0,.27,.39,iron)
    b(0,h+top-.07,0,w+.55,.38,w+.55,pale)
    if(spire){
      add(cap,0,h+top+2.36,0,w+.33,4.62,w+.33,stone)
      cylinder(0,h+top+4.71,0,.41,.42,grey)
      b(0,h+top+5.68,0,.085,1.67,.085,iron)
      b(0,h+top+5.98,0,1.07,.084,.085,iron)
    }else{
      add(H,0,h+top+.12,0,w+.81,2.21,w+.81,roof)
      b(0,h+top+2.33,0,.22,.21,(w+.81)*.43,red)
    }
    site.block(x,z,w+.5,w+.5,h+top+(spire?4.8:2.45))
    site.perch(x,z,h+top+(spire?6.51:2.43))
  }
  function sanNicolas(){
    const parish=frame(-5773,12,-6851)
    masonry(0,3.85,0,9.8,8.48,21.8,stone)
    add(G,0,8.08,0,10.94,3.21,22.94,roof)
    b(0,11.31,0,.24,.22,23.08,red)
    parish.block(0,0,10.85,22.9,11.4)
    parish.perch(0,0,11.42)
    for(const side of sides){
      offset(0,0,0,side<0?PI:0)
      add(gable,0,8.04,11.48,10.94,3.25,1,pale)
      for(const s of sides)b(s*4.74,4,10.8,.58,8.02,.52,pale)
      if(side>0){
        plankDoor(0,.1,10.9,2.06,2.72)
        kit.opening(0,5.63,10.92,1.31,2.02,glass,true)
      }
      offset(0,0,0,side*PI/2)
      for(const x of [-7,0,7])kit.opening(x,5.13,4.91,1.39,2.35,glass,true)
      for(const x of [-9.88,-3.55,3.55,9.88])masonry(x,3.32,5,.82,6.69,.71,pale)
    }
    portico(parish,-.62,12.92,10.62)
    portico(parish,-6.99,1.4,22.92,-PI/2)
    belfry(parish,6.27,8.62,5.34,12.83,5.46,false)
    // Triple sundial carved on the projecting corner stone.
    parish.set(8.69,11.49)
    b(0,9.74,0,1.21,.97,.83,pale)
    for(let k=-1;k<=1;k++){
      offset(0,0,0,k*PI/2)
      const r=k?.615:.428
      for(let j=-4;j<=4;j++){
        const a=j*.26,f=k?.36:.47
        b(f*sin(a),10.02-f*cos(a),r,.019,.29,.023,iron,0,a)
      }
      b(0,9.88,r+.23,.031,.034,.56,iron,0,0,.65)
    }
    village(parish,[
      [-25,5,PI/2,11,13,7.22],[-25,-11,PI/2],[-24,-27,PI/2,12,10,6],
      [-53,5,0,13,12],[-52,-11,PI/2,11,14,9.31],[-49,34,PI,13,10],
      [26,-11,-PI/2,13,11,6.87],[43,-11,-PI/2,10,10],
      [25,6,-PI/2,12,11,6.51],[49,8,-PI/2,13,11,9.31]
    ],[[-5,-31,0],[47,34,0],[-46,-31,0]])
    lanes(parish,'Calles de Pobeña',[
      [4.1,[-102,21],[-61,19],[-31,18],[0,20],[23,19],[38,17],[66,21],[127,47]],
      [3.2,[-15,18],[-14,-1],[-13,-21],[-20,-44],[-52,-116]],
      [3.2,[0,20],[0,11]],[3.1,[16,19],[16,8],[14,-22],[23,-55],[59,-69],
        [121,-80],[179,-113]],
      [2.4,[38,17],[36,6],[36,-11],[37,-37],[37,-57]],
      [2.5,[-38,18],[-38,1],[-38,-19],[-35,-46]]
    ])
    street(parish,[[-33,-5],[-31,13],[-11,14],[10,14],[23,-27],[19,27],[-38,27],[7,-14],[26,32]])
    cart(parish,-19,14,1.12)
    grove(parish,86,74,89)
    neighbours('Pórtico de San Nicolás',[[-5773.8,-6834.3,1.51],[-5772.6,-6834.2,-1.62]])
    finish('Muskiz • San Nicolás de Pobeña')
  }
  sanNicolas()
  function townBridge(site){
    riverReach(site,barbadun,19,4.42,-202,202)
    const deck=walkway(scene,'Muskiz • Puente de Somorrostro',
      new T.MeshLambertMaterial({color:0xc2aa85,side:T.DoubleSide}))
    const v=35,u=barbadun(v)
    site.set(u,v)
    const edge=(x,s)=>{
      const [X,Z]=site.point(u+x,v+s*2.7)
      return [X,8.084,Z]
    }
    deck.quad(edge(-22,-1),edge(-22,1),edge(22,1),edge(22,-1))
    deck.finish().userData.underside=6.57
    for(const s of sides){
      const x=s*8
      for(let j=0;j<28;j++){
        const dx=(j-13.5)*.51
        const base=-4.85+4.07*Math.sqrt(1-(dx/7.15)**2)
        b(x+dx,base*.5,0,.511,-base,5.4,stone)
        for(const t of sides)b(x+dx,base+.24,t*2.72,.509,.49,.16,j%2?pale:stone)
      }
      masonry(s*18.49,-2.62,0,6.85,5.24,5.4,grey)
      site.block(u+18.49*s,v,6.85,5.4,0)
      site.block(u+x,v,14.26,5.4,0,0,-1.65)
      masonry(0,.39,s*2.68,44,.8,.41,stone)
      b(0,.86,s*2.68,44,.18,.51,pale)
      site.block(u,v+s*2.68,44,.41,.95,0,-1.45)
      site.perch(u,v+s*2.68,.95)
      cylinder(0,-2.59,s*2.73,2.12,5.19,grey)
    }
    masonry(0,-2.72,0,1.81,5.44,5.48,grey)
    site.block(u,v,1.92,7.24,0)
    for(let i=0;i<263;i++){
      const z=random()*313-151
      if(abs(z-35)<6)continue
      const x=barbadun(z)+(i%2?1:-1)*(13+random()*5.81)
      const [X,Z]=site.point(x,z),y=ground(X,Z)
      place(X,y-.16,Z,i)
      if(y>6&&i%3===0)tree(0,0,0,6+random()*7,true)
      else add(S,0,.36,0,2.46,1.81,1.96,i%2?0x71833e:0x58683f)
    }
  }
  function sanJuan(){
    const church=frame(-7143,8,-4793)
    townBridge(church)
    church.set()
    // A cruciform plan with two lateral chapels, stepped buttresses and
    // two square belfries framing the main portal of San Juan.
    masonry(0,5.42,0,14.44,11.58,37.67,0xb6a28d)
    add(G,0,11.18,0,15.58,4.07,38.74,roof)
    b(0,15.26,0,.29,.26,38.84,red)
    church.block(0,0,15.55,38.8,15.41)
    church.perch(0,0,15.39)
    masonry(0,4.91,-6,36,10.45,12.61,stone)
    add(G,0,10.11,-6,13.66,3.83,37.09,roof,PI/2)
    b(0,13.95,-6,37.1,.22,.26,red)
    church.block(0,-6,37.14,13.66,14.12)
    masonry(0,2.71,-21.6,12.15,5.71,6.24,stone)
    add(H,0,5.55,-21.6,7.15,2.36,13.04,roof,PI/2)
    church.block(0,-21.6,13,7.15,7.91)
    for(const s of sides){
      offset(0,0,0,s===1?0:PI)
      add(gable,0,11.17,19.39,15.58,4.12,1,stone)
      offset(0,0,-6,s*PI/2)
      add(gable,0,10.08,18.55,13.68,3.86,1,pale)
      kit.opening(0,5.98,18.03,1.67,2.92,glass,true)
      for(const t of sides){
        for(let i=0;i<3;i++)masonry(t*5.99,1.55+i*3,18.18-i*.28,1.02,3.1,1.78,pale)
      }
      offset(0,0,0,s*PI/2)
      for(const j of [3.7,10.01])kit.opening(-j*s,7.22,7.24,1.41,2.73,glass,true)
      for(const j of [1.01,6.84,13.09])for(let i=0;i<3;i++)
        masonry(-j*s,1.67+3.28*i,7.71-i*.28,1.02,3.39,1.77,pale)
      belfry(church,s*7.58,17.4,4.48,14.7,5.47,true)
      church.set()
    }
    masonry(0,7.59,19.16,11.39,15.28,1.38,stone)
    for(const y of [.51,8.04,13.54,15.36])b(0,y,19.83,11.41,.4,.61,pale)
    for(const s of sides){
      masonry(s*4.68,7.92,19.85,.88,14.91,.54,pale)
      b(s*3.23,16.28,19.36,4.84,.49,1.52,pale,0,-s*.44)
    }
    kit.opening(0,.24,19.86,5.94,7.08,grey)
    kit.opening(0,.24,19.98,4.72,6.35,pale)
    kit.opening(0,.24,20.13,3.41,5.45,oak)
    for(let i=-6;i<=6;i++)b(i*.24,2.13,20.22,.22,3.8,.132,i%2?oak:ash)
    for(const y of [.6,1.91,3.67])for(const s of sides)b(s*.78,y,20.32,1.36,.121,.089,iron)
    kit.opening(0,9.33,19.91,1.74,3.24,dark)
    const figure=new T.CylinderGeometry(.28,.44,1,9)
    add(figure,0,10.23,20.11,.98,1.72,.86,pale)
    add(S,0,11.34,20.11,.57,.67,.56,pale)
    b(.54,10.64,20.28,.062,2.42,.056,ash)
    b(.54,11.47,20.28,.56,.054,.054,ash)
    b(0,16.78,19.35,.157,3.14,.16,iron)
    b(0,17.83,19.35,1.66,.154,.16,iron)
    church.block(0,19.66,11.48,1.46,18.36)
    church.perch(0,19.35,18.35)
    portico(church,-10.65,7,12.31,-PI/2)
    lanes(church,'Calzada de Somorrostro',[
      [5.06,[-169,7],[-119,28],[-68,35],[-39,35],[-6,35],[35,35],[76,35]],
      [5.06,[120,35],[157,35],[187,45],[241,82]],
      [4.23,[-31,-160],[-32,-84],[-32,-23],[-31,35],[-25,78],[-7,111],[64,134]],
      [3.74,[31,-153],[33,-91],[32,-42],[31,2],[31,35],[40,68],[49,121]],
      [3.97,[-32,-46],[0,-46],[32,-46]],
      [5.83,[0,20],[0,36]]
    ])
    church.set()
    add(kit.gardenPath,0,-.076,27,42,.22,15.71,0xcebb95)
    village(church,[
      [-45,12,PI/2,13,11,9.71],[-46,-9,PI/2],[-47,-27,PI/2,10,14,9.1],
      [-66,18,.12,14,16,6.66],[-85,18,.21,13,13,6.14],
      [-54,49,PI,15,12,9.24],[-71,49,PI,13,11],[-87,52,PI],
      [47,16,-PI/2,14,13,9.3],[47,-6,-PI/2],[53,-27,-PI/2,14,13],
      [21,-59,PI/2,13,10],[44,-67,-PI/2,12,12,9.16],
      [-49,-69,PI/2,12,13],[-50,-91,PI/2],[140,19,0,14,11,9.36],
      [159,20,0,15,13,6.26],[153,54,PI,13,12],[-45,81,PI/2,11,13,6.88]
    ],[[-68,-24,.12],[65,-4,.04],[-5,-72,.02],[143,81,0]])
    for(const s of sides)for(let j=0;j<4;j++){
      church.set(s*(19+j*7.1),49)
      tree(0,0,0,6.65+j*.61)
      for(const t of sides)b(.69*t,.264,-2,.19,.53,.44,iron)
      b(0,.54,-2,2.1,.11,.52,oak)
      b(0,.87,-1.77,2.1,.54,.11,oak)
    }
    neighbours('Plaza de San Juan',[[-7145,-4768,.91],[-7144,-4767.2,-2.27],[-7156,-4766,.37],[-7128,-4750,1.06]])
    cart(church,12,28,1.89)
    cart(church,-40,28,-1.23)
    street(church,[[-24,26],[-23,13],[-23,1],[-28,-35],[-38,-46],[24,-31],[25,-18],
      [24,5],[24,18],[24,27],[42,26],[57,27],[64,17],[53,48],[-98,22],[-47,25],[-68,-9]])
    // Stone benches and clipped verge on either side of the forecourt.
    for(const s of sides){
      church.set(17*s,25)
      for(const t of sides)masonry(t, .21,0,.29,.45,.54,grey)
      masonry(0,.52,0,2.74,.19,.64,pale)
      church.block(17*s,25,2.74,.64,.62)
      church.perch(17*s,25,.62)
      for(let i=0;i<12;i++)add(S,(i-6)*.91,.43,-2,1.35,1.35,1.37,i%2?0x5e733a:0x577542)
    }
    grove(church,103,127,83)
    finish('Muskiz • San Juan de Somorrostro')
  }
  sanJuan()
  function kobaron(){
    const x=-5378,z=-7392,y=20.8
    const site=frame(x,y,z),ore=0x9d4b2f,steel=0x343e43
    // The hand-pushed wagon stage, before the twin mechanised loading
    // galleries of 1908. Interpret the stepped masonry and cantilever.
    for(let i=0;i<4;i++){
      masonry(-3.1+i*2.15,-11.22-i*1.83,0,6.12,21.88-i*3.58,15.93-1.6*i,grey)
    }
    site.block(-.23,0,11.9,15.94,-.22)
    for(const s of sides){
      const v=s*2.3
      for(const h of [-.35,-3.49])b(8.35,h,v,20.54,.34,.34,steel)
      for(let j=0;j<7;j++){
        const u=j*3.27-1.46
        b(u,-1.91,v,.21,3.38,.26,steel)
        if(j<6)for(const incline of sides)
          b(u+1.63,-1.91,v,4.52,.17,.19,steel,0,incline*.766)
        for(const h of [-.48,-3.38])b(u,h,v+s*.17,.49,.43,.089,iron)
        b(u,-.28,0,.26,.23,5.3,steel)
        b(u,.69,v,.119,1.41,.119,steel)
      }
      b(8.34,1.37,v,20.41,.094,.108,steel)
      b(8.34,.73,v,20.41,.084,.093,steel)
      b(6.43,-6.47,v,13.69,.47,.44,steel,0,.5)
      site.block(8.33,v,20.41,.12,1.44,0,-3.76)
    }
    site.block(8.3,0,20.24,4.75,.01,0,-3.76)
    const deck=walkway(scene,'Muskiz • Tablero de El Castillo',
      new T.MeshLambertMaterial({color:oak,side:T.DoubleSide}))
    const edge=(u,v)=>[x+u,y+.062,z+v]
    deck.quad(edge(-3,-2.5),edge(-3,2.5),edge(18.5,2.5),edge(18.5,-2.5))
    deck.finish().userData.underside=y-3.77
    for(let i=0;i<71;i++)b(-2.87+i*.302,-.057,0,.291,.263,5.1,i%3?oak:ash)
    for(const s of sides)b(-1.3,.142,s*.55,38.04,.114,.081,steel)
    for(let i=0;i<36;i++)b(-20.1+i*.485,.049,0,.23,.162,1.86,oak)
    // The end hopper tips onto a sloping timber chute above the hatch.
    for(const s of sides){
      b(17.31,.63,s*.71,2.16,1.23,.12,iron)
      b(21.33,-3.52,s*.72,9.78,.74,.12,oak,0,-.8)
      b(19.77,-2.25,s*1.94,5.41,.13,.14,steel,0,-1.06)
    }
    b(21.33,-3.86,0,9.96,.21,1.59,ash,0,-.8)
    site.block(21.33,0,6.95,1.59,.18,0,-7.3)
    site.perch(10.47,2.3,1.421)
    // Separate stone cells keep the ore graded. Leave the openings on
    // the seaward face clear for the men at the wagon handles.
    masonry(-24,2.98,0,10.22,6.12,34.34,stone)
    for(let j=-2;j<=2;j++){
      const v=j*6.53
      for(const s of sides)masonry(-24+s*4.74,7.44,v,.83,3.29,6.51,grey)
      masonry(-24,7.46,v+3.26,10.68,3.28,.72,grey)
      b(-18.78,1.87,v,.32,2.27,2.76,dark)
      for(const s of sides)b(-18.66,1.88,v+s*1.4,.37,2.42,.23,steel)
      b(-18.51,1.31,v,1.62,.21,2.74,ash,0,-.34)
      for(let k=0;k<23;k++)add(rubble,-24+random()*5.48-2.74,7.91+random()*.72,v+1.4*sin(k),3.7,2.38,2.61,k%2?ore:0x7d432f,k)
    }
    masonry(-24,7.46,-16.3,10.68,3.28,.72,grey)
    site.block(-24,0,10.68,34.34,9.81)
    site.perch(-19.26,3.21,9.09)
    cottage(site,-25,27,9.6,11.5,5.81,PI/2,stone,roof)
    // A shortened railway enters the rock cutting above the storage bins.
    site.set()
    for(const s of sides)b(-34+s*.56,.154,-71,.09,.13,167,steel)
    for(let i=0;i<183;i++)b(-34,.045,12-i*.91,2.12,.166,.22,oak)
    for(let j=0;j<5;j++){
      const v=-27-j*3
      b(-34,.72,v,1.66,.19,2.87,iron)
      b(-34,1.22,v,1.62,1.06,2.34,0x765040)
      for(const s of sides){
        b(-34+s*.82,1.69,v,.12,.17,2.48,steel)
        for(const t of sides)b(-34+s*.61,.47,v+t*.76,.18,.58,.61,steel)
      }
      for(let i=0;i<9;i++)add(rubble,-34+.46*sin(i),1.78,v+.75*cos(i*4),.84,.49,.84,ore,i)
    }
    site.block(-34,-33,1.82,15,2.13)
    // Jointed limestone follows the actual landing mesh. Use the darker
    // tidal stain along the water and leave a gap behind the masonry foot.
    const positions=[],colours=[]
    function rockTriangle(a,b,c){
      const shade=.77+random()*.29
      for(const [u,h,v] of [a,b,c]){
        positions.push(u,h,v)
        const wet=Math.min(1,Math.max(0,h/4))
        const tint=(.5+.5*wet)*shade*(.205+.04*sin(h*1.85+v*.21))
        colours.push(tint,tint*.95,tint*.79)
      }
    }
    let previous
    for(let i=-133;i<=133;i++){
      const v=i*.61,line=[]
      const taper=Math.max(0,Math.min(1,(81-abs(v))/27))
      const face=sin(v*1.3)*.51+sin(v*.45)*.38
      for(let j=0;j<=13;j++){
        const u=-2.21+j*.667
        const rise=taper*Math.min(1,j/2,(13-j)/2)
        const X=x+u,Z=z+v
        line.push([X+rise*(.74+.61*face+random()*.43),ground(X,Z)-.27+rise*(.69+random()*.41),Z])
      }
      if(previous&&abs(v)>5)for(let j=0;j<13;j++){
        rockTriangle(previous[j],line[j],line[j+1])
        rockTriangle(previous[j],line[j+1],previous[j+1])
      }
      previous=line
    }
    const cliffs=new T.BufferGeometry()
    cliffs.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    cliffs.setAttribute('color',new T.Float32BufferAttribute(colours,3))
    cliffs.computeVertexNormals()
    const outcrop=new T.Mesh(cliffs,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
    outcrop.receiveShadow=true
    outcrop.name='Muskiz • Roca de El Castillo'
    scene.add(outcrop)
    for(let i=0;i<142;i++){
      const v=random()*203-105
      if(abs(v)<9)continue
      const u=random()*11-5
      const h=ground(x+u,z+v)
      place(x+u,h-.66,z+v,i)
      const w=1.6+random()*4.21
      add(rubble,0,0,0,w,w*1.06,w*1.37,i%2?0x7c7467:0x666356,i,.51,.45)
    }
    lanes(site,'Acceso al cargadero',[
      [3.1,[-19,27],[-14,27],[-8,21],[-7,12],[-4,3]],
      [3.5,[-14,27],[-19,43],[-29,62],[-48,78],[-61,99]]
    ])
    for(let i=0;i<87;i++){
      const u=-52-random()*59,v=random()*238-152
      if(v>60&&v<105)continue
      place(x+u,ground(x+u,z+v)-.11,z+v,i)
      if(i%4===0)tree(0,0,0,6+random()*6)
      else add(S,0,0,0,3.8,2.1,3.4,i%2?0x767a35:0x687746)
    }
    finish('Muskiz • Cargadero de El Castillo')
    const ship=collier({...kit,scene:{add(hull){
      hull.name='Muskiz • Vapor de Kobaron'
      scene.add(hull)
    }}},{x,z,a:PI,lip:16.5})
    place(ship.x,0,ship.z,PI)
    for(let i=0;i<52;i++)add(rubble,2.27*sin(i),1.64+.42*random(),3.64*cos(i*8),1.87,1.44,2.21,i%3?ore:0x7b3826,i)
    finish('Muskiz • Vapor de Kobaron')
    neighbours('Cargadores',[[x-15,z+4,2.17],[x-8,z-3,.99]])
    const metal=new T.IcosahedronGeometry(.5)
    movingParts(scene,'Muskiz • Vagoneta de El Castillo',(t,parts)=>{
      const {place,b,add,disk}=parts
      const trip=shuttle(t,31.28,1.46,6,1.36),u=trip.distance-16.34
      const pause=31.28/1.46+1.36,elapsed=t%(2*pause+12)-pause
      const tip=Math.max(0,Math.min(1,elapsed,5.5-elapsed))
      place(x+u,y,z)
      b(0,.82,0,2.34,.24,1.39,oak)
      for(const s of sides){
        for(const j of sides)add(disk,j*.78,.47,s*.56,.62,.22,.62,iron,0,0,PI/2)
        b(-1.42,1.04,s*.47,.88,.093,.104,ash,0,-.34)
      }
      const angle=-tip*1.17
      const part=(x,h,v,w,H,d,c)=>b(.96+(x-.96)*cos(angle)-(h-.95)*sin(angle),
        .95+(x-.96)*sin(angle)+(h-.95)*cos(angle),v,w,H,d,c,0,angle)
      part(0,.98,0,2.07,.15,1.45,iron)
      for(const s of sides){
        part(0,1.4,s*.66,2.07,.87,.09,0x774231)
        part(0,1.81,s*.66,2.19,.084,.145,steel)
      }
      part(-.99,1.41,0,.11,.86,1.39,steel)
      const load=elapsed<1?1:elapsed<3?1-(elapsed-1)/2:Math.min(1,Math.max(0,elapsed-pause-7.9))
      part(0,1.06+load*.34,0,1.91,.02+load*.71,1.21,ore)
      const step=sin(trip.travelled*4.81)*trip.pace
      place(x+u-2.11,y+.08,z,PI/2)
      walker(parts,{...outfit(4),skin:0xd19a74,hat:iron,workshirt:true,coat:pale},0,.32*step,.17*step,0,0,
        ()=>({reach:.91,bend:1.55,hold:()=>{}}))
      place(x,y,z)
      for(let i=0;i<63;i++){
        const dt=elapsed-1-i*.036
        const travel=Math.max(0,Math.min(1,dt/1.41))
        const size=dt>=0&&dt<2.76?.16+.1*sin(i*7):.001
        const fall=Math.max(0,dt-1.41)
        add(metal,16.76+8*travel,dt>=0&&dt<2.76?1.26-8.47*travel-6.46*fall*fall:-2,
          .46*sin(i*6.9),size,size,size,ore,i)
      }
    })
  }
  kobaron()
}
