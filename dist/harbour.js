import {wind} from './weather.js'
import {tide} from './weather.js'
import {parapet,quayEnd,bollardX} from './quay.js'
import {waterside} from './tides.js'
import {makeSails,sailPoint,hanks,robands,jibSheet} from './sails.js'
import {circuit,vessel} from './vessels.js'
import {movingParts} from './motion.js'
import {outfit,passenger,walker} from './people.js'
import {smoke} from './smoke.js'
import {bathers} from './bathers.js'
import * as T from './three.js'

function sailor(i){
  return {...outfit(i),workshirt:true,style:i%4?1:2,
    hat:i%4?0x262936:0xdfb977,
    coat:[0xf5e6c6,0x406280,0xb95332,0xe1a141,0x497979][i%5],
    skin:[0xd89865,0xb87752,0xe4ae82][i%3]}
}

// The ferry channel, the iron training wall and summer bathing on El Salto.
// Coordinates are in metres. Static details are baked by neighbourhood.
export function harbour(scene,ground,obstacle,chimneys=[]) {
  const sea=0x1f464b,navy=0x223444,coal=0x2a2a30,iron=0x543f3b,red=0xb73c28,
        wood=0xb17544,teak=0x82492d,brass=0xe7b452,ivory=0xfff0ca,white=0xfff9ec,
        blue=0x28607a,tile=0xad4227
  let positions=[],colors=[],world=new T.Matrix4()
  const cache=new Map(), color=new T.Color(),point=new T.Vector3(),matrix=new T.Matrix4()
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,flatShading:true})
  const fleet=[],flags=[]
  function commit(){
    if(!positions.length)return
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    g.computeVertexNormals(); g.computeBoundingSphere()
    const obj=new T.Mesh(g,mat);obj.castShadow=true;obj.receiveShadow=true;obj.name='El Abra • harbour'
    if(flags.length){
      const points=g.attributes.position,rest=points.array.slice(),list=flags.splice(0)
      fleet.push(t=>{
        for(const {start,x,z} of list)for(let k=start;k<start+18;k+=3){
          const r=(rest[k+2]-z)/1.75
          points.array[k]=x+r*(.43+.71*wind(t)+.19*Math.sin(6*t-r*4))
          points.array[k+1]=rest[k+1]+.14*r*Math.cos(t*5-r*3)
        }
        points.needsUpdate=true
      })
    }
    scene.add(obj);positions=[];colors=[]
    return obj
  }
  function origin(x=0,y=0,z=0,yaw=0,s=1){
    world.makeRotationY(yaw).scale(new T.Vector3(s,s,s)).setPosition(x,y,z)
  }
  function emit(x,y,z){
    point.set(x,y,z).applyMatrix4(matrix);positions.push(point.x,point.y,point.z);colors.push(color.r,color.g,color.b)
  }
  function quad(c,a,b,d,e){
    color.set(c);matrix.copy(world)
    emit(...a);emit(...b);emit(...d)
    if(e){emit(...a);emit(...d);emit(...e)}
  }
  const rot=new T.Quaternion(),up=new T.Vector3(0,1,0),v=new T.Vector3()
  function shape(key,c,x,y,z,w,h,d,q){
    if(!cache.has(key)){
      let g=key===0?new T.BoxGeometry():key<0?new T.ConeGeometry(1,1,-key):new T.CylinderGeometry(1,1,1,key)
      cache.set(key,g.toNonIndexed().attributes.position.array);g.dispose()
    }
    let vertices=cache.get(key)
    matrix.compose(v.set(x,y,z),q||rot.identity(),point.set(w,h,d)).premultiply(world);color.set(c)
    for(let i=0;i<vertices.length;i+=3) emit(vertices[i],vertices[i+1],vertices[i+2])
  }
  const box=(c,...a)=>shape(0,c,...a)
  const cyl=(c,x,y,z,r,h,n=10)=>shape(n,c,x,y,z,r,h,r)
  function rod(c,r,x,y,z,a,b,d,square=false){
    v.set(a-x,b-y,d-z);let len=v.length()
    rot.setFromUnitVectors(up,v.normalize())
    shape(square?0:5,c,(x+a)/2,(y+b)/2,(z+d)/2,r,len,r,rot)
  }
  const beam=(...a)=>rod(...a,true)
  function pennant(x,y,z,c=red){
    flags.push({start:positions.length,x,z})
    quad(c,[x,y,z],[x,y-.54,z],[x+.38,y-.46,z+1.75],[x+.28,y-.13,z+1.05])
  }
  function hull(l,w,h,c,deck,detail=false,floor=h){
    // Stations run from the stem to the transom; raised gunwales flare at the bow.
    let sections=[[-.5,.01,1.18],[-.42,.56,1.04],[-.29,.91,1],[-.13,1,1],[.18,1,1],[.35,.9,1],[.45,.65,1.06],[.49,.38,1.09],[.5,.01,1.09]]
    for(let i=1;i<sections.length;i++){
      let [z,r,a]=sections[i-1],[zz,rr,b]=sections[i];z*=l;zz*=l;r*=w*.5;rr*=w*.5
      let y=a*h,yy=b*h
      // Match the flare of the side planks at the height of the floor.
      const level=floor/h,span=1-(1-level)*.15/.9
      quad(deck,[-r*span,y*level,z],[r*span,y*level,z],[rr*span,yy*level,zz],[-rr*span,yy*level,zz])
      for(let side of [-1,1]){
        let u=r*side,t=rr*side
        const strake=(col,hi,lo,r1,r2)=>quad(col,[u*r1,y*hi,z],[t*r1,yy*hi,zz],[t*r2,yy*lo,zz],[u*r2,y*lo,z])
        strake(c,1,.1,1,.85);strake(red,.1,-.75,.85,.6)
        strake(detail?ivory:wood,1.06,1,1,1)
        if(detail)strake(brass,.89,.86,.99,.99)
        if(detail||l>10)rod(detail?coal:teak,detail ? .09 : .045,u,y*1.06,z,t,yy*1.06,zz)
        // Waterline foam.
        quad(0xaeddd1,[u*.85,.085,z],[t*.85,.085,zz],[t*.85+side*.13,.085,zz],[u*.85+side*.22,.085,z])
      }
    }
  }
  const sources=[...chimneys],crew=[]
  function station(mesh,x,y,z,yaw,helm=false){
    crew.push({mesh,x,y,z,yaw,helm,p:sailor(crew.length)})
  }
  // The helmsman faces across the stern. In his frame the rudder head
  // is aft (-X) and inboard (+Z). Run the tiller through his moving hand.
  function tiller(phase){
    return {
      reach:.45+.32*Math.sin(phase),bend:1.58,
      hold({b},x,y,z){
        const dx=x+1.55,dy=y-.61,dz=z-.68
        const length=Math.hypot(dx,dy,dz)
        b(x-.47*dx,y-.47*dy,z-.47*dz,length*1.06,.068,.068,wood,
          Math.atan2(-dz,dx),Math.asin(dy/length))
      }
    }
  }
  function steam(route,scale){
    origin()
    const funnel={scale,ship:true,phase:route[0]*.73+route[1]*.39}
    sources.push(funnel)
    hull(46,8.6,3.4,navy,wood,true)
    box(ivory,0,4.55,1,6.5,2.45,15);box(teak,0,5.84,1,7.75,.24,16)
    box(ivory,0,6.87,-3.65,5.65,1.95,4.35);box(white,0,7.94,-3.65,6.45,.22,5.15)
    box(wood,0,6.1,-6.05,8.45,.92,1.3)
    for(let i=-3;i<=3;i++)box(sea,i*.77,7.13,-5.84,.63,.95,.1)
    for(let sign of [-1,1]){
      for(let i=-5;i<=6;i++){
        box(sea,sign*3.26,4.84,i*1.13,.06,.88,.74)
        rod(teak,.054,sign*3.81,3.48,i*1.13,sign*3.81,5.81,i*1.13)
        if(i%2===0)box(teak,sign*3.27,4.49,i*1.13,.1,1.9,.89)
        box(coal,sign*4.14,2.62,i*1.45,.14,.33,.4)
      }
      for(let i=0;i<4;i++)box(sea,sign*2.83,7.1,-5.2+1.06*i,.09,.95,.82)
      box(wood,sign*3.78,6.81,1,.09,.1,15.95)
      for(let i=0;i<17;i++)box(white,sign*3.78,6.38,i-7,.055,.9,.055)
      for(let i=0;i<20;i++)box(white,sign*4.2,3.98,i-9.5,.058,.84,.058)
      box(teak,sign*4.2,4.42,.0,.09,.09,20)
      for(let a of [-3,6]){
        let p=sign*4.35
        for(let d of [-1.5,1.5])rod(white,.098,p-sign*.7,5.92,a+d,p+sign*.68,7.74,a+d)
        box(ivory,p,6.77,a,1.28,.57,4.2)
        box(wood,p,7.09,a,1.33,.1,4.24)
        box(teak,p,7.14,a,.94,.06,3.67)
      }
      for(let i=0;i<2;i++){
        let u=sign*1.75,f=3+i*2
        cyl(ivory,u,7,f,.28,2.5);rod(brass,.47,u,8.23,f,u,8.23,f-.85)
        rod(red,.36,u,8.23,f-.84,u,8.23,f-.87)
      }
    }
    cyl(coal,0,9,1,1.09,6.6,16);cyl(tile,0,9.06,1,1.12,4.6,16)
    cyl(brass,0,10.95,1,1.135,.28,16);cyl(coal,0,12.33,1,1.19,.25,16)
    for(let [f,h] of [[-13.5,18],[14.5,15.5]]){
      let s=Math.sign(f)
      box(teak,0,3.94,f+s*2.7,4.8,.86,4)
      box(wood,0,4.42,f+s*2.7,4.6,.12,3.8)
      cyl(wood,0,(h+3.4)/2,f,.15,h-3.4)
      rod(teak,.1,-3,h-3,f,3,h-3,f)
      pennant(0,h,f)
      for(let a of [-1,1]){
        rod(coal,.034,a*3.5,3.72,f-s*3.8,0,h-.8,f)
        rod(coal,.03,a*3,3.74,f+s*2,0,h-2,f)
        rod(wood,.088,0,5.2,f,a*2.7,10.2,f+s*3.9)
        rod(coal,.026,0,h-1,f,a*2.7,10.2,f+s*3.9)
      }
      rod(iron,.042,0,h-.4,f,0,3.94,s*22)
      cyl(iron,0,h-3,f,.84,.61)
    }
    rod(iron,.032,0,17,-13.5,0,14.5,14.5)
    const mesh=commit(),navigate=circuit(route)
    mesh.name='El Abra • vapor'
    mesh.scale.setScalar(scale)
    for(const side of [-1,1]){
      station(mesh,side*3.31,5.96,-4.94,Math.PI-side*.39)
      station(mesh,side*2.45,3.4,side*11.4,side*1.98)
    }
    station(mesh,-3.26,5.96,1.86,-1.54)
    const ship=vessel(mesh,obstacle,13*scale,46*scale,8*scale)
    ship.mast(1,4*scale,5*scale,13)
    ship.mast(-13.5,2.5*scale,3*scale,18)
    ship.mast(14.5,2.5*scale,3*scale,15.5)
    ship.attach(12.46,1,(x,z,y)=>{funnel.x=x;funnel.z=z;funnel.y=y})
    fleet.push(t=>{navigate(mesh,t);ship.sync()})
  }
  steam([2,-210,-78,24,3.4,10],1)
  steam([-3,114,358,25,3.1,144],.78)
  steam([81,-616,-466,38,4.2,68],1.25)

  const sails=makeSails()
  function sail(route,s,i){
    origin()
    const body=[sea,red,navy,blue,wood,ivory][i%6],cloth=[ivory,0xe7ba86,0xb85c37,white][i%4]
    hull(12,3.38,1.3,body,wood)
    cyl(teak,0,7,-1.65,.102,12)
    rod(wood,.08,0,1.62,-4,0,2.35,-7.25)
    rod(wood,.065,0,2.33,-1.65,.97,2.39,4.9)
    rod(iron,.032,0,12.85,-1.65,0,2.35,-7.25)
    // Mast hoops, jib hanks and short lashings around the boom.
    const rope=0x946539
    for(const eye of hanks){
      const main=sailPoint(true,...eye),jib=sailPoint(false,...eye)
      cyl(wood,0,main[1],-1.65,.129,.059,6)
      beam(rope,.046,...main,0,main[1],-1.65)
      beam(brass,.047,...jib,0,jib[1],-7.25+5.6*(jib[1]-2.35)/10.5)
    }
    for(const eye of robands){
      const p=sailPoint(true,...eye),t=(p[2]+1.65)/6.55
      beam(rope,.046,...p,.97*t,2.33+.06*t,p[2])
    }
    // Halyards, tack pennant and sheets led back to the gunwale and stern.
    cyl(brass,0,12.78,-1.65,.135,.12,7)
    rod(rope,.024,...sailPoint(true,1,0),0,12.78,-1.65)
    rod(rope,.024,...sailPoint(false,1,0),0,12.78,-1.65)
    rod(rope,.026,...sailPoint(false,0,0),0,2.35,-7.25)
    rod(rope,.028,...sailPoint(false,...jibSheet),1.61,1.39,-.15)
    rod(rope,.027,1.61,1.39,-.15,1.52,1.39,2.54)
    rod(rope,.026,.94,2.39,4.7,0,1.43,5.31)
    rod(rope,.023,.81,2.39,3.82,0,1.43,5.31)
    for(const [u,y,v] of [[1.61,1.39,-.15],[1.52,1.39,2.54],[0,1.43,5.31],[.94,2.39,4.7]]){
      cyl(teak,u,y,v,.092,.16,6)
      cyl(brass,u,y,v,.096,.043,6)
    }
    for(let a of [-1,1])rod(iron,.028,0,12.15,-1.65,a*1.6,1.32,.64)
    box(teak,0,1.48,2.18,1.63,.49,1.83)
    box(ivory,0,1.77,2.18,1.78,.13,1.98)
    cyl(teak,0,1.64,5.49,.11,.55,7)
    cyl(brass,0,1.88,5.49,.12,.064,7)
    pennant(0,13,-1.65)
    const mesh=commit(),navigate=circuit(route)
    mesh.name='El Abra • velero'
    mesh.add(sails(cloth,ivory))
    mesh.scale.setScalar(s)
    station(mesh,-.68,1.3,3.94,Math.PI/2,true)
    station(mesh,1.04,1.3,-2.77,Math.PI-.26)
    const boat=vessel(mesh,obstacle,3.38*s,12*s,3.25*s)
    boat.mast(-1.65,3*s,5*s,13)
    fleet.push(t=>{navigate(mesh,t);boat.sync()})
  }
  // Keep the entrance to the beach, the pier and the moorings clear.
  const courses=[
    [-55,-113,-79,8,1.32,19,.79],[-33,-308,-262,13,2.1,33,1.15],
    [57,-254,-181,11,1.84,65,.92],[24,-351,-286,16,1.53,29,.76],
    [-50,-438,-366,12,1.87,83,.8],[82,-387,-352,12,1.43,21,1],
    [-141,-621,-538,15,2.05,84,.96],[-26,-637,-505,21,2.16,16,1.26],
    [-53,108,147,8,1.32,11,.84],[46,155,206,10,1.61,8,1.19],
    [52,255,284,9,1.85,45,.72],[-51,283,333,9,1.68,41,.95],
    [35,422,477,17,1.77,12,1.13],[50,332,378,10,1.49,31,.86],
    [-49,410,464,11,1.72,48,.83]
  ]
  courses.forEach((route,i)=>sail(route,route[6],i))
  const lines=[],skiffs=[],moorings=[]
  for(let sign of [-1,1]){
    for(let i=0;i<21;i++){
      let z=58+i*17.8+Math.cos(i*8)*5
      const behindWall=sign<0&&z<quayEnd
      if(behindWall)moorings.push(z)
      else{
        origin(sign*79.16,3,z)
        cyl(coal,0,.31,0,.23,.62,7);cyl(iron,0,.68,0,.31,.16,7)
      }
      if(i%4===0)continue
      let x=sign*(72+Math.sin(12.3*i)*2)
      commit()
      origin()
      // Recess the sole below the thwarts for the seated boatman's feet.
      hull(5.43,1.64,.71,[sea,blue,wood,red,ivory][i%5],teak,false,.36)
      for(let f of [-1,0,1]){
        box(wood,0,.83,f,1.49,.14,.29)
        for(const side of [-1,1])box(teak,side*.64,.56,f,.09,.4,.25)
      }
      cyl(teak,0,.61,-2,.08,.5,6)
      cyl(brass,0,.85,-2,.12,.046,6)
      rod(wood,.047,-.5,.95,-1.86,-.51,.95,1.83)
      box(wood,-.51,.95,1.63,.17,.052,.61)
      const skiff=commit(),s=.86+.14*Math.cos(i)
      const boat=vessel(skiff,obstacle,1.64*s,5.43*s,2.1*s)
      skiffs.push({skiff,p:sailor(skiffs.length),seat:i%3-1})
      skiff.name='El Abra • bote'
      skiff.scale.setScalar(s)
      // Swing about the bow eye, keeping the other end of the line on land.
      const eye=new T.Vector3(0,.83,-2),anchor=new T.Vector3(x,.83*s,z-2*s)
      lines.push({anchor,x:behindWall?bollardX:sign*79.16,z,behindWall})
      fleet.push(t=>{
        anchor.y=.83*s+tide(t)
        const q=t*1.72+z*.43
        skiff.rotation.set(.043*Math.sin(q),.25*Math.sin(i*4.7)+.118*Math.sin(q*.4),.072*Math.cos(q*.85),'YXZ')
        skiff.position.copy(eye).multiplyScalar(-s).applyQuaternion(skiff.quaternion).add(anchor)
        boat.sync()
      })
    }
    commit()
  }
  parapet(scene,obstacle,moorings)
  waterside(scene,lines)
  // The Borrell-Wagner tide gauge, installed in 1883, with its 800 mm dial.
  origin(-82.5,3,-191.6)
  const bronze=0x1f574b
  cyl(0xad9984,0,.14,0,.78,.32,16)
  cyl(0xd8c6ac,0,.35,0,.62,.15,16)
  cyl(bronze,0,.69,0,.31,.54,12)
  cyl(bronze,0,1.98,0,.19,2.16,14)
  for(const y of [.47,.89,1.03,2.79,2.89,3.06])cyl(bronze,0,y,0,y<1 ? .36 : .25,.06,14)
  cyl(bronze,0,3.14,0,.3,.15,14)
  const dialY=3.63
  function disk(c,r,offset,w){
    shape(32,c,offset,dialY,0,r,w,r,rot.setFromAxisAngle(v.set(0,0,1),Math.PI/2))
  }
  disk(bronze,.49,0,.29); disk(brass,.42,.157,.048); disk(ivory,.4,.18,.016)
  for(let i=0;i<40;i++){
    const a=i*Math.PI/20,cs=Math.cos(a),sn=Math.sin(a),len=i%5 ? .335 : .279
    beam(coal,.011,.19,dialY+.38*cs,.38*sn,.19,dialY+len*cs,len*sn)
  }
  disk(coal,.039,.213,.03)
  cyl(bronze,0,4.15,0,.085,.14)
  obstacle(-82.5,-191.6,1.3,1.3,7.2)
  commit()
  // The 1824 pilot station stood next to the dial. The 1882 photograph
  // shows a cylindrical lookout, an annex and an open timber gallery.
  origin(-90,3.1,-188)
  const ochre=0xc4a680, trim=0xf7e6bd, soot=0x514039
  cyl(ochre,0,4.12,0,2.58,8.24,24)
  for(const [y,r,h] of [[.37,2.83,.74],[3.47,2.74,.31],[7.86,2.78,.33],[8.24,2.96,.53],[9.31,2.96,.16]])cyl(trim,0,y,0,r,h,24)
  cyl(soot,0,8.54,0,2.73,.09,24)
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12
    box(ochre,2.78*Math.sin(a),8.88,2.78*Math.cos(a),.775,.82,.27,rot.setFromAxisAngle(up,a))
    if(i%4===0){
      box(soot,2.58*Math.sin(a),5.94,2.58*Math.cos(a),.4,.71,.12,rot.setFromAxisAngle(up,a))
      box(trim,2.61*Math.sin(a),5.55,2.61*Math.cos(a),.54,.11,.26,rot.setFromAxisAngle(up,a))
    }
  }
  box(ochre,0,1.56,4.55,5.34,3.12,5.37)
  box(soot,0,3.16,4.49,5.85,.23,5.99)
  box(wood,0,3.31,4.49,5.96,.12,6.14)
  for(const side of [-1,1]){
    for(let j=0;j<3;j++){
      const z=2.6+j*1.86
      box(trim,side*2.7,1.69,z, .17,1.8,1.17)
      box(sea,side*2.8,1.68,z,.08,1.52,.94)
      box(trim,side*2.86,1.86,z,.06,.07,1)
      box(trim,side*2.86,1.68,z,.06,1.54,.07)
    }
    box(trim,side*1.67,1.69,7.26,1.04,1.69,.12)
    box(sea,side*1.67,1.69,7.34,.84,1.43,.08)
  }
  box(teak,0,1.23,7.28,1.38,2.52,.15)
  box(trim,0,2.57,7.34,1.73,.19,.29)
  box(soot,0,4.43,2.53,1.1,2.12,.2)
  function balustrade(x,z,dx,dz,n){
    beam(trim,.135,x,4.36,z,x+dx*n,4.36,z+dz*n)
    for(let i=0;i<=n;i++){
      const u=x+dx*i,v=z+dz*i
      box(trim,u,3.87,v,.13,1.17,.13)
      if(i<n)for(let j=0;j<2;j++)beam(trim,.078,u,3.4+j*.9,v,u+dx,4.3-j*.9,v+dz)
    }
  }
  balustrade(-2.89,7.41,1.445,0,4)
  for(const sign of [-1,1])balustrade(sign*2.89,7.41,0,-1.48,4)
  obstacle(-90,-188,6,6,12.55)
  obstacle(-90,-183.4,6,6,7.6)
  commit()
  // Two levels of Evaristo Churruca's breakwater. The full length is condensed
  // here, preserving an iron approach followed by a masonry head.
  const rock=0x958476, coping=0xcbb396, dark=0x674e44
  origin(-80,0,-135)
  for(let group=0;group<5;group++){
    let start=-60-group*100
    box(rock,0,.09,start-50,6.2,1.65,100)
    box(coping,0,.99,start-50,6.45,.16,100)
    box(wood,0,2.94,start-50,5.45,.18,100)
    box(dark,0,2.78,start-50,5.34,.18,100)
    for(let side of [-1,1]){
      let x=side*2.58
      for(let j=0;j<20;j++){
        let z=start-j*5
        box(iron,x,1.96,z,.23,1.94,.23)
        box(dark,x,1.15,z,.38,.21,.38)
        box(iron,x,3.56,z,.09,1.13,.09)
        beam(iron,.092,x,2.79,z,x,1.09,z-5)
        beam(iron,.092,x,1.09,z,x,2.79,z-5)
        box(0x665756,side*3.26,-.34,z,1.3,1.42+.33*Math.sin(j*16),4.89)
      }
      box(iron,x,4.1,start-50,.12,.115,100)
      box(iron,x,3.55,start-50,.067,.067,100)
      box(iron,x,2.95,start-50,.25,.28,100)
    }
    commit()
  }
  box(rock,0,.82,-635,8.33,4,150)
  box(coping,0,2.94,-635,8.57,.25,150)
  box(dark,-3.78,3.52,-635,.77,1.24,150)
  box(coping,-3.78,4.19,-635,.94,.2,150)
  box(iron,3.9,4.09,-635,.14,.14,150)
  for(let j=0;j<30;j++)box(iron,3.9,3.53,-560-j*5,.105,1.13,.105)
  cyl(rock,0,1,-703,7.5,4.1,16)
  cyl(coping,0,3.03,-703,7.6,.36,16)
  // La Punta, as photographed in 1900. A low shelter below the circular
  // lantern, four lamp positions on the yard and the depth signal above.
  origin(-80,3.22,-838)
  box(ochre,0,1.65,0,6.52,3.34,6.52)
  for(let side of [-1,1]){
    for(let i=-1;i<=1;i++){
      const k=i*2.1
      box(soot,k,i?1.73:1.22,side*3.29,1.1,i?1.61:2.46,.11)
      box(soot,side*3.29,i?1.73:1.22,k,.11,i?1.61:2.46,1.1)
      if(i){
        box(trim,k,1.8,side*3.36,1.1,.09,.08)
        box(trim,side*3.36,1.8,k,.08,.09,1.1)
      }
    }
    for(const k of [-2.87,0,2.87]){
      beam(iron,.12,side*3.24,2.38,k,side*4.2,3.32,k)
      beam(iron,.12,k,2.38,side*3.24,k,3.32,side*4.2)
    }
  }
  box(iron,0,3.38,0,8.72,.22,8.72)
  shape(-4,0x60544c,0,3.94,0,6.09,1.02,6.09,rot.setFromAxisAngle(up,Math.PI/4))
  cyl(ivory,0,6.51,0,1.05,5.02,18)
  for(const [y,r] of [[5.24,1.11],[6.49,1.15],[7.91,1.36],[8.47,1.58],[8.91,2.09]])cyl(iron,0,y,0,r,.16,20)
  cyl(0xe7b773,0,10.02,0,.89,2.13,16)
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,u=Math.sin(a),v=Math.cos(a)
    cyl(iron,u*.91,10.01,v*.91,.046,2.16,5)
    cyl(iron,u*2,9.51,v*2,.048,1.13,5)
    for(const y of [9.44,10.02])rod(iron,.041,u*2,y,v*2,2*Math.sin(a+Math.PI/6),y,2*Math.cos(a+Math.PI/6))
    beam(iron,.1,u,7.63,v,u*2,8.89,v*2)
  }
  shape(-16,iron,0,11.26,0,1.13,.56,1.13)
  cyl(iron,0,14.22,0,.074,5.62)
  rod(iron,.07,0,14.15,-2.39,0,14.15,2.39)
  for(const z of [-1.98,-.66,.66,1.98]){
    cyl(0xf5cb80,0,13.82,z,.174,.52)
    shape(-8,iron,0,14.12,z,.34,.16,.34)
    cyl(iron,0,13.53,z,.22,.09)
  }
  for(const s of [-1,1]){
    rod(iron,.025,0,16.88,0,0,14.15,s*2.39)
    rod(iron,.021,0,14.15,s*2.39,0,3.55,s*4.15)
  }
  shape(20,coal,0,15.69,0,.51,.086,.51,rot.setFromAxisAngle(v.set(0,0,1),Math.PI/2))
  obstacle(-80,-520,7.5,650,4.2)
  obstacle(-80,-838,9,9,20.4)
  commit()

  // The bathing cabins cluster along the balneario, leaving the rocks bare.
  let state=3025
  const roll=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  for(const [row,start,count] of [[0,-244,13],[0,-291,16],[1,-284,7],[1,-312,10],[2,-302,6]]){
   for(let i=0;i<count;i++){
    const z=start-i*3.15+roll()*.24
    const x=(z> -281?-123:-138)+row*4.6+roll()*.9+1.2*Math.sin(z/8)
    const y=ground(x,z),scale=.79+roll()*.18
    const paint=[tile,blue,sea,0xc2975a,0x745246,navy,0x807461,0x526776][Math.floor(roll()*8)]
    const canvas=roll()>.41
    origin(x,y,z,roll()*.26-.08,scale)
    box(wood,0,-.12,0,2.7,.6,2.75)
    box(canvas?white:paint,0,1.29,0,2.51,2.25,2.5)
    for(let j=-3;j<=3;j+=2){
      box(paint,0,1.3,j*.35,2.55,2.26,.16)
      box(paint,j*.35,1.3,0,.16,2.26,2.54)
    }
    box(teak,1.29,1.05,0,.07,1.87,.87)
    box(wood,1.31,1.04,0,.056,1.76,.76)
    box(wood,1.65,-.15,0,.8,.4,1.31)
    for(let a of [-1,1]){
      quad(ivory,[-1.25,2.4,a*1.25],[1.25,2.4,a*1.25],[0,3.32,a*1.25])
      quad(i%3?ivory:paint,[0,3.38,-1.4],[0,3.38,1.4],[a*1.48,2.35,1.4],[a*1.48,2.35,-1.4])
    }
    if(row===1&&i%4===1&&z< -322){
      let u=x+7+Math.sin(i)*1.4,h=ground(u,z)
      origin(u,h,z)
      cyl(wood,0,1,0,.047,2.1,6)
      for(let j=0;j<12;j++){
        let a=j*Math.PI/6,b=(j+1)*Math.PI/6
        quad(j%2?ivory:paint,[0,2.32,0],[1.57*Math.sin(a),1.72,1.57*Math.cos(a)],[1.57*Math.sin(b),1.72,1.57*Math.cos(b)])
      }
    }
    obstacle(x,z,2.55,2.55,y+3.4*scale)
   }
  }
  commit()
  const drift=smoke(scene,sources)
  const swim=bathers(scene,ground)
  function animateHarbour(t){
    for(const move of fleet)move(t)
    swim(t)
    drift(t)
  }
  animateHarbour(0)
  movingParts(scene,'El Abra • boteros',(t,parts)=>{
    for(const [i,{skiff,p,seat}] of skiffs.entries()){
      const phase=t*(.89+.07*(i%5))+i*2.3
      passenger(parts,p,.08,.9,seat,seat>0?Math.PI:0,phase,skiff)
    }
  })
  movingParts(scene,'El Abra • marineros',(t,parts)=>{
    for(const [i,{mesh,x,y,z,yaw,helm,p}] of crew.entries()){
      const phase=t*(.68+.061*(i%7))+i*1.84
      parts.place(x,y,z,yaw,0,1,mesh)
      const glance=helm?.84+.36*Math.sin(phase):.65*Math.sin(phase)
      walker(parts,p,0,0,0,glance,.16*Math.cos(phase*1.41),helm?tiller(phase):undefined)
    }
  })
  return animateHarbour
}
