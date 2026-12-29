import {districts} from './districts.js'
import {bilbaoQuays} from './bilbao-quays.js'
import {trainera} from './trainera.js'
import {buildGetxo} from './getxo.js'
import {buildMuskiz} from './muskiz.js'
import {buildSestao} from './sestao.js'
import {buildZierbena} from './zierbena.js'
import {portalada} from './portalada.js'
import {casaTorre} from './casa-torre.js'
import {campoGrande} from './campo-grande.js'
import {mamariga} from './mamariga.js'
import {santurceQuay} from './santurce-quay.js'
import {sanJorge} from './san-jorge.js'
import {serantes} from './serantes.js'
import {ridgePaths} from './serantes-paths.js'
import {movingParts} from './motion.js'
import {minutes} from './weather.js'
import {threshold} from './threshold.js'
import {canopy,leafClusters,trunk as fork} from './foliage.js'
import {estates} from './estates.js'
import {azeta} from './azeta.js'
import {hoyos} from './hoyos.js'
import {hill} from './hill.js'
import {abaro} from './abaro.js'
import * as THREE from './three.js';

// Estuary landmarks circa 1900. A modelling interpretation, dimensions approximate.
// Santa María after the 19th-century tower repairs; the medieval Torre de
// Salazar is still encased in its 1890s residence (before the 1934 fire).
export function landmarks(scene,ground,obstacle,chimneys=[]){
  let seed = 541, rnd=()=> (seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296;
  const pick=a=>a[Math.floor(rnd()*a.length)], pi=Math.PI;
  const B=new THREE.BoxGeometry(), C=new THREE.CylinderGeometry(.5,.5,1,12),
  S=new THREE.IcosahedronGeometry(.5), P=new THREE.ConeGeometry(.5,1,8),
  D=new THREE.SphereGeometry(.5,16,8,0,2*pi,0,pi/2);
  function hip(frac){
    const points=[[-.5,0,-.5],[.5,0,-.5],[.5,0,.5],[-.5,0,.5],[0,1,-frac],[0,1,frac]];
    const geo=new THREE.BufferGeometry();
    const pos=[0,4,1, 1,4,5, 1,5,2, 2,5,3, 3,5,4, 3,4,0, 0,1,2, 0,2,3].flatMap(i=>points[i]);
    geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.computeVertexNormals();return geo;
  }
  const H=hip(.21), G=hip(.5);
  const mat=new THREE.MeshLambertMaterial({flatShading:true}), batches=new Map(), o=new THREE.Object3D;
  // Deterministic baked relief. Keep the planting/building RNG independent.
  let weatherSeed=4108;
  const weather=()=>((weatherSeed=Math.imul(weatherSeed,1664525)+1013904223>>>0)/4294967296);
  const materials=new Map();
  function paint(size,fn,noise=12){
    if(typeof document==='undefined')return mat;
    const c=document.createElement('canvas');c.width=c.height=size;
    const ctx=c.getContext('2d');
    function fill(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
    function grey(k){let f=k|0;return 'rgb('+f+','+f+','+f+')'}
    function shade(x,y,w,h,stops,horiz=false){
      const g=ctx.createLinearGradient(x,y,x+(horiz?w:0),y+(horiz?0:h));
      stops.forEach(([t,color])=>g.addColorStop(t,color));
      fill(x,y,w,h,g);
    }
    function patch(x,y,r,ink){
      const g=ctx.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,ink);g.addColorStop(1,'rgba(32,22,13,0)');
      fill(x-r,y-r,2*r,2*r,g);
    }
    fill(0,0,size,size,'#fff');fn(fill,grey,shade,patch);
    const pixels=ctx.getImageData(0,0,size,size),p=pixels.data;
    for(let j=0;j<p.length;j+=4){
      let n=(weather()+weather()-1)*noise;
      p[j]+=n;p[j+1]+=n;p[j+2]+=n;
    }
    ctx.putImageData(pixels,0,0);
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
    t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;
    return new THREE.MeshLambertMaterial({map:t});
  }
  function coat(geo,m,u=1,v=1){
    const uv=geo.attributes.uv;
    if(uv)for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*u,uv.getY(i)*v);
    materials.set(geo,m);return geo;
  }
  const cutStone=paint(256,(r,g,fade,patch)=>{
    r(0,0,256,256,'#96897a');
    for(let j=0;j<16;j++){
      let x=-(weather()*38|0),y=j*16;
      while(x<256){
        let w=19+(weather()*31|0);
        const c=weather()*37+214;
        r(x+1,y+1,w-1,15,g(c));r(x+1,y+1,w-2,1,'#ffffffa0');
        r(x+1,y+2,1,13,'#65544840');
        if(weather()<.35)r(x+1,y+1,w-1,13,'#cea27126');
        x+=w;
      }
    }
    for(let i=0;i<28;i++)patch(weather()*256,weather()*256,weather()*39,'#382a1d37');
  },27);
  const tile=paint(256,(r,g,fade)=>{
    r(0,0,256,256,'#886549');
    for(let j=0;j<16;j++)for(let i=0;i<32;i++){
      const x=i*8,y=j*16;
      const v=weather()*40+210;
      fade(x,y,8,16,[[0,g(v*.69)],[.23,g(v)],[.48,g(v+15)],[1,g(v*.87)]],true);
      r(x,y,8,2,'#38231352');r(x,y+15,8,1,'#ffe4c350');
    }
  },18);
  const stuccoMap=paint(256,(r,g,fade,patch)=>{
    for(let j=0;j<70;j++)patch(weather()*256,weather()*256,weather()*25,'#57361814');
    fade(0,0,256,256,[[0,'#331808b0'],[.08,'#421c0c0b'],[.58,'#b3834100'],[.87,'#733f2011'],[1,'#2e1b0991']]);
    fade(0,0,256,256,[[0,'#35160438'],[.06,'transparent'],[.94,'transparent'],[1,'#35160438']],true);
  },15);
  const garden=paint(256,(r,g,fade,patch)=>{
    for(let j=0;j<240;j++)patch(weather()*256,weather()*256,7+weather()*22,weather()<.5?'#86250622':'#132a2028');
    const edge=[[0,'#1522168f'],[.07,'transparent'],[.93,'transparent'],[1,'#1721198f']];
    fade(0,0,256,256,edge);fade(0,0,256,256,edge,true);
    for(let i of [25,231])for(let j of [56,185])patch(i,j,40,'#0f210ec7');
    for(let i=1;i<6;i++)r(58-4*i,69-4*i,140+8*i,118+8*i,'#18140821');
  },41);
  const street=paint(256,(r,g,fade,patch)=>{
    for(let j=0;j<150;j++)patch(weather()*256,weather()*256,5+weather()*35,'#5b3e2928');
    fade(0,0,256,256,[[0,'#5242319c'],[.09,'#7b553711'],[.5,'#893b1109'],[.91,'#7b553711'],[1,'#5242319c']],true);
    for(let x of [57,94,168,205]){
      r(x-3,0,8,256,'#5841301b');
      for(let j=0;j<256;j+=5)r(x+weather()*3,j,3,5,'#58361a1c');
    }
  },33);
  const foliage=paint(128,(r,g,fade,patch)=>{
    for(let i=0;i<280;i++)patch(weather()*128,weather()*128,3+weather()*12,weather()<.5?'#192e1d93':'#cbac4645');
    fade(0,0,128,128,[[0,'#efaf2211'],[.36,'transparent'],[1,'#080f0ad9']]);
  },79);
  const windowMap=paint(128,(r,g,fade)=>{
    fade(0,0,128,128,[[0,'#4c4846'],[.28,'#abb9bf'],[.62,'#738788'],[1,'#3c484d']]);
    for(let i of [0,63,125])r(i,0,3,128,'#2a1c17');
    for(let j of [0,39,83,125])r(0,j,128,3,'#422f26');
    r(0,0,128,8,'#1d130bbb');r(0,0,8,128,'#1d130b52');
    for(let i of [10,74])r(i,5,9,115,'#fff4d527');
  },9);
  const wall=coat(B.clone(),stuccoMap),lawnBox=coat(B.clone(),garden);
  const roads=coat(B.clone(),street,1,8),crossRoad=coat(B.clone(),street,1,14);
  const gardenPath=coat(B.clone(),street),glazing=coat(new THREE.PlaneGeometry(),windowMap);
  const roofSheet=coat(B.clone(),tile,1,5),churchStone=new Map();
  function rock(w,h,d,battered=false){
    const scale=t=>t<3?.32:t<8?.9:t<14?1.5:t<23?2.4:t<40?4.4:6;
    const key=[scale(w),scale(h),scale(d),battered].join();
    if(!churchStone.has(key)){
      const geo=B.clone(),uv=geo.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*scale(i<8?d:w),uv.getY(i)*scale(i>=8&&i<16?d:h));
      // Bridge piers flare towards the footing. Keep the block courses
      // level and share the same tapered mesh across similar spans.
      if(battered){
        const pos=geo.attributes.position;
        for(let i=0;i<pos.count;i++)if(pos.getY(i)<0){
          pos.setX(i,pos.getX(i)*1.1);
          pos.setZ(i,pos.getZ(i)*1.32);
        }
        geo.computeVertexNormals();
      }
      churchStone.set(key,coat(geo,cutStone));
    }
    return churchStone.get(key);
  }
  for(const g of [H,G]){
    const pos=g.attributes.position,uv=[];
    for(let i=0;i<pos.count;i++){
      const front=i<3||i>=9&&i<12;
      uv.push((front?pos.getX(i):pos.getZ(i))*(g===G?6:2.55),pos.getY(i)*1.33);
    }
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));coat(g,tile);
  }
  coat(S,foliage);
  const leafPos=S.attributes.position,offsets=new Map();
  for(let i=0;i<leafPos.count;i++){
    const x=leafPos.getX(i),y=leafPos.getY(i),z=leafPos.getZ(i),key=[x,y,z].join();
    if(!offsets.has(key))offsets.set(key,.81+weather()*.37);
    const s=offsets.get(key);leafPos.setXYZ(i,x*s,y*s,z*s);
  }
  S.computeVertexNormals();
  const local=new THREE.Matrix4(), basis=new THREE.Matrix4();
  let frame=new THREE.Matrix4();
  function place(x,y,z,r=0){basis.makeRotationY(r).setPosition(x,y,z);frame=basis}
  function offset(x,y,z,r=0){frame=local.makeRotationY(r).setPosition(x,y,z).premultiply(basis)}
  function add(g,x,y,z,w,h,d,c,ry=0,rz=0,rx=0){
    o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');o.scale.set(w,h,d);o.updateMatrix();
    if(!batches.has(g))batches.set(g,[]);
    batches.get(g).push([o.matrix.clone().premultiply(frame),c]);
  }
  let inParish=true;
  function b(x,y,z,w,h,d,c,ry=0,rz=0,rx=0){
    let g=B;
    if(inParish){
      if(c===roof&&d>12)g=roofSheet;
      else if((h>=4.4||w>29&&d>16)&&Math.min(d,w)>.5)g=rock(w,h,d);
    }
    add(g,x,y,z,w,h,d,c,ry,rz,rx);
  }
  // Flat details keep the repeated window joinery economical in a flyover.
  const pane=new THREE.PlaneGeometry(), trunk=new THREE.CylinderGeometry(.5,.5,1,5);
  const inlay=(x,y,z,w,h,c)=>add(c===glass?glazing:pane,x,y,z,w,h,1,c===glass?(weather()<.16?0x897568:weather()<.4?0x516775:0x73929d):c);
  const cylinder=(x,y,z,w,h,c)=>add(C,x,y,z,w,h,w,c);
  const stone=0xc5a57c, sun=0xe2cb9e, shade=0x947457, arch=0x483d39,glass=0x3f555c, wood=0x674232, roof=0x934938, cream=0xffedc7,slate=0x4c5963;
  const crown=canopy(.5),branches=coat(fork(),new THREE.MeshLambertMaterial({vertexColors:true}))
  const tree=(x,y,z,h,slim=false)=>{
    add(slim?trunk:branches,x,y+h*.25,z,.28,h*.55,.28,0x594433,x+z);
    const size=(slim?.25:.67)*h;
    add(crown,x,y+h*.65,z,size,h*.78,size,pick([0x637b49,0x536e46,0x859345,0x436849,0x56764a]),rnd()*2);
    if(!slim)for(let i=0;i<3;i++){
      const a=i*2.09+weather()*.56;
      add(crown,x+Math.sin(a)*size*.35,y+(weather()*.19+.51)*h,z+Math.cos(a)*size*.35,
        size*.66,h*(.36+weather()*.19),size*.63,weather()<.5?0x78944f:0x658153,a);
    }
    if(!slim)add(crown,x+size*.17,y+h*.8,z-.15,size*.68,h*.43,size*.7,pick([0x8a9c50,0x738a4d,0x809651]),rnd()*2);
  };
  function finish(name='Santa María • Las Arenas'){
    for(const [g,items] of batches){
      const m=new THREE.InstancedMesh(g,materials.get(g)||mat,items.length);
      items.forEach(([mx,c],i)=>{m.setMatrixAt(i,mx);m.setColorAt(i,new THREE.Color(c));});
      m.userData.cullSmallParts=g===B||g===C
      if(g===crown)leafClusters(scene,m,.5)
      m.castShadow=g!==pane&&g!==glazing;m.receiveShadow=true;
      m.name=g===roads||g===crossRoad?'Las Arenas streets':name;scene.add(m);
    }batches.clear();
  }
  // Arched window on the local +Z face.
  function opening(x,y,z,w,h,c,tracery=false){
    const r=w*.5, top=y+h-r;
    b(x,y+(h-r)/2,z,w,h-r,.12,c);
    add(C,x,top,z,w,.12,w,c,0,0,pi/2);
    b(x,y,z,w+.54,.2,.42,sun);
    b(x,y-.14,z,w+.35,.13,.22,0x8a705b);
    if(tracery)for(let j=1;j<=4;j++)b(x,y+j*(h-r)/5,z+.071,w,.067,.073,0x232d2d);
    for(let j=0;j<8;j++){
       const a=(j+.5)*pi/8;
       b(x+Math.cos(a)*(r+.08),top+Math.sin(a)*(r+.08),z+.03,.22,(r+.1)*.41,.24,j%3?sun:stone,0,a);
    }
    for(let s of [-1,1])b(x+s*(r+.08),(top+y)/2,z+.03,.16,h-r,.23,sun);
    if(tracery){
      b(x,y+h*.49,z+.08,.13,h,.14,sun);
      b(x,top-.16,z+.09,w,.12,.16,sun);
      for(let s of [-1,1])b(x+s*r*.48,top+r*.38,z+.09,.11,r*1.19,.14,sun,0,s*.82);
    }
  }
  const cx=-184, cz=306, cy=ground(-200,cz)+.6;
  place(cx,cy,cz,pi/4);
  // End the retaining wall at the underside of the paving so only one
  // surface is visible at floor level.
  const slab=.56, wallHeight=16;
  b(0,-slab-wallHeight/2,0,41,wallHeight,57,shade);
  b(0,-slab/2,0,41.6,slab,57.6,0xd5bc98);
  b(0,.33,28.25,40,.72,.7,stone);

  function churchStairs(){
    // Follow the terrace, then turn 45° to meet the road at (-170,282).
    // The last flight runs along world +X, so its foot is level across the road.
    const width=4.4, outer=20.5+width, centre=outer-width/2, rail=width/2-.2;
    const count=15, tread=.29, lastCount=18, lastTread=.32;
    const turn=-12.7, cut=width*Math.SQRT1_2, run=count*tread, rest=1.65;
    const lower=turn-.7, middle=lower-run-rest, upper=middle-run;
    const footX=cx+(outer+turn)*Math.SQRT1_2+lastCount*lastTread;
    // The paving is 18 cm above the terrain. Allow a final riser onto it.
    const rise=(cy-ground(footX,282)-.18)/(2*count+lastCount+1);
    for(const [start,end] of [[-28.5,upper-width],[upper,28.5]]){
      b(20,.35,(start+end)/2,.72,.75,end-start,stone);
      b(20,.78,(start+end)/2,.99,.16,end-start,sun);
    }
    function parapet(x,y,z,length,angle=0){
      b(x,y+.3,z,.4,.68,length,stone,angle);
      b(x,y+.69,z,.53,.15,length,sun,angle);
    }
    function post(x,y,z){
      b(x,y+.17,z,.57,1.4,.57,stone);
      b(x,y+.91,z,.68,.14,.68,sun);
    }
    // One wedge shared by both cheek walls and the bed under every flight.
    const wedge=coat(B.clone(),cutStone);
    const pos=wedge.attributes.position,uv=wedge.attributes.uv;
    for(let i=0;i<pos.count;i++){
      const y=pos.getY(i)>0?-pos.getZ(i):-3;
      pos.setY(i,y);
      if(!wedge.attributes.normal.getY(i))uv.setY(i,y*.48);
    }
    wedge.computeVertexNormals();
    function flight(count,tread){
      const length=count*tread,drop=count*rise;
      add(wedge,0,-drop/2-1.15*rise,length/2,width-.8,drop,length,shade);
      for(let i=0;i<count;i++){
        const y=-(i+1)*rise,z=(i+.5)*tread,lip=i===count-1?0:.024;
        b(0,y-rise/2-.025,z,width-.78,rise-.05,tread,0xb99b78);
        b(0,y-.025,z+lip/2,width-.78,.05,tread+lip,0xdec7a3);
      }
      for(const s of [-1,1]){
        add(wedge,s*rail,.65-drop/2,length/2,.4,drop,length,0xb29070);
        b(s*rail,.69-drop/2,length/2,.53,.15,Math.hypot(length,drop),sun,0,0,Math.atan2(drop,length));
      }
      frame=basis;
    }
    // Top landing butts up against the projecting paving of the forecourt.
    b(centre,-4.6,upper-width/2,width,8.8,width,0xb29070);
    b(centre+.15,-.1,upper-width/2,width-.3,.2,width,0xd5bc98);
    parapet(centre,0,upper-width+.2,width,pi/2);
    parapet(centre+rail,0,upper-width/2,width);
    for(const s of [-1,1])post(centre+s*rail,0,upper);
    offset(centre,0,upper);
    flight(count,tread);
    const midY=-count*rise,turnY=2*midY;
    b(centre,midY-4,middle+rest/2,width,8,rest,0xb29070);
    for(const s of [-1,1])parapet(centre+s*rail,midY,middle+rest/2,rest);
    offset(centre,midY,middle+rest);
    flight(count,tread);

    // Chamfer the landing so each flight meets it across its full width.
    const plan=new THREE.Shape();
    plan.moveTo(20.5,-lower);plan.lineTo(outer,-lower);plan.lineTo(outer,-turn);
    plan.lineTo(outer-cut,-turn-cut);plan.lineTo(20.5,-turn-cut);
    const corner=new THREE.ExtrudeGeometry(plan,{depth:7,bevelEnabled:false});
    corner.rotateX(-pi/2);
    add(coat(corner,cutStone,.15,.15),0,turnY-7,0,1,1,1,0xc5a57c);
    parapet(centre+rail,turnY,(lower+turn)/2,turn-lower);
    parapet(centre-rail,turnY,(lower+turn+cut)/2,turn+cut-lower);
    parapet(20.5+(width-cut)/2,turnY,turn+cut-.2,width-cut,pi/2);
    offset(outer-cut/2,turnY,turn+cut/2,pi/4);
    for(const s of [-1,1]){
      post(s*rail,0,0);
      post(s*rail,-lastCount*rise,lastCount*lastTread);
    }
    flight(lastCount,lastTread);

    // Follow the descent instead of extending the terrace height over the street.
    for(const [from,to,y] of [[upper-width,middle,0],[middle,lower,midY],[lower,turn+cut,turnY]]){
      const z=(from+to)/2;
      obstacle(cx+(centre+z)*Math.SQRT1_2,cz+(z-centre)*Math.SQRT1_2,width,to-from,cy+y+1,pi/4);
    }
    const footZ=cz+(turn+cut-outer)*Math.SQRT1_2;
    obstacle(footX-lastCount*lastTread/2,footZ,lastCount*lastTread,width,cy+turnY+1);
  }
  churchStairs();
  for(let z of [-22,-18,14,20,25])tree(17.5,0,z,5+rnd()*4,true);
  // Nave, sanctuary, chapels and flying buttresses in five bays.
  b(0,7.3,0,23,14.6,40,stone); b(0,10.75,0,11.8,21.5,40,0xceb48d);
  b(0,21.41,0,12.36,.48,40.5,sun);add(G,0,21.65,0,12.6,3.6,41,roof);
  b(0,25.26,0,.38,.23,41,0xb25835);
  for(const s of [-1,1]){
    b(s*8.8,15.66,0,7.15,.47,40.6,roof,0,-s*.37);
    b(s*11.45,14.41,0,.86,.44,40.4,sun);
    b(s*11.45,14.05,0,.81,.23,40.4,0x927654);
    b(s*5.92,21.03,0,.47,.23,40.4,0x927654);
    b(s*14.51,9.57,-4,.45,.35,32.1,0x98745b);
    b(s*12,5,-4,5,10,31.8,stone);
    b(s*12,10.7,-4,5.8,.52,32.3,roof,0,-s*.34);
    for(let i=0;i<=5;i++){
      const z=i*8-20;
      b(s*12.1,8.7,z,2.4,17.4,1.68,i%2?0xb49772:stone);
      b(s*13.52,6,z,2.25,12,1.88,stone);
      b(s*12.1,17.34,z,2.62,.44,1.95,shade);
      b(s*9.08,18.36,z,7.15,1.03,1.3,sun,0,-s*.38);
      b(s*6.04,18.1,z,.83,6.5,1.34,stone);
      if(i<5){
        offset(s*5.94,0,z+4,s*pi/2); opening(0,17.3,0,2.35,3.42,glass,true);
        offset(s*(i===4?11.56:14.56),0,z+4,s*pi/2);
        if(i===0)opening(0,0,0,4,7,arch);
        else opening(0,i===4?7:3.4,0,2.55,5,glass,true);
        frame=basis;
      }
    }
  }
  // Three-sided apse.
  for(let i=-1;i<=1;i++){
    offset(Math.sin(i*pi/4)*5.9,0,20+Math.cos(i*pi/4)*5.9,i*pi/4);
    b(0,10.73,-1.46,5.02,21.46,2.92,stone);
    b(0,21.5,0,5.2,.44,.62,sun);
    opening(0,14,.04,2.35,5.65,glass,true);
    b(2.25,9.9,.7,1.22,19.8,2.5,0xbba079);
    b(2.25,19.86,.7,1.42,.3,2.66,sun);
  }
  frame=basis;add(P,0,23.43,20,13.65,3.63,13.65,roof,pi/8);
  // Baroque bell tower, carved cornices, bells and ribbed dome.
  const tz=-20;
  b(0,14,tz,9.45,28,9.45,stone);
  for(const [h,w,d] of [[1,10.1,.7],[14.3,9.8,.56],[20.8,9.89,.5],[25.5,10,.42],[26,10.5,.46],[27,10,.44],[35.5,9.2,.5],[36,9.7,.48],[37,9.3,.58]])
      b(0,h,tz,w,d,w,sun);
  b(0,31.15,tz,8.5,8.3,8.5,0xd3b483);
  for(const h of [13.94,20.42,25.04,26.63,35.11,36.48]){
    const size=h<30?9.65:8.88;
    b(0,h,tz,size,.19,size,0x917050);
  }
  for(let i=0;i<4;i++){
    offset(0,0,tz,i*pi/2);
    opening(0,27.64,4.27,3.5,6.01,0x382f2c);
    b(0,31.1,4.43,3.4,.21,.19,wood);
    cylinder(0,30.1,4.45,1.21,1.72,0x696451);
    cylinder(0,29.22,4.45,1.61,.27,0xb18e55);
    for(const s of [-1,1]){
      b(4*s,13,4.69,.88,25.5,.68,0xc0a078);
      for(let k=0;k<2;k++)b(s*(2.82+k*.68),31,4.25,.39,8,.67,sun);
      b(s*3.33,34.94,4.26,2,.41,1,sun);
      b(s*3.33,27.59,4.26,2,.41,1,sun);
    }
    opening(0,16,4.74,1.47,4.16,arch);
    add(C,0,23.58,4.76,3.26,.32,3.26,shade,0,0,pi/2);
    add(C,0,23.58,4.94,2.91,.16,2.91,cream,0,0,pi/2);
    for(let j=0;j<12;j++){let a=j*pi/6;b(1.28*Math.sin(a),23.58+1.28*Math.cos(a),5.04,.07,.23,.07,arch,0,-a);}
    cylinder(3.83,37.73,3.83,.73,1.2,stone);
    add(P,3.83,38.92,3.83,.84,1.44,.84,sun);
    if(i===2)opening(0,0,4.75,4.9,9.33,wood);
  }
  movingParts(scene,'Santa María • reloj',(t,{place,b})=>{
    for(let i=0;i<4;i++){
      const a=pi/4+i*pi/2
      place(cx+tz*Math.SQRT1_2+5.11*Math.sin(a),cy+23.58,cz+tz*Math.SQRT1_2+5.11*Math.cos(a),a)
      for(const [period,length] of [[60,1.18],[720,.86]]){
        const theta=minutes(t)*2*pi/period
        b(.5*length*Math.sin(theta),.5*length*Math.cos(theta),period===60?.033:0,.088,length,.064,arch,0,-theta)
      }
    }
  })
  frame=basis; const dome=0x807563;
  add(D,0,37.21,tz,8.72,9.22,8.72,dome);
  for(let i=0;i<8;i++){
    offset(0,0,tz,i*pi/4);
    for(let j=0;j<5;j++){
      const a=(j+.5)*pi/10;
      b(0,37.21+4.65*Math.sin(a),4.38*Math.cos(a),.2,1.5,.22,shade,0,0,-a);
    }
    cylinder(0,42.97,1.44,.35,3.53,sun);
  }
  frame=basis;cylinder(0,42.85,tz,2.72,3.7,arch);
  for(const h of [41.4,44.56])cylinder(0,h,tz,3.53,.4,sun);
  add(P,0,45.53,tz,3.66,1.67,3.66,dome);
  add(P,0,47,tz,1.12,2.51,1.12,0xad8741);
  cylinder(0,49,tz,.14,3.65,arch);b(0,49.63,tz,1.8,.15,.13,arch);
  obstacle(cx-14,cz-14,12,12,cy+50.7);
  for(let s=-14;s<17;s+=7)obstacle(cx+s,cz+s,18,18,cy+25.35);
  obstacle(cx,cz,41.6,57.6,cy+.86,pi/4);
  finish();
  inParish=false;
  // Render each villa as a set of repeating joinery, roof and planting parts.
  function villa(x,z,kind,grande=false,lot=null){
    const sal=kind==='Salazar', getxo=x>0;
    const quay=grande||x<156;
    const y=ground(x-(getxo?0:7),z)+.22;
    const w=sal?19:lot.width,d=sal?15:lot.d;
    const floors=sal?3:kind==='r'?pick([3,4]):grande?pick([2,3,3]):pick([2,2,2,3]), h=floors*3.51+.65;
    const stucco=sal?0xe4c793:pick([0xead4b5,0xd8a377,0xebe4c9,0xd7ba87,0xd99474,0xe5dfa9,0xb7bfaf,0xffedc4]);
    const trim=pick([0x354d3a,0x4d5349,0x673d31,0x5b7869]);
    const cover=sal?roof:pick([roof,0xb75235,0xbc6544,0x4d5862,0x545562,0xad553e]);
    const hr=sal?3.35:kind==='r'?2.55:kind==='g'?4.8:2.75+rnd()*2.3;
    const angle=lot?.angle??(getxo&&!lot.flip?-pi/2:pi/2)
    place(x,y,z,angle);
    const depth=lot?.depth??31,span=lot?.length??34
    const centre=lot?lot.front+d/2-depth/2:0,left=-(lot?.drift??0)
    const gateZ=centre+depth/2
    const style=sal?0:Math.floor(rnd()*6)
    const sign=rnd()<.5?-1:1
    const gate=sal?0:Math.min(span*.32,Math.max(-span*.32,sign*span*(style===0?0:style===1?.31:.16)))
    const openingX=left+gate
    const hedge=pick([0x4a6b35,0x647934,0x556637,0x3c6535])
    if(sal)add(rock(span,8,depth),left,-4.15,centre,span,8,depth,0xb09072)
    else if(lot.angle)b(left,-3.15,centre,span,6,depth,shade)
    add(lawnBox,left,-.123,centre,span,.28,depth,kind==='r'?0xc2ab83:pick([0x78934b,0xb4a365,0x728445,0x728354,0x95a15b]))
    const walk=(u,v,U,V,width)=>{
      add(gardenPath,(u+U)/2,.043,(v+V)/2,width,.055,Math.hypot(U-u,V-v)+.28,0xefd4a0,Math.atan2(U-u,V-v))
    }
    const halfway=d/2+(gateZ-d/2)*.47
    walk(0,d/2,openingX*.33,halfway,1.88)
    walk(openingX*.33,halfway,openingX,gateZ,1.9)
    if(style===1||style===4)walk(left+sign*(span/2-1.9),centre-depth/2+2,openingX,gateZ,1.45)
    for(const s of [-1,1]){
      const edge=left+s*(span/2-.15)
      const section=span/2-s*gate-1.62
      b(edge,.33,centre,.29,.76,depth,stone)
      if(style===0||style===4)b(edge,.78,centre,.39,.12,depth,sun)
      if(!sal||s>0)b(openingX+s*(section/2+1.62),.31,gateZ,section,.65,.29,stone)
      else b(-6,.31,gateZ,8.9,.65,.29,stone)
      b(openingX+s*1.62,.72,gateZ,.46,1.5,.51,sun)
      if(style===2||style===5){
        for(let j=1.15;j<section;j+=1.95)add(S,openingX+s*(1.62+j),.86,gateZ-.51,2.68,1.27+weather()*.64,1.24,hedge)
      }
      if(style!==3&&kind!=='r'&&lot?.front>6)
        tree(left+s*(span/2-2),0,gateZ-2-rnd()*2.4,3.8+rnd()*4,style===1)
    }
    const back=centre-depth/2
    b(left,.33,back,span,.66,.29,shade)
    const gap=-d/2-back
    if(gap>6){
      const shed=!sal&&(style===0||style===3||style===5)
      if(shed){
        const u=left+sign*(span*.5-3.56)
        const sill=Math.max(.04,threshold(ground,x,z,angle,u,back+4.56,.97)-y)
        b(u,1.4+sill/2,back+2.63,5.31,2.8+sill,3.84,shade)
        add(G,u,2.8+sill,back+2.63,4.3,1.29,5.93,roof,pi/2)
        b(u,1.16+sill,back+4.56,1.67,2.32,.13,wood)
        b(u,sill/2,back+4.75,1.94,sill,.42,stone)
      }
      if(style===1||style===3){
        for(let j=0;j<3;j++){
          const cx=left-sign*(2+1.42*j)
          b(cx,.135,back+gap*.5,1.1,.16,gap*.67,0x7e633f)
          for(let k=1.7;k<gap-1.3;k+=1.27)add(S,cx,.31,back+k,.87,.51,1.08,hedge)
        }
      }else for(let j=0;j<(style===2?5:2);j++){
        tree(left+(shed?-sign:1)*span*(rnd()*(shed?.33:.72)-(shed?0:.36)),0,back+1.9+(gap-4)*rnd(),4.1+rnd()*4.2,rnd()<.13)
      }
    }
    if(lot){
      // Break up the street edge with asymmetric pleasure grounds and utility yards.
      const inset=gateZ-2.36, roomy=lot.front>7.5
      const side=gate>0?-1:1, u=left+side*(span*.5-3.6)
      if(roomy&&kind!=='r'){
        if(style===2||style===4){
          const bed=Math.min(span*.147,3.1)
          cylinder(u,.073,inset-1.44,bed*2.04,.095,0xc69a64)
          cylinder(u,.135,inset-1.44,bed*1.71,.12,0x59643b)
          for(let j=0;j<13;j++){
            const a=2*pi*j/13
            add(S,u+.69*bed*Math.cos(a),.43,inset-1.44+.69*bed*Math.sin(a),.82,.55,.83,j%3?0xc45232:0xf0b863,a)
          }
          if(style===2)cylinder(u,.54,inset-1.44,.65,.97,cream)
          else tree(u,0,inset-1.44,6.34,true)
        }else{
          for(let j=0;j<6;j++){
            const px=u+(weather()-.5)*3.4
            add(S,px,.48,inset-weather()*2.5,1.35+weather(),.75+weather()*1.32,2.29,hedge,j)
          }
        }
      }
      if(kind!=='r'&&gap>7&&style!==1){
        const u=left+sign*(span/2-2.63)
        for(let j=0;j<2;j++)tree(u-sign*j*3.7,.02,back+gap-2+rnd(),4.82+rnd()*5.9,j===1&&style===5)
      }
      // Some houses have a shaded timber porch, others an enclosed or projecting bay.
      if(kind==='v'&&lot.front>5){
        b(0,3.65,d*.5+1.6,w*.86,.26,3.23,trim)
        for(let j=-3;j<=3;j++)b(j*w*.133,1.83,d*.5+3.06,.17,3.72,.17,cream)
        for(let s of [-1,1])b(s*w*.281,.64,d*.5+3.04,w*.31,.083,.15,trim)
      }
    }
    add(wall,0,h/2,0,w,h,d,stucco);
    b(0,h-.22,0,w+.89,.14,d+.89,0x987653);
    b(0,.38,0,w+.55,.76,d+.55,stone);
    b(0,h+.08,0,w+1,.51,d+1,cream);
    if(quay&&style===0){
      for(let sx of [-1,1]){
        // Flower beds and paired topiary flank the walkway.
        b(sx*w*.28,.18,d*.5+2.14,w*.32,.29,1.12,0x897052);
        for(let i=-2;i<=2;i++)add(S,sx*w*.28+i*w*.061,.51,d*.5+2.14,w*.09,.79,1.32,weather()<.5?0x8c9d53:0x60783c,weather()*4);
        for(let i=0;i<6;i++)add(S,sx*w*.28+(weather()-.5)*w*.29,.82,d*.5+2.14+weather()*.42,.51,.35,.57,weather()<.66?0xd05542:0xffd481,weather()*3);
        add(S,sx*3,.88,gateZ-1.34,2.23,2.28,2.29,0x658649,weather()*5);
      }
    }
    add(kind==='g'?G:H,0,h+.32,0,d+1.5,hr,w+1.5,cover,pi/2);
    b(0,h+hr+.34,0,(w+1.5)*.42,.21,.24,cover);
    // Hipped seams and occasional timber dormers breaking up the roof line.
    const dx=.29*(w+1.5),dz=.5*(d+1.5),spanH=Math.hypot(dx,dz);
    if(kind!=='g')for(const sx of [-1,1])for(const sz of [-1,1]){
      b(sx*((w+1.5)*.21+dx*.5),h+.32+hr*.5,sz*dz*.5,.18,.16,Math.hypot(spanH,hr),cover,Math.atan2(sx*dx,sz*dz),0,Math.atan2(hr,spanH));
    }
    if(!sal&&kind!=='r'&&(grande||weather()<.25)){
      for(let i of (grande?[-1,0,1]:[0])){
        const a=i*w*.235, zf=dz*.69;
        b(a,h+.32+hr*.42,zf-.6,1.77,1.65,1.36,cream);
        inlay(a,h+.32+hr*.42,zf+.13,1.16,1.2,glass);
        add(G,a,h+1.13+hr*.42,zf-.68,2.12,.74,2.03,slate);
      }
    }
    for(let s of [-1,1]){
      b(s*w*.31,h+hr*.59,-d*.16,.87,hr*1.03,1,stucco);
      b(s*w*.31,h+hr*1.12,-d*.16,1.08,.31,1.22,cream);
      for(let t of [-1,1])b(s*(w*.5-.21),h/2,t*(d*.5-.2),.64,h,.64,cream);
    }
    for(let f=1;f<floors;f++)b(0,.42+f*3.51,0,w+.25,.21,d+.25,cream);
    // Fascias, french doors and shutters.
    for(let face=0;face<4;face++){
      const faceW=face%2?d:w,faceD=face%2?w:d;
      const n=face%2?3:w>17?5:3;
      offset(0,0,0,face*pi/2);
      for(let j=0;j<n;j++){
        const a=(j-(n-1)/2)*faceW/n, front=faceD*.5+.05;
        for(let k=0;k<floors;k++){
          const door=j===(n-1)/2&&k===0&&face===0;
          const sy=door?1.52:k*3.51+2.24;
          const sh=door?3.02:2.1,sw=door?2.13:1.31;
          if(face===0&&quay)inlay(a,sy,front,sw+.38,sh+.39,cream);
          inlay(a,sy,front+.04,sw,sh,door?wood:glass);
          if(face===0||grande){
            inlay(a,sy+sh*.25,front+.075,sw,.11,cream);
            if(!door)inlay(a,sy,front+.075,.09,sh,cream);
            b(a,sy+sh*.5+.18,front+.1,sw+.56,.21,.42,cream);
            if(!door&&!sal)for(let sign of [-1,1])inlay(a+sign*.95,sy,front+.06,.47,sh,trim);
          }
        }
      }
      if(face===0&&(sal||kind==='v'||kind==='r')){
        const bw=sal?w*.98:w*.59;
        const front=d*.5;
        b(0,3.95,front+.73,bw,.3,1.75,cream);
        b(0,5.13,front+1.51,bw,.13,.14,trim);
        for(let j=0;j<19;j++)b(bw*((j/18)-.5),4.54,front+1.51,.084,1.13,.08,trim);
        for(let j=0;j<4;j++)b(bw*((j/3)-.5),2,front+1.41,.36,4,.36,cream);
      }
    }
    frame=basis;
    if(kind==='w'||kind==='g'||kind==='b'){
      const side=sign*(w*.5-3.22),front=d*.5
      const windowBay=kind==='b'
      const depth=windowBay?1.04:2.12
      b(side,h*.5,front,5.28,h,2*depth,stucco)
      for(let j=0;j<floors;j++){
        for(let k=-1;k<=1;k++){
          const xx=side+1.44*k,yy=j*3.51+2.27
          inlay(xx,yy,front+depth+.06,1.41,2.6,cream)
          inlay(xx,yy,front+depth+.09,1.19,2.31,glass)
          b(xx,yy,front+depth+.11,.08,2.4,.07,trim)
        }
        b(side,j*3.51+.74,front+depth,5.5,.22,.47,cream)
      }
      add(windowBay?H:G,side,h+.16,front-1,5.95,windowBay?1.75:3.34,2*depth+3,cover)
      if(!windowBay)b(side,h+.56,front+depth,2.11,.24,.31,trim)
    }else if(sal){
      // Salazar. The tower was incorporated into a much larger house in
      // the 1890s. The upper galleries and roof are inferred from the proposal.
      const iron=0x3d3b34
      b(0,h+1.11,0,8.42,4.9,8.42,stucco)
      for(let face=0;face<4;face++){
        offset(0,0,0,face*pi/2)
        for(let k=-1;k<=1;k++)opening(k*2.13,h+1.36,4.27,1.17,1.85,arch)
      }
      frame=basis
      b(0,h+3.62,0,9.05,.41,9.05,cream)
      add(H,0,h+3.83,0,9.85,2.38,9.85,roof)
      function mirador(u,v,width,levels){
        const count=Math.round(width/.8)
        for(let j=0;j<levels;j++){
          const bottom=h-3.51*(j+1)
          b(u,bottom+1.74,v,width,3.5,1.58,cream)
          b(u,bottom+.15,v,width+.31,.26,1.83,stone)
          for(let k=0;k<count;k++){
            const x=u+width*((k+.5)/count-.5)
            inlay(x,bottom+1.93,v+.81,width/count-.096,2.51,glass)
            for(let dy of [1.42,2.79])b(x,bottom+dy,v+.84,width/count,.075,.079,cream)
          }
        }
        add(H,u,h+.31,v,2.06,1.12,width+.39,roof,pi/2)
      }
      for(const s of [-1,1])mirador(s*7.49,8.28,3.74,3)
      // An open vaulted passage beneath the wing leads out to the Caminillo.
      const u=-12.72
      for(const side of [-1,1]){
        b(u+side*2.65,2.69,3.15,1.71,5.38,9.22,stone)
        for(let i=0;i<10;i++){
          const theta=(i+.5)*pi/20
          const inner=1.8*Math.sin(theta),top=2.59+1.8*Math.cos(theta)
          b(u+side*inner,(top+5.5)/2,3.15,.302,5.5-top,9.2,stone)
          b(u+side*2.02*Math.sin(theta),2.59+2.02*Math.cos(theta),7.89,.34,.49,.43,i===0?cream:sun,0,-side*theta)
        }
        b(u+side*2.02,1.3,7.88,.44,2.6,.46,sun)
        b(u+side*2.02,2.57,7.9,.68,.18,.65,cream)
        b(u+side*1.69,1.77,6.38,.13,3.55,2.78,wood)
      }
      add(wall,u,8.24,3.15,7,5.98,9.23,stucco)
      b(u,5.33,3.16,7.24,.33,9.58,cream)
      b(u,h+.1,3.15,7.52,.43,9.8,cream)
      add(H,u,h+.32,3.15,7.83,2.27,10.16,roof)
      for(let i=-1;i<=1;i++)opening(u+i*1.58,5.71,7.81,1.17,1.56,arch)
      mirador(u,8.45,5.23,1)
      b(u,.082,6.73,3.53,.15,17.42,0xcab79e)
      for(let j=-2;j<=2;j++)b(u+.71*j,.164,6.73,.073,.036,17.42,shade)
      for(let k=-1;k<=1;k++)opening(k*1.61,8.11,7.72,1.18,2.45,arch)
      for(let j=-13;j<=13;j++)b(.39*j,8.04,8.21,.051,1,.06,iron)
      b(0,8.54,8.21,10.21,.084,.09,iron)
      b(0,7.61,7.95,10.36,.17,.77,cream)
      obstacle(x+3.2,z-u,9.6,7.2,y+h+2.69)
    }else if(kind==='turret'){
      const tx=.39*w,tz=d*.41;
      cylinder(tx,h*.54+.96,tz,4.65,h*1.08+1.8,stucco);
      cylinder(tx,h+3.21,tz,5.18,.41,cream);
      add(P,tx,h+6.62,tz,5.65,6.6,5.65,slate);
      cylinder(tx,h+10.05,tz,.12,1.91,wood);
      for(let i=0;i<=4;i++){
        const angle=i*pi/4-.42;
        offset(tx,0,tz,angle);
        for(let j=0;j<4;j++)inlay(0,2.1+j*(h+.2)/3,2.345,.87,1.92,glass);
      }
      frame=basis;
    }
    obstacle(x,z,w+1,d+4.25,y+h+(kind==='turret'?10:sal?5.3:hr+.5),angle);
    obstacle(x+left*Math.cos(angle)+centre*Math.sin(angle),z-left*Math.sin(angle)+centre*Math.cos(angle),span,depth,y+(getxo?3.6:1),angle);
  }
  villa(-186,241,'Salazar',true);
  // Luis Burgos photograph of the gateway and 1935 port panorama. A dogleg
  // staircase descends the retaining wall to the public path on the slope.
  for(let i=0;i<32;i++){
    const x=-170.54+i*.258, y=ground(-193,241)+.31-i*.277
    place(x,y,253.72)
    add(rock(1,4,4),0,-3,0,.31,6,3.65,0x9e836b)
    b(0,0,0,.32,.12,3.65,sun)
    for(const s of [-1,1])b(0,.31,s*1.8,.33,.76,.29,stone)
    if(i%4===0)obstacle(x,253.72,1.09,3.88,y+.75)
  }
  for(const [x,z,h] of [[-167,261,7],[-171,266,8.6],[-161,244,6.4],[-156,239,5.2],[-149,263,7],[-153,267,6],[-139,248,5.1],[-155,223,7],[-195,262,7.1],[-202,268,8.7],[-166,227,5.7],[-164,232,4.6],[-165,221,7.8],[-156,256,4.2],[-151,254,4.6],[-174,262,7.3],[-176,265,6.9]]){
    place(x,ground(x,z),z);tree(0,0,0,h)
  }
  finish()
  abaro({place,offset,b,add,wall,H,P,rock,tree,cylinder,inlay,glass,ground,obstacle});
  // Timber beach pavilion on the town side of the bathing cabins.
  const deck=4.12
  place(-132,deck,-254,pi/2)
  b(0,-.22,0,52,.47,10,wood)
  for(let x=-25;x<=25;x+=2.5){
    for(const z of [-4.5,4.5])b(x,-1.65,z,.29,3.5,.29,wood)
    b(x,1.48,4.66,.19,3.12,.2,cream)
    b(x,.49,4.65,2.48,.9,.16,stone)
    b(x,1.14,4.66,2.48,.11,.28,cream)
  }
  b(0,1.56,-1.7,51,3.12,6.31,stone)
  for(let i=-9;i<=9;i++){
    b(i*2.61,1.58,1.52,1.8,2.69,.17,glass)
    b(i*2.61,1.58,1.62,.086,2.69,.14,cream)
  }
  b(0,3.09,0,52.5,.25,10.65,cream)
  add(H,0,3.21,0,11,1.95,53,slate,pi/2)
  for(const s of [-1,1])add(P,20.9*s,4.42,0,11,3.2,11,slate)
  obstacle(-132,-254,11,53,deck+6.2)
  for(let i=0;i<9;i++)b(15,.04-.21*i,5.19+i*.4,3.87,.26,.48,wood)
  finish();
  // Las Arenas. Lázaro's plan has regular streets and two- or four-lot
  // blocks. Frontage breaks and infill are estimates, especially at the beach.
  place(0,3,0);
  const avenues=[104,158,213,268,314]
  const widths=[10,9,11,7,5]
  // Each crossing spans whole avenues. Stop the carriageways at its
  // edges and interrupt only the footways that open into a side street.
  const crossings=[
    [-276,0,3],[-174,0,4],[-65,1,3],[0,0,4],[64,0,3],[179,0,4],[266,1,3],[283,0,1]
  ].map(([z,first,last])=>{
    const half=z===0?6.5:3.5
    const left=z===0?86:avenues[first]-widths[first]/2
    const right=avenues[last]+widths[last]/2
    add(crossRoad,(left+right)/2,.03,z,2*half,.11,right-left,0xdac59c,pi/2)
    return {left,right,lo:z-half,hi:z+half}
  })
  for(const [i,x] of avenues.entries()){
    const junctions=crossings.filter(({left,right})=>x>=left&&x<=right)
    const start=i===0?-283:junctions[0].lo
    const end=junctions.at(-1).hi
    const w=widths[i],side=7-w/2
    function strip(u,width,walk){
      let from=start
      function run(to){
        if(to<=from)return
        const middle=(from+to)/2
        if(walk)b(u,.053,middle,width,.084,to-from,cream)
        else add(roads,u,.03,middle,width,.11,to-from,0xd5b68b)
      }
      for(const {left,right,lo,hi} of junctions){
        if(u<left||u>right)continue
        run(lo)
        from=hi
      }
      run(end)
    }
    strip(x,w,false)
    for(const sign of [-1,1])strip(x+sign*(7-side/2),side,true)
  }
  // Per block: outside edges, then lot weights. Upper case is a larger villa.
  // T tower, V veranda, B glass bays, W side wing, G cross gable, R tenement,
  // O orchard, M meadow. The two small outer blocks fade into open ground.
  const blocks=[
    [[-270,-180,'V3 G2 B3'],[-168,-11,'W4 g2 T4 b3 V4'],[11,58,'B5'],
      [70,173,'g2 W4 T3'],[185,277,'V3 B4 m2']],
    [[-263,-180,'o2 g3 w2'],[-168,-71,'B4 v2 r2 g2'],[-59,-7,'R3 b2'],
      [8,58,'g2 R3'],[70,173,'R3 r2 b2 G4'],[185,260,'o2 W4']],
    [[-258,-180,'m3 B3'],[-168,-71,'g2 w3 v2 G3'],[-59,-7,'g2 r2'],
      [8,58,'m4'],[70,173,'W4 b2 r2 g2'],[185,260,'o3 v2']],
    [[-168,-148.8,'g3'],[-148.8,-122,'o2'],[-122,-7,'m3 v2 b2 w3'],[8,127,'o3 w2 G3'],[127,173,'m3']]
  ]
  for(const [row,list] of blocks.entries()){
    const x0=avenues[row]+7,x1=avenues[row+1]-7
    for(const [lo,hi,pattern] of list){
      const parcels=pattern.split(' '),unit=(hi-lo)/parcels.reduce((n,p)=>n+(+p[1]),0)
      let z=lo
      for(const [code,weight] of parcels){
        const length=unit*weight, kind=code.toLowerCase(),large=kind!==code
        const cx=(x0+x1)/2,cz=z+length/2
        z+=length
        if(kind==='m'||kind==='o'){
          place(cx,3.04,cz,-pi/2)
          add(lawnBox,0,.013,0,length-.46,.12,x1-x0-.3,kind==='m'?0x989253:0x728650)
          for(let k=0;k<length-2;k+=3)if(rnd()<.83)add(S,k-length*.5+1.5,.81,1-(x1-x0)/2,3.85,1.77+rnd(),2.48,0x577045,rnd()*pi)
          if(kind==='o')for(let i=4;i<length-2;i+=6.7)for(let j=4;j<x1-x0-3;j+=8)tree(i-length/2+rnd(),0,j-(x1-x0)/2,3.6+3.2*rnd())
          else for(let j=0;j<4;j++)tree(length*(rnd()-.5)*.72,0,(rnd()-.5)*(x1-x0)*.63,4.5+rnd()*5)
          if(row===2&&lo===8){
            add(gardenPath,0,.11,0,17,.06,24,0xe2cb9c)
            cylinder(0,.39,0,6.1,.59,stone);cylinder(0,.7,0,5.62,.06,0x58928d)
            cylinder(0,1.49,0,.74,1.7,cream)
          }
          continue
        }
        const front=kind==='r'?4.1:6+rnd()*8
        const d=Math.min(x1-x0-front-2,large?14+rnd()*4:10.4+rnd()*4.2)
        const width=Math.min(length-(kind==='r'?1.9:3.5),large?17+rnd()*8:10.3+rnd()*6.5)
        const cxHouse=x0+front+d/2
        const drift=(rnd()-.5)*(length-width-2)*.71
        const flip=row>0&&kind!=='r'&&rnd()<.31
        const houseX=flip?x1-front-d/2:cxHouse
        villa(houseX,cz+drift,kind==='t'?'turret':kind,large,
          {width,d,length:length-.3,depth:x1-x0,front,drift:flip?-drift:drift,flip})
      }
    }
    finish()
  }
  // The lots closest to the dunes are staggered and face the changing shoreline.
  for(const [x,z,a,w] of [[137,-302,-1.79,32],[166,-316,-1.98,28],[192,-350,-2.01,37],[211,-390,-2.03,29]]){
    villa(x,z,'g',false,{width:15,d:13,length:w,depth:28,front:8,drift:1,angle:a})
  }
  place(0,3,0)
  for(const [x,begin,end] of [[152,-253,168],[164,-65,259],[206.8,-240,180],[219.2,-159,246],[262,-183,148]]){
    let z=begin
    while(z<end){
      const cross=[-174,-65,0,64,179].some(j=>Math.abs(z-j)<10)
      if(!cross&&rnd()>.17)tree(x,.09,z,4.5+rnd()*5.32)
      z+=10+rnd()*5
    }
  }
  // The Portugalete pavilion (by then Villa ABCD) and the Aguirre
  // establishment before the sailing club. Getxo heritage panels 10–11.
  // Follow the historic foreshore, using approximate positions and lengths.
  for(const [x,z,a,main] of [[227,-441,-2.07,false],[265,-497,-2.12,true]]){
    const y=ground(x,z)+1.14
    place(x,y,z,a)
    const length=main?51:43
    add(rock(length,5,23),0,-2.65,0,length+4,5.31,23,shade)
    b(0,.035,0,length+4.32,.21,23.25,stone)
    for(const s of [-1,1]){
      b(s*(length/4+2),.59,11.51,length*.5-.19,.97,.42,cream)
      if(s===1)for(let i=0;i<10;i++)b(0,.02-i*.236,11.7+i*.43,4.38,.34,.56,stone)
    }
    for(const [u,w,front,height] of (main?
      [[-19.5,12,9,11.61],[0,27,6.42,10.48],[19.5,12,9,11.61]]:
      [[-16,11,7.2,9.24],[0,21,7.74,9.44],[16,11,7.2,9.24]])){
      const n=main&&u===0?7:u===0?5:3
      add(wall,u,height/2,0,w,height,2*front,main?0xeee0ca:0xefcf9c)
      for(const level of [.51,height*.5,height-.31,height])
        b(u,level,0,w+.31,.29,front*2+.31,level===.51?shade:cream)
      for(const side of [-1,1])b(u+side*(w/2-.24),height/2,front,.49,height,.81,cream)
      for(let j=0;j<n;j++){
        const px=u+(j-(n-1)/2)*w/n
        for(const side of [0,pi]){
          offset(0,0,0,side)
          for(const k of [0,1]){
            const v=height*k*.5+1.07
            opening(px,v,front+.07,1.74,main?3.67:3.08,arch)
            b(px,v+1.4,front+.15,.082,2.79,.09,wood)
            b(px,v+2.3,front+.15,1.72,.091,.085,wood)
          }
        }
        frame=basis
        if(main){
          b(px,height+1.38,front-.26,1.69,2.34,1.39,cream)
          inlay(px,height+1.42,front+.473,1.21,1.65,glass)
          add(G,px,height+2.46,front-.26,2.15,.8,1.89,slate)
        }
      }
      if(main){
        // Steep lower roof slopes with a shallow cap and projecting dormers.
        for(let k=0;k<10;k++)b(u,height+.15+k*.305,0,w+.39-k*.27,.328,2*front+.38-k*.27,slate)
        add(H,u,height+3.02,0,front*2-1.88,.88,w-1.82,slate,pi/2)
      }else add(H,u,height+.12,0,2*front+.7,2.7,w+.69,roof,pi/2)
      if(!u){
        b(0,height/2+.24,front+.78,10.97,.29,1.57,cream)
        for(let k=-16;k<=16;k++)b(k*.326,height/2+.89,front+1.54,.08,1.12,.09,wood)
        b(0,height/2+1.44,front+1.54,10.74,.12,.12,wood)
      }
    }
    for(const side of [-1,1]){
      offset(side*length/2,0,0,side*pi/2)
      for(let k=-1;k<=1;k++)for(const j of [0,1])opening(4.12*k,1.01+j*(main?5.81:4.62),.06,1.66,3.07,arch)
    }
    frame=basis
    obstacle(x,z,length+3,22,y+(main?16:12.4),a)
    finish()
  }
  for(const [x,z,a,kind] of [[288,-545,-2.15,'w'],[308,-572,-2.02,'v'],[329,-604,-2.2,'turret'],[345,-643,-2.03,'b'],[371,-660,-2.22,'g'],[389,-694,-2.29,'v']]){
    villa(x,z,kind,true,{width:17,d:14,length:25,depth:29,front:8,drift:0,angle:a})
  }
  finish()
  // A narrower track continues through the edge of the dunes.
  for(const [u,v,X,Z] of [[104,-281,115,-308],[115,-308,158,-342],[158,-342,181,-388],[181,-388,202,-449],[202,-449,232,-496],[232,-496,270,-554]]){
    const d=Math.hypot(X-u,Z-v),a=Math.atan2(X-u,Z-v),steps=Math.ceil(d/2.4)
    for(let j=0;j<steps;j++){
      const x=u+(X-u)*(j+.5)/steps,z=v+(Z-v)*(j+.5)/steps
      place(x,ground(x,z),z,a)
      b(0,-.08,0,4.34,.44,d/steps+.14,0xd5b78b)
    }
  }
  // Plane trees and benches in front of the resort.
  place(0,3,0);
  for(let s of [-1,1])for(let i=0;i<17;i++){
    const z=s*(22+15*i);
    if(i!==5&&rnd()>.11)tree(95+rnd()*.8,.04,z+rnd()*1.4,5+rnd()*4.1);
    if(i%2===0){
      b(95,.56,z+s*4,.66,.12,2.7,wood);
      b(95.32,.91,z+s*4,.11,.62,2.7,wood);
      for(let j of [-1,1])b(95,.3,z+s*4+j,.55,.55,.14,slate);
    }
  }
  finish();
  const kit={scene,chimneys,ground,obstacle,place,offset,add,b,rock,wall,H,G,tree,cylinder,opening,inlay,glass,finish,S,gardenPath,lawnBox,paint,coat,cutStone,tile}
  hill(kit)
  hoyos(kit)
  const oreLoader=azeta(kit,scene.getObjectByName('Portugalete and the western hills')?.material)
  estates(kit)
  const showPasture=serantes(kit)
  sanJorge(kit)
  santurceQuay(kit)
  casaTorre(kit)
  portalada(kit)
  mamariga(kit)
  campoGrande(kit)
  ridgePaths(kit)
  buildSestao(kit)
  buildZierbena(kit)
  buildGetxo(kit)
  buildMuskiz(kit)
  bilbaoQuays(kit)
  const showTrainera=trainera(kit)
  const showDistricts=districts(kit)
  return {oreLoader,showPasture,showTrainera,showDistricts}
}
