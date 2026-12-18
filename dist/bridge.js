import {outfit,passenger,walker} from './people.js'
import {movingParts} from './motion.js'
import * as THREE from './three.js';

// Vizcaya transporter, before the 1937 loss of the original girder.
// Original crossed 2m truss, stays and hangers:
// https://puente-colgante.com/aspectos-tecnicos-e-innovacion/
// https://www.euskadi.eus/contenidos/informacion/apuntes_patrimonio/es_apuntes/adjuntos/PuenteDeVizcaya.pdf#page=9
// 160 m span, 45 m clearance, 110 m anchorage, steam house, wood and canvas:
// https://patrimonioindustrialdeeuskadi.com/wp-content/uploads/Puente-Vizcaya.pdf#page=3
// Structural rhythm, colour, passengers and operating speed are illustrative.
// Cable bundles are thickened to stay legible from the air.
export function bridge(scene) {
  const iron=0x7f3631, edge=0xaa5340, oxide=0x994234, shadow=0x562b30, wire=0x443d3e;
  const stone=0xb1987d, coping=0xe2c69e, foot=0x847367, cream=0xffdfab, wood=0x945233, jade=0x245053;
  const sides=[-1,1], up=new THREE.Vector3(0,1,0), tmp=new THREE.Object3D();
  const cube=new THREE.BoxGeometry(1,1,1);
  const paint=new THREE.MeshStandardMaterial({roughness:.72,metalness:.12});
  // Slightly pitted paint, rivet heads and darkened seams at the rolled edges.
  if(typeof document!=='undefined'){
    const sheet=document.createElement('canvas');sheet.width=sheet.height=128
    const ctx=sheet.getContext('2d'),im=ctx.createImageData(128,128)
    for(let y=0;y<128;y++)for(let x=0;x<128;x++){
      const edge=Math.min(x,127-x,y,127-y)
      const dot=Math.hypot(Math.abs(x-64)-52,Math.abs(y-64)-52)
      const i=(x+y*128)*4
      let g=225+20*Math.random()+7*Math.sin(x*.23+y*.06)+6*Math.sin(y*.32)-Math.max(0,6-edge)*8
      if(dot<4)g=dot<2.5?254:130
      im.data.set([g+4,g,g-4,255],i)
    }
    ctx.putImageData(im,0,0);paint.map=new THREE.CanvasTexture(sheet)
    paint.map.colorSpace=THREE.SRGBColorSpace;paint.map.anisotropy=4
  }
  let parts=[];
  function add(c) {
    tmp.updateMatrix();
    parts.push([tmp.matrix.clone(), new THREE.Color(c)]);
  }
  function box(x,y,z,w,h,d,c=iron,theta=0) {
    tmp.rotation.set(0,0,theta);
    tmp.position.set(x,y,z);
    tmp.scale.set(w,h,d);
    add(c);
  }
  function beam(a,b,r,c=iron,thick=r) {
    const v=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
    tmp.position.set(...a).addScaledVector(v,.5);
    tmp.scale.set(r,v.length()+r*.14,thick);
    tmp.quaternion.setFromUnitVectors(up,v.normalize());
    add(c);
  }
  function flush(label) {
    const mesh = new THREE.InstancedMesh(cube, paint, parts.length);
    mesh.name = label;
    parts.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)});
    parts=[];
    mesh.castShadow=!label.includes("barquilla");mesh.receiveShadow=true;
    scene.add(mesh);
    return mesh;
  }
  for (const side of sides) {
    const x=side*80;
    // Quays, the two slightly converging open lattice piers and crossheads.
    box(x,-.12,0,12,5.7,20,foot);
    box(x,2.88,0,12.15,.3,20.3,coping);
    box(side*74,.37,0,.16,.75,20,0x636255);
    for (let i=-4;i<=4;i++) box(side*73.9,1.48,i*2.2,.27,2.85,.27,0x553f35);
    const shaft=y=>5.35-Math.min(y-4,43)*.046;
    const radius=y=>1.69-Math.min(y-4,43)*.012-Math.max(0,y-47)*.022;
    for(const s of sides){
      const z=s*shaft(4);
      box(x,3.37,z,4.55,.82,4.55,stone);
      box(x,3.82,z,4.7,.17,4.7,coping);
      box(x,4.06,z,4,.38,4,shadow);
      const corner=(y,i,j)=>[x+i*radius(y),y,s*shaft(y)+j*radius(y)];
      for(const a of sides)for(const b of sides) {
        for(const [u,v] of [[4,47],[47,63]])beam(corner(u,a,b),corner(v,a,b),.37,iron);
        beam(corner(4,a,b),corner(6,a,b),.47,oxide);
      }
      for(let i=0;i<18;i++) {
        const y=i<13?4+i*43/13:47+(i-13)*3.2;
        const h=i<13?43/13:3.2;
        for(const j of sides){
          const stripe=i%3===0?edge:iron;
          beam(corner(y,j,1),corner(y,j,-1),.21,stripe);
          beam(corner(y,1,j),corner(y,-1,j),.21,stripe);
          for(const k of sides){
            beam(corner(y,j,k),corner(y+h,j,-k),.16,k===1?oxide:iron);
            beam(corner(y,k,j),corner(y+h,-k,j),.16,k===1?iron:oxide);
          }
        }
      }
      box(x,62.9,s*shaft(63),2.65,.46,2.72,shadow);
      box(x,63.35,s*shaft(63),1.9,.61,2.1,edge);
      box(x,63.78,s*shaft(63),2.1,.26,2.3,shadow);
      // Lateral guys fastened to each quay.
      box(x,3.45,s*60,2.1,.96,3.7,stone);
      box(x,3.96,s*60,1.6,.28,2.3,iron);
      for (const a of sides)
        beam([x+a*.89,62.95,s*4],[x+a*.57,4,s*60],.122,wire);
      const anchorY=side===-1?14.34:3;
      box(190*side,anchorY+.75,s*4.6,7.8,3.1,3.3,stone);
      box(190*side,anchorY+2.28,s*4.6,8,.3,3.55,coping);
      box(189*side,anchorY+2.6,s*4.6,3,.58,1.92,iron);
      for (const a of sides) {
        beam([x,63.35,s*3.3+a*.32],[side*189,anchorY+2.7,s*4.6+a*.46],.23,wire);
        beam([x,63.5,s*3.3+a*.32],[side*189,anchorY+2.95,s*4.6+a*.46],.12,shadow);
      }
      // Fan of diagonal stays, removed during the 1941 reconstruction.
      for(let i=1;i<=8;i++) beam([x,62.72,s*3.5],[side*(80-i*6),47.17,s*2.54],.132,wire);
    }
    for(const [y,h] of [[15,3.2],[30,3.2],[44.8,2.4],[60.9,1.95]]) {
      for(const a of sides){
        const cross=(b,z)=>[x+a*radius(y+b),y+b,z];
        const d=shaft(y)-radius(y);
        for(const b of [0,h]) beam(cross(b,-d),cross(b,d),.32,iron);
        for(const b of sides){
          beam(cross(0,b*d),cross(h,0),.22,oxide);
          beam(cross(h,b*d),cross(0,0),.22,iron);
        }
      }
    }
    flush(side<0?'Portugalete · western pylons':'Las Arenas · eastern pylons');
  }

  // Main catenaries and paired latticed side girders (St Andrew crosses).
  const curve=x=>48.5+14.85*(x/80)**2;
  for(const s of sides) {
    const z=s*2.5;
    for (let i=-80;i<80;i+=4) {
      for (const a of sides) {
        const point=x=>[x,curve(x),s*(2.54+.76*(x/80)**2)+a*.18];
        beam(point(i),point(i+4),.235,wire);
      }
      if (Math.abs(i)<=44) {
        beam([i,curve(i),z],[i,47.06,z],.145,wire);
        box(i,curve(i),z,.36,.42,.82,iron);
      }
    }
    box(0,45.18,z,160,.36,.39,shadow);
    box(0,47.04,z,160,.33,.4,oxide);
    box(0,45.39,z,160,.095,.46,edge);
    box(0,47.25,z,160,.12,.48,edge);
    for(let i=-80;i<80;i+=2.5){
      beam([i,45.24,z],[i+2.5,47,z],.182,oxide);
      beam([i,47,z],[i+2.5,45.24,z],.182,iron);
      box(i,46.1,z,.138,1.9,.25,iron);
    }
    box(0,45.13,s*1.85,160,.29,.31,wire);
    box(0,46.875,s*2.04,160,.15,.83,wood);
  }
  for(let i=-80;i<=80;i+=2.5){
    box(i,45.28,0,.25,.24,5.02,iron);
    if(i<80)beam([i,46.82,i%5===0?2.4:-2.4],[i+2.5,46.82,i%5===0?-2.4:2.4],.136,shadow);
  }
  // Timber-clad boiler house on the Getxo side, with a projecting iron balcony.
  box(83,30,0,8,.42,7.5,iron);
  for (const s of sides) {
    beam([81,24,s*3.37],[86.76,30,s*3.37],.32,oxide);
    box(84,32.3,s*2.85,5.5,4.52,.18,wood);
    for (let i=0;i<4;i++) {
      box(81.93+i*1.34,32.86,s*2.96,1.04,2.06,.15,cream);
      box(81.93+i*1.34,32.86,s*3.06,.88,1.83,.12,jade);
    }
    box(84+s*1.52,34.92,0,3.37,.32,6.3,shadow,-s*.27);
  }
  box(84,32.3,0,5.4,4.5,5.65,stone);
  box(85.35,37.5,1,.71,6.3,.71,wire);
  box(85.35,40.55,1,.94,.38,.94,shadow);
  box(85.35,39.8,1,.74,.31,.74,oxide);
  flush('Puente de Vizcaya · mixed suspension and steam house');

  // 6 × 8 metre wood and iron ferry with open sides, striped canvas and a carriage lane.
  box(0,3,0,8,.42,6,shadow);
  box(0,3.23,0,7.93,.12,5.92,wood);
  box(0,44.56,0,15,.58,4,iron);
  for(const s of sides) {
    box(0,44.18,s*1.96,15,.25,.22,shadow);
    for(const dir of sides) {
      for(let i=0;i<3;i++)
        beam([dir*(3.8-1.8*i),3.1,s*2.95],[dir*(7.3-2.8*i),44.38,s*1.95],.122,wire);
      beam([dir*3.8,3.12,s*2.95],[-dir*7.3,44.4,s*1.95],.079,shadow);
    }
    box(0,3.58,s*2.91,7.88,.67,.15,jade);
    box(0,4.24,s*2.92,7.95,.115,.15,cream);
    box(0,3.57,s*1.54,6.3,.53,.43,wood);
    for(let i=-4;i<=4;i++) {
      const x=i*.95;
      box(x,4.44,s*2.93,.104,2.43,.104,wood);
      if(i%2===0)box(x,4.44,s*1.34,.09,2.43,.09,wood);
    }
    for(let i=0;i<17;i++) {
      const c=i%2===0?cream:0xdd8052;
      box((i-8)*.47,5.71,s*2.14,.471,.13,1.96,c);
      box((i-8)*.47,5.54,s*3.08,.471,.25,.085,c);
    }
  }
  const ferry=flush('La barquilla · 1893');
  // Keep the passengers separate from the cached beams and cables.
  const passengers=[]
  for(const side of sides)for(const seat of [-3,-2,1,3]){
    const i=passengers.length
    passengers.push({...outfit(i),side,seat,dress:i%2===0,blouse:i===2||i===4,
      skin:[0xc3875d,0xe6ac79,0xbc7855][i%3],hat:i%3===0?cream:i%2?shadow:stone,
      coat:[0x343a43,0x673e32,0x344947,0x574d47][i>>1],frock:[jade,oxide,0x45455a,0x774452][i>>1]})
  }
  movingParts(scene,'Puente Bizkaia • viajeros',(t,parts)=>{
    for(const p of passengers){
      const phase=t*(1.2+.08*p.seat)+p.seat+2*p.side
      passenger(parts,p,ferry.position.x+p.seat*.91,3.835,p.side*1.68,p.side>0?0:Math.PI,phase)
    }
  })
  // The centre aisle takes one traveller each way. At each stop the
  // outgoing passenger crosses the other traveller on the landing.
  movingParts(scene,'Barquilla • embarque',(t,parts)=>{
    // Each person waits on land for a round trip. Stagger the pair by
    // one circuit so someone is always aboard during a crossing.
    for(const shore of sides)for(const lane of sides){
      const u=(t+16+(shore===1?42:0)+(lane===1?0:84))%168
      const dx=u<76?0:Math.min(11.6,(u-76)*1.45,(168-u)*1.45)
      const height=3.29-.26*Math.max(0,Math.min(1,(dx-3.2)/1.5))
      const x=u<76?ferry.position.x:shore*(70+dx)
      const swing=u>=76&&u<84||u>=160?Math.sin(dx*5):0
      parts.place(x+shore*.52,height,lane*.62,-shore*(u<38||u>121?1:-1)*Math.PI/2)
      walker(parts,passengers[(lane===1?1:4)+(shore===1?2:0)],0,.36*swing,.09*swing,.18*Math.sin(t),0)
    }
  })
  return t=>{
    // Constant travel speed with smooth deceleration and a pause at either landing.
    const phase=(t+16)%84;
    const progress=Math.min(1,(phase%42)/34);
    const u=progress < .1 ? 5*progress**2 : progress>.9 ? .9-5*(1-progress)**2 : progress-.05;
    ferry.position.x=(phase<42?1:-1)*(u/.9*140-70);
    return ferry.position.x;
  };
}
