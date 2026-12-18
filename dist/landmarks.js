import * as THREE from './three.js';

// Estuary landmarks circa 1900. A modelling interpretation, dimensions approximate.
// Santa María after the 1887 tower reconstruction; the medieval Torre de
// Salazar is still encased in its 1890s residence (before the 1934 fire).
export function landmarks(scene,ground,obstacle){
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
  const roads=coat(B.clone(),street,1,41),crossRoad=coat(B.clone(),street,1,14);
  const gardenPath=coat(B.clone(),street),glazing=coat(new THREE.PlaneGeometry(),windowMap);
  const roofSheet=coat(B.clone(),tile,1,5),churchStone=new Map();
  function rock(w,h,d){
    const scale=t=>t<3?.32:t<8?.9:t<14?1.5:t<23?2.4:t<40?4.4:6;
    const key=[scale(w),scale(h),scale(d)].join();
    if(!churchStone.has(key)){
      const geo=B.clone(),uv=geo.attributes.uv;
      for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*scale(i<8?d:w),uv.getY(i)*scale(i>=8&&i<16?d:h));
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
  const tree=(x,y,z,h,slim=false)=>{
    add(trunk,x,y+h*.25,z,.28,h*.55,.28,wood);
    const size=(slim?.25:.67)*h;
    add(S,x,y+h*.65,z,size,h*.78,size,pick([0x637b49,0x536e46,0x859345,0x436849,0x56764a]),rnd()*2);
    if(!slim)for(let i=0;i<3;i++){
      const a=i*2.09+weather()*.56;
      add(S,x+Math.sin(a)*size*.35,y+(weather()*.19+.51)*h,z+Math.cos(a)*size*.35,
        size*.66,h*(.36+weather()*.19),size*.63,weather()<.5?0x78944f:0x658153,a);
    }
    if(!slim)add(S,x+size*.17,y+h*.8,z-.15,size*.68,h*.43,size*.7,pick([0x8a9c50,0x738a4d,0x809651]),rnd()*2);
  };
  function finish(){
    for(const [g,items] of batches){
      const m=new THREE.InstancedMesh(g,materials.get(g)||mat,items.length);
      items.forEach(([mx,c],i)=>{m.setMatrixAt(i,mx);m.setColorAt(i,new THREE.Color(c));});
      m.castShadow=g!==pane&&g!==glazing;m.receiveShadow=true;
      m.name='Santa María • Las Arenas';scene.add(m);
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
  // Terraced stone forecourt cut into the hillside.
  b(0,-6,0,41,12,57,shade); b(0,-.28,0,41.6,.56,57.6,0xd5bc98);
  b(20,.35,0,.72,.75,57,stone);b(20,.78,0,.99,.16,57,sun);
  b(0,.33,28.25,40,.72,.7,stone);
  for(let i=0;i<16;i++)b(20.5+i*.46,-.28-i*.39,-5,.49,.9,6,stone);
  for(let z of [-23,-18,14,20,25])tree(17.5,0,z,5+rnd()*4,true);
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
    b(-.35,23.8,5.1,.09,.92,.09,arch,0,1);b(.48,23.88,5.1,.08,1.18,.08,arch,0,-1);
    cylinder(3.83,37.73,3.83,.73,1.2,stone);
    add(P,3.83,38.92,3.83,.84,1.44,.84,sun);
    if(i===2)opening(0,0,4.75,4.9,9.33,wood);
  }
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
  obstacle(cx,cz,59,59,cy+.7);
  finish();
  inParish=false;
  // Render each villa as a set of repeating joinery, roof and planting parts.
  function villa(x,z,kind,grande=false){
    const sal=kind==='Salazar', saltillo=kind==='Saltillo', salto=kind==='Salto', getxo=x>0;
    const quay=grande||x<156;
    const y=ground(x-(getxo?0:7),z)+.22;
    const w=saltillo?19:salto?17:sal?19:grande?20+rnd()*5:12+rnd()*6,d=saltillo?17:sal?15:grande?14:10+rnd()*4;
    const floors=sal||grande?3:pick([2,2,2,3]), h=floors*3.51+.65;
    const stucco=saltillo?0xeee2c9:salto?0xd3c4a9:sal?0xe4c793:pick([0xead4b5,0xd8a377,0xebe4c9,0xd7ba87,0xd99474,0xe5dfa9,0xb7bfaf,0xffedc4]);
    const trim=pick([0x354d3a,0x4d5349,0x673d31,0x5b7869]);
    const cover=saltillo||salto?slate:sal?roof:pick([roof,0xb75235,0xbc6544,0x4d5862,0x545562,0xad553e]);
    const hr=saltillo?2.42:grande&&!sal?5.4:3.35;
    place(x,y,z,getxo?-pi/2:pi/2);
    const lawn=sal?31:grande?35:24;
    const span=sal?34:grande?40:27;
    const lawnY=sal?-3:-1.95;
    b(0,lawnY-.15,0,span,-2*lawnY,lawn,shade);
    add(lawnBox,0,-.08,0,span,.18,lawn,pick([0x879552,0x789453,0x90a85d,0x9aab62]));
    add(gardenPath,0,.023,lawn/4,2.7,.04,lawn*.5,0xdcc6a0);
    for(let s of [-1,1]){
      b(s*span*.495,.44,0,.38,.94,lawn,stone);
      b(s*span*.495,.96,0,.51,.12,lawn,sun);
      b(s*(span/4+.8),.45,lawn*.5,span*.5-1.6,.9,.32,stone);
      b(s*1.68,.87,lawn*.5,.6,1.74,.67,sun);
      tree(s*(span/2-2.32),0,lawn*.28,4.65+rnd()*5,rnd()<.55);
      if(quay)tree(s*(span/2-2.32),0,-lawn*.22,5.25+rnd()*5.5);
    }
    add(wall,0,h/2,0,w,h,d,stucco);
    b(0,h-.22,0,w+.89,.14,d+.89,0x987653);
    b(0,.38,0,w+.55,.76,d+.55,stone);
    b(0,h+.08,0,w+1,.51,d+1,cream);
    if(quay){
      for(let sx of [-1,1]){
        // Flower beds and paired topiary flank the walkway.
        b(sx*w*.28,.18,d*.5+2.14,w*.32,.29,1.12,0x897052);
        for(let i=-2;i<=2;i++)add(S,sx*w*.28+i*w*.061,.51,d*.5+2.14,w*.09,.79,1.32,weather()<.5?0x8c9d53:0x60783c,weather()*4);
        for(let i=0;i<6;i++)add(S,sx*w*.28+(weather()-.5)*w*.29,.82,d*.5+2.14+weather()*.42,.51,.35,.57,weather()<.66?0xd05542:0xffd481,weather()*3);
        add(S,sx*3,.88,lawn*.43,2.23,2.28,2.29,0x658649,weather()*5);
      }
    }
    add(H,0,h+.32,0,d+1.5,hr,w+1.5,cover,pi/2);
    b(0,h+hr+.34,0,(w+1.5)*.42,.21,.24,cover);
    // Hipped seams and occasional timber dormers breaking up the roof line.
    const dx=.29*(w+1.5),dz=.5*(d+1.5),spanH=Math.hypot(dx,dz);
    for(const sx of [-1,1])for(const sz of [-1,1]){
      b(sx*((w+1.5)*.21+dx*.5),h+.32+hr*.5,sz*dz*.5,.18,.16,Math.hypot(spanH,hr),cover,Math.atan2(sx*dx,sz*dz),0,Math.atan2(hr,spanH));
    }
    if(!saltillo&&!sal&&(grande||weather()<.25)){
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
      const n=face%2?3:grande?5:3;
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
            if(!door&&!sal&&!saltillo&&!salto)for(let sign of [-1,1])inlay(a+sign*.95,sy,front+.06,.47,sh,trim);
          }
        }
      }
      if(face===0&&quay&&!saltillo){
        const bw=sal?w*.98:w*.59;
        const front=d*.5;
        b(0,3.95,front+.73,bw,.3,1.75,cream);
        b(0,5.13,front+1.51,bw,.13,.14,trim);
        for(let j=0;j<19;j++)b(bw*((j/18)-.5),4.54,front+1.51,.084,1.13,.08,trim);
        for(let j=0;j<4;j++)b(bw*((j/3)-.5),2,front+1.41,.36,4,.36,cream);
      }
    }
    frame=basis;
    if(sal){
      // Raised central pavilion and full-height bays on the 1891 proposal.
      b(0,h+.61,0,8.42,3.9,8.42,stucco);b(0,h+2.4,0,9,.33,9,cream);
      for(let i=-1;i<=1;i++)b(i*2.04,h+1.21,4.22,1.02,1.46,.18,glass);
      add(H,0,h+2.54,0,9.33,2.61,9.33,roof);
      for(let s of [-1,1]){
        b(s*7.49,h*.52,d*.5+.65,3.7,h*.97,1.24,cream);
        for(let k=0;k<3;k++)for(let i=-1;i<=1;i++)b(s*7.49+i,k*3.51+2.4,d*.5+1.3,.74,2.59,.18,glass);
        add(H,s*7.49,h+.32,d*.5+.65,4.25,1.3,2.53,roof);
      }
    }else if(saltillo){
      // The 1894 elevation and AHFB AL0014/0130 show a light three-storey
      // villa, a low roof with an iron crest and a full-height faceted bay.
      for(let k=0;k<3;k++){
        const a=(k-1)*.54
        offset(0,0,3.76,a)
        b(0,h/2,6.4,3.78,h+.25,1.45,stucco)
        for(let j=0;j<3;j++){
          const yf=2.15+j*3.51
          inlay(0,yf,7.15,1.81,2.56,arch)
          inlay(0,yf,7.17,1.58,2.31,glass)
          inlay(0,yf,7.21,.084,2.38,cream)
          inlay(0,yf+.58,7.22,1.68,.11,cream)
          b(0,yf-1.69,7.08,3.96,.16,.35,stone)
        }
        b(0,h+.17,6.37,4.03,.41,2.06,cream)
        for(let j=-2;j<=2;j++)b(j*.83,h+.62,7.14,.22,.57,.33,sun)
      }
      frame=basis
      for(let j=0;j<7;j++)b(0,.17*j,12.75-j*.39,5.3,.31,.56,stone)
      for(const k of [-1,1]){
        for(let j=-4;j<=4;j++)b(j*.89,h+hr+.86,k*.68,.083,1.14,.08,arch)
        b(0,h+hr+1.21,k*.68,7.45,.11,.12,arch)
        b(0,h+hr+.44,k*.68,7.45,.11,.12,arch)
      }
      obstacle(x+10,z,4,10,y+h+1)
    }else if(kind==='turret'||salto){
      const tx=(salto?-.39:.39)*w,tz=d*.41;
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
    if(salto){
      for(const side of [-1,1]){
        b(side*2.34,5.92,d/2+.22,.5,12.1,.81,cream)
        add(P,side*2.34,12.76,d/2+.22,.83,1.94,.83,stone)
        for(let i=0;i<5;i++)b(side*(2-i*.41),11.62+i*.34,d/2+.34,.51,.84,.69,stone)
      }
      b(0,4.11,9.45,5.76,.27,2.66,cream)
      for(let j=-3;j<=3;j++)b(j*.79,5.22,10.61,.095,2.16,.095,cream)
      for(let j=0;j<13;j++){
        const a=(j+.5)*pi/13
        b(2.54*Math.cos(a),6.23+1.59*Math.sin(a),9.43,.71,.17,2.68,cream,0,a-pi/2)
      }
    }
    obstacle(x,z,d+2,w+1,y+h+(kind==='turret'||salto?10:sal?5.3:hr+.5));
    if(!getxo)obstacle(x,z,lawn,span,y+1);
  }
  villa(-186,241,'Salazar',true);
  villa(-227,-300,'Salto',true);
  villa(-229,-355,'Saltillo',true);
  // Timber beach pavilion on the town side of the bathing cabins.
  const deck=ground(-152,-257)+1.85
  place(-152,deck,-257,pi/2)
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
  obstacle(-152,-257,11,53,deck+6.2)
  for(let i=0;i<9;i++)b(15,.04-.21*i,5.19+i*.4,3.87,.26,.48,wood)
  finish();
  // Sandy thoroughfares on the level Las Arenas bank, feeding villa gates.
  place(0,3,0);
  for(const x of [104,152,191,226,261,296]){
    add(roads,x,.038,0,x===104?12:6,.11,574,0xdec69b);
    if(x===104) for(const dx of [-6,6])b(x+dx,.084,0,.39,.14,574,cream);
  }
  for(const z of [0,286,-286,154,-154,50,-50]){
    const x0=Math.abs(z)===50||Math.abs(z)===154?152:98;
    add(crossRoad,(296+x0)/2,.032,z,!z?13:4.1,.10,296-x0,0xddc59b,pi/2);
  }
  for(const side of [-1,1]){
    for(let i=0;i<6;i++)villa(127+rnd()*6,side*(39+i*45),i===1||i===4?'turret':'house',true);
    for(let row=0;row<4;row++){
      for(let i=0;i<8;i++){
        if(rnd()<(row>1?.33:.15))continue;
        villa(171+row*35+rnd()*5,side*(32+i*34+rnd()*3),'house');
      }
    }
    finish();
  }
  // Plane trees and benches in front of the resort.
  place(0,3,0);
  for(let s of [-1,1])for(let i=0;i<17;i++){
    const z=s*(22+15*i);
    tree(95,.04,z,5+rnd()*2.2);
    if(i%2===0){
      b(95,.56,z+s*4,.66,.12,2.7,wood);
      b(95.32,.91,z+s*4,.11,.62,2.7,wood);
      for(let j of [-1,1])b(95,.3,z+s*4+j,.55,.55,.14,slate);
    }
  }
  finish();
}
