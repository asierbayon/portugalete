import {santurceStreets,abaro,nearTramRoad} from './santurce-streets.js'
import {streets as shopfronts} from './streets.js'
import {outfit,walker} from './people.js'
import {movingParts,shuttle} from './motion.js'
import {canopy,leafClusters,trunk} from './foliage.js'
import {terminus} from './terminus.js'
import * as THREE from './three.js';
import {heritage} from './heritage.js'

// Place the older core in its own axes. u climbs inland, v runs across the lanes.
// See docs/portugalete-1900.md for the harbour chart and survey references.
const angle=.502, co=Math.cos(angle), si=Math.sin(angle);
export function townPoint(u,v){return [-158-u*co+v*si,175+u*si+v*co]}

// See docs/portugalete-1900.md for references, dimensions and estimates.
export function town(scene,ground,obstacle){
 const perches=scene.userData.perches??=[]
 const fronts=[]
 let plot
 let seed=1878;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pick=a=>a[Math.floor(rand()*a.length)];
 const plaster=['#ead5b2','#c4916e','#bf806a','#d8b581','#ede4cf','#9eafa6','#c6ab8c','#e3bd9e'];
 const paint=['#364e45','#604633','#455d68','#773e2f','#66775d','#2c4c4c','#743b29','#4f5a55'];
 const roofs=[0xaf6448,0xba7352,0x945748,0xd07e5a,0xb2654e,0xbe6f57,0xcc8966,0x914f42];
 const limestone=0xffeaca,ashlar=0xb79a7d,wood=0x71432e,metal=0x393b39;
 function texture(w,h,fn){
   const c=document.createElement('canvas');c.width=w;c.height=h;
   const g=c.getContext('2d');fn(g);
   const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;
   t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;
 }
 function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function grit(g,w,h,n){
   for(let i=0;i<n;i++)rect(g,rand()*w,rand()*h,1+rand()*2,1,rand()<.5?'#5e39231c':'#fffbe121');
 }
 // A separate seeded stream keeps surface changes from moving any house.
 let patina=1900;
 const wet=()=>((patina=Math.imul(patina,1664525)+1013904223>>>0)/4294967296);
 const paper=Float32Array.from({length:4096},()=>wet()-.5);
 function noise(x,y,n=64){
   const i=Math.floor(x),j=Math.floor(y);
   let u=x-i,v=y-j;u*=u*(3-2*u);v*=v*(3-2*v);
   const a=(i&(n-1)),b=(i+1)&(n-1),c=64*(j&(n-1)),d=64*((j+1)&(n-1));
   return (paper[c+a]*(1-u)+paper[c+b]*u)*(1-v)+(paper[d+a]*(1-u)+paper[d+b]*u)*v
 }
 // Patchy lime, grime and streaks beneath stone window surrounds.
 function stain(g,w,h,wall){
   const pix=g.getImageData(0,0,w,h),p=pix.data;
   for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k+=4){
     const cloud=noise(i*16/w,j*16/h,16)+.55*noise(i*64/w,j*64/h);
     let grain=cloud*22+(wet()-.5)*14,run=0;
     if(wall){
       const x=i%128,y=j%128;
       run=Math.max(0,noise(i*.31,j*.016)-.07)*(y>94?1.4:.65);
       grain-=run*32+((y<16)?(16-y)*1.8:0);
       if((x<5||x>123)&&y<28)grain-=4;
     }
     p[k]+=grain;p[k+1]+=grain*.92;p[k+2]+=grain*.81;
   }
   g.putImageData(pix,0,0)
 }
 const panes=[];
 function glass(g,i,j,x,y,w,h){
   panes.push([i*128+x,j*128+y,w,h]);
   const shade=g.createLinearGradient(x,y,x+w*.15,y+h);
   const pale=wet()<.28;
   shade.addColorStop(0,'#273539');shade.addColorStop(.09,pale?'#8c9d9d':'#627780');
   shade.addColorStop(.34,pale?'#a1acad':'#758586');shade.addColorStop(.395,'#3c4949');
   shade.addColorStop(.6,'#283536');shade.addColorStop(.99,pale?'#655445':'#172125');
   rect(g,x,y,w,h,shade);
   g.save();g.beginPath();g.rect(x,y,w,h);g.clip();
   for(let q=0;q<w;q+=3){
     const rise=h*(.26+wet()*.14);
     rect(g,x+q,y+rise,3.2,h*.52-rise,'#17272778')
   }
   if(wet()<.54){
     const width=w*(.22+wet()*.55);
     rect(g,x,y,width,h,'#e2d6b364');
     for(let q=0;q<width;q+=3)rect(g,x+q,y,1,h,'#f8f2df33');
   }
   g.fillStyle='#dae9dd2e';g.beginPath();
   g.moveTo(x,y+h*.56);g.lineTo(x+w,y+h*.19);g.lineTo(x+w,y+h*.29);g.lineTo(x,y+h*.63);g.fill();
   rect(g,x,y,w,3,'#1a272980');rect(g,x,y,2,h,'#121a1b77');g.restore();
 }
 // A single atlas of ground floor, sash, shutter, ashlar, and mirador bays.
 const façades=texture(1024,1024,g=>{
   const r=(...a)=>rect(g,...a);
   for(let i=0;i<8;i++)for(let j=0;j<8;j++){
     g.save();g.translate(i*128,j*128);
     const trim='#fff0d3', dark='#35291f', sash=paint[i];
     const shade=(y,w,h=1)=>r(0,y,128,h,w);
     function arch(x,y,w,h,c){
       g.fillStyle=c;g.beginPath();g.arc(x+w/2,y+w/2,w/2,Math.PI,2*Math.PI);g.lineTo(x+w,y+h);g.lineTo(x,y+h);g.closePath();g.fill();
     }
     r(0,0,128,128,plaster[i]);shade(0,'#361c1425',6);
     if(j===0||j===1||j===6){
       r(0,0,128,128,j===1?'#cfb79a':'#ccb395');
       for(let k=0;k<8;k++){shade(k*16,'#674b3e50',2);r(k%2?8:94,k*16,2,16,'#5b3a2545')}
       if(j===0){
         arch(26,10,76,118,trim);arch(31,15,66,113,dark);r(34,44,60,84,sash);
         arch(36,19,56,27,'#5e7072');r(34,44,60,4,dark);
         for(let dx of [-1,0,1]){
           g.save();g.translate(64,45);g.rotate(dx*.81);r(-1,-26,2,26,trim);g.restore();
         }
         for(let x of [37,66])for(let y of [48,88]){r(x,y,25,36,dark);r(x+2,y+2,21,32,sash)}
         r(58,70,4,5,'#d7b36d');r(67,70,4,5,'#d7b36d');
       }else if(j===6){
         r(8,17,112,111,sash);r(14,45,100,80,dark);
         for(let x=19;x<110;x+=32){glass(g,i,j,x,49,26,55);r(x,49,26,6,'#182b2d');r(x,108,26,13,sash)}
         r(10,18,108,2,'#ffffff58');r(10,39,108,2,'#1e151b66');
         g.font='bold 12px Georgia';g.fillStyle=trim;g.textAlign='center';g.fillText(['CAFÉ','VINOS','FONDA','SASTRE','TELAS','PAN','TABERNA','FARMACIA'][i],64,35);
       }
       shade(0,trim,5);
     }else if(j===7){
       // Enclosed timber gallery
       r(0,0,128,128,'#f9e8c9');
       for(let x=4;x<120;x+=30){
         r(x,8,27,85,'#393630');glass(g,i,j,x+2,11,23,78);
         r(x+12,9,2,81,trim);
         r(x,28,28,3,trim);r(x,57,28,3,trim);
         r(x,100,27,20,'#c3aa8b');r(x+2,102,23,16,trim);
       }
       shade(0,'#9e886f',4);shade(93,'#a58767',3);
     }else{
       const a=j===5?30:36,b=j===5?36:21,w=128-2*a,h=j===5?49:j===3?95:79;
       r(a-3,b-1,w+15,h+17,'#4a312648');r(a-3,b+h+11,w+18,3,'#45271d33');
       r(a-5,b-5,w+10,h+10,trim);
       r(a,b,w,h,dark);r(a+3,b+4,w-6,h-8,sash);
       for(let k=0;k<2;k++){
         const x=a+5+k*(w/2-3);glass(g,i,j,x,b+6,w/2-7,h-13);
         r(x,b+h*.34,w/2-7,2,'#d9c8ac');r(x,b+h*.67,w/2-7,2,'#bca081');
       }
       if(j===4)for(const x of [5,94]){
         r(x,b,29,h,sash);for(let k=b+6;k<b+h-4;k+=5)r(x+2,k,25,2,'#2e271c70')
       }
       if(j===3){r(a-10,10,w+20,6,trim);r(a-10,16,w+20,5,'#61422b55');shade(122,trim,5)}
       r(a-9,b+h+4,w+18,5,trim);r(a-9,b+h+9,w+18,3,'#432f2744');
     }
     g.restore()
   }
   grit(g,1024,1024,85000);stain(g,1024,1024,true)
 });
 // Mask the reflection by glazing position. Cool paint and worn plaster
 // can have the same colour as the sky, but must stay matte.
 const specular=texture(1024,1024,g=>{
   rect(g,0,0,1024,1024,'#000');
   for(const [x,y,w,h] of panes)rect(g,x+1,y+1,w-2,h-2,'#c5c5c5');
 });
 specular.colorSpace=THREE.NoColorSpace;
 const env=new THREE.CubeTexture(Array.from({length:6},(_,face)=>{
   const c=document.createElement('canvas');c.width=c.height=128;
   const g=c.getContext('2d');
   if(face===2||face===3)rect(g,0,0,128,128,face===2?'#86b1d1':'#85796a');
   else{
     const sky=g.createLinearGradient(0,0,0,128);
     sky.addColorStop(0,'#76b0ce');sky.addColorStop(.5,'#fff5d9');sky.addColorStop(.51,'#537682');sky.addColorStop(1,'#879fa1');
     rect(g,0,0,128,128,sky);
     for(let i=0;i<128;i++){
       const ridge=9+noise(i*.036,face)*15+noise(i*.25,face)*3;
       rect(g,i,65-ridge,1,ridge,'#405956');
     }
     if(face<2)for(let i=0;i<128;i+=7){
       const h=5+wet()*11;
       rect(g,i,66-h,7,h,wet()<.65?'#9c8971':'#5c615a');
       rect(g,i,65-h,7,2,'#7a4b3c');
     }
   }
   return c;
 }));
 env.colorSpace=THREE.SRGBColorSpace;env.needsUpdate=true;
 // Curved interlocking canal tiles. The highlight runs along the crown and
 // the dark lip across each row. A periodic damp pattern breaks up long slopes.
 const tiles=texture(512,512,g=>{
   const pix=g.createImageData(512,512),p=pix.data;
   const fired=Float32Array.from({length:256},()=>rand()-.5);
   for(let y=0,k=0;y<512;y++)for(let x=0;x<512;x++,k+=4){
     const i=x>>5,j=y>>5,idx=i+16*j;
     const xx=((x%32)+.75*fired[idx])/32;
     const yy=(y%32)+1.2*fired[idx];
     const pitting=noise(x/8,y/8);
     const moss=Math.max(0,noise(x/128,y/128,4)+.37*noise(x/32,y/32,16)+pitting*.35);
     const radius=xx-.43+.05*yy/32;
     const crown=radius>-.29&&radius<.27?Math.max(-.87,.99-12*(radius+.08)**2):-.14;
     const light=204+fired[idx]*48+crown*40+(xx<.14?-28:0)+pitting*23+(wet()-.5)*18
          -(yy<2?64:yy<4?25:yy>29?-21:0);
     p[k]=light-112*moss;p[k+1]=light+fired[idx]*25-45*moss;p[k+2]=light+fired[idx]*36-54*moss;p[k+3]=255;
   }
   g.putImageData(pix,0,0)
 });
 const setts=texture(256,256,g=>{
   rect(g,0,0,256,256,'#a99782');
   for(let y=0;y<256;y+=16)for(let x=-32+(y%32);x<256;x+=32)rect(g,x,y,31,15,pick(['#dccdb6','#dad0bf','#efe1c7','#d5c8ae','#e2d4be']));
   grit(g,256,256,5200);stain(g,256,256,false)
 });
 // Store static geometry directly, including baked low-frequency occlusion.
 const batch=(map,shadow=true)=>({p:[],uv:[],c:[],map,shadow});
 const faces=batch(façades), roof=batch(tiles), paving=batch(setts,false), masonry=batch(setts), ornament=batch(null);
 const color=new THREE.Color();
 function quad(b,a,d,e,f,col=0xffffff,u=0,v=0,U=1,V=1,shadow=1){
   color.set(col);
   const {r,g,b:blue}=color;
   b.p.push(...a,...d,...e,...a,...e,...f);
   b.uv.push(u,v,U,v,U,V,u,v,U,V,u,V);
   for(let i of [shadow,shadow,1,shadow,1,1])b.c.push(r*i,g*i,blue*i)
 }
 const boxes=[],chimneys=[];
 function box(x,y,z,w,h,d,c){boxes.push([x,y,z,w,h,d,c])}
 // Roads, quays and squares overlap in plan. Subtract later footprints at
 // build time so each cobble belongs to just one triangle, even at crossings.
 // Clip kerbs under every carriageway so a through road also opens at
 // side streets. Squares cover both, while the quay sits underneath.
 const quay=[],kerbEnds=[],kerbs=[],streetEnds=[],streets=[],squares=[]
 function patch(corners,layer){
   const cells=[],xs=corners.map(p=>p[0]),zs=corners.map(p=>p[1])
   const margin=Math.max(...zs)< -714?1/8192:0
   const edges=corners.map(([x,z],i)=>{
     const [u,w]=corners[(i+1)%corners.length],k=1/Math.hypot(u-x,w-z)
     return ([X,Z])=>((w-z)*(X-x)-(u-x)*(Z-z))*k+margin
   })
   layer.push({cells,edges,x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)})
   return cells
 }
 function tile(cells,a,b,c,d,col,u,v,U,V){
   // Far from the origin, long edges meeting at a T can overlap after
   // conversion to Float32. Split the wide streets across their width.
   if(a[1]< -710){
     const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2]
     if(Math.hypot(a[0]-d[0],a[1]-d[1])>1.96){
       const e=mid(a,d),f=mid(b,c),h=(v+V)/2
       tile(cells,a,b,f,e,col,u,v,U,h)
       tile(cells,e,f,c,d,col,u,h,U,V)
       return
     }
     if(Math.hypot(a[0]-b[0],a[1]-b[1])>2.32){
       const e=mid(a,b),f=mid(d,c),h=(u+U)/2
       tile(cells,a,e,f,d,col,u,v,h,V)
       tile(cells,e,b,c,f,col,h,v,U,V)
       return
     }
   }
   cells.push({col,points:[[...a,u,v],[...b,U,v],[...c,U,V],[...d,u,V]]})
 }
 function subtract(poly,edges){
   const outside=[]
   for(const distance of edges){
     const ds=poly.map(distance)
     if(Math.max(...ds)<1e-6)return [...outside,poly]
     if(Math.min(...ds)>-1e-6)continue
     const keep=[],inside=[]
     for(let i=0;i<poly.length;i++){
       const j=(i+1)%poly.length,a=poly[i],b=poly[j]
       if(ds[i]<0)keep.push(a);else inside.push(a)
       if(ds[i]*ds[j]<0){
         const t=ds[i]/(ds[i]-ds[j])
         const cut=a.map((p,k)=>p+t*(b[k]-p))
         keep.push(cut);inside.push(cut)
       }else if(ds[i]===0)keep.push(a)
     }
     outside.push(keep);poly=inside
   }
   return outside
 }
 function lift(x,z){
   // Blend the higher square into the level promenade at its edges.
   const plaza=Math.min(-86-x,z-92,164-z)
   const lane=Math.min(-124-x,6)
   const walk=Math.min(x+91,-85-x)
   return .07+Math.max(0,Math.min(.15,plaza*.025),lane*.018,Math.min(.04,walk*.026))
 }
 function pave(){
   const patches=[...quay,...kerbEnds,...kerbs,...streetEnds,...streets,...squares]
   for(let i=0;i<patches.length;i++){
     const p=patches[i]
     const masks=patches.slice(i+1).filter(q=>q.x1>p.x0&&q.x0<p.x1&&q.z1>p.z0&&q.z0<p.z1)
     for(const {col,points} of p.cells){
       let polygons=[points]
       for(const m of masks){
         if(points.every(([x])=>x<=m.x0)||points.every(([x])=>x>=m.x1)||
            points.every(([,z])=>z<=m.z0)||points.every(([,z])=>z>=m.z1))continue
         polygons=polygons.flatMap(poly=>subtract(poly,m.edges))
         if(!polygons.length)break
       }
       color.set(col)
       // Slivers at tangencies can collapse at GPU precision.
       for(const poly of polygons)for(let j=2;j<poly.length;j++){
         const a=poly[0],b=poly[j-1],c=poly[j]
         const x=Math.fround(a[0]),z=Math.fround(a[1]),u=Math.fround(b[0]),w=Math.fround(b[1])
         const r=Math.fround(c[0]),t=Math.fround(c[1])
         if((w-z)*(r-x)-(u-x)*(t-z)<1e-6)continue
         for(const [X,Z,U,V] of [a,b,c]){
           paving.p.push(X,ground(X,Z)+lift(X,Z),Z)
           paving.uv.push(U,V);paving.c.push(color.r,color.g,color.b)
         }
       }
     }
   }
 }
 function path(x1,z1,x2,z2,c,layer=quay){
   const cells=patch([[x1,z2],[x2,z2],[x2,z1],[x1,z1]],layer)
   const nz=Math.ceil((z2-z1)/8)
   for(let x=x1;x<x2;){
     // Resolve the dip between Muelle Nuevo and the rear lane.
     const X=Math.min(x2,x+(x< -116?2:5))
     for(let j=0;j<nz;j++){
       const z=z1+j*(z2-z1)/nz,Z=z1+(j+1)*(z2-z1)/nz
       tile(cells,[x,Z],[X,Z],[X,z],[x,z],c,x/4,-Z/4,X/4,-z/4)
     }
     x=X
   }
 }
 function house(x,z,d,w,floors,style='urban',tone=Math.floor(rand()*8),roofColor=pick(roofs),rotation=0){
   const startBox=boxes.length, parts=[faces,roof,masonry,ornament].map(b=>[b,b.p.length]);
   const cr=Math.cos(rotation), S=Math.sin(rotation);
   const named=['uriguen','dome','mansard','pediment','epalza','chapel','urizar'].includes(style);
   let front=x+d/2,back=x-d/2,left=z-w/2,right=z+w/2;
   let grand=named||style==='villa'||style==='civic'||style==='calvo',civic=style==='civic',calvo=style==='calvo';
   const floorH=grand?3.98:3.1+rand()*.34;
   const cols=(W)=>Math.max(2,Math.round(W/(grand?3.7:3.2)));
   function surface([px,,pz],height){
     return height(x+cr*(px-x)+S*(pz-z),z-S*(px-x)+cr*(pz-z));
   }
   // Work in the plot's axes. Even bay counts put the door half a bay
   // away from the centre, and either jamb can be on the uphill side.
   function wall(side){
     const length=side<2?w:d;
     const n=civic&&side===0?9:named&&side<2&&w<13?3:cols(length),bay=length/n;
     function at(q,y,extra=0){
       if(side===0)return [front+extra,y,right-q];
       if(side===1)return [back-extra,y,left+q];
       if(side===2)return [front-q,y,left-extra];
       return [back+q,y,right+extra];
     }
     function threshold(i,halfWidth){
       let level=-Infinity;
       for(const k of [-1,0,1])for(const out of [0,.32]){
         level=Math.max(level,surface(at((i+.5+k*halfWidth)*bay,0,out),streetLevel));
       }
       return level+.04;
     }
     const entry=Math.floor(n/2);
     return {side,length,n,bay,at,threshold,entry,sill:threshold(entry,.34)};
   }
   const walls=[0,1,2,3].map(wall);
   const sideBays=4,arcadeDepth=d/sideBays;
   // Keep the upper floors level. Allow for a full-height door even
   // where the back of the house is nearly a storey above the street.
   let base=ground(x+cr*d*.5,z-S*d*.5);
   if(civic){
     // One continuous floor behind the eight arches, set by the uphill
     // end of the recessed arcade. Broad steps meet the sloping plaza.
     for(let q=0;q<=w;q++)base=Math.max(base,surface(walls[0].at(q,0,-arcadeDepth),streetLevel)+.06);
   }else for(const {sill} of walls)base=Math.max(base,sill+2.55-floorH);
   const h=base+floors*floorH,peak=grand?3.4:Math.min(w,d)*(.19+rand()*.12);
   const shade=0.8+rand()*.2;
   const t=grand?.61:.32;
   let W=w/2+t,D=d/2+t;
   let ridge=grand||rand()<.32?Math.max(0,W-D*.72):W-.01;
   if(!grand&&w<11)ridge=W-.01;
   let A=[front+t,h,z+W],B=[front+t,h,z-W],C=[back-t,h,z-W],E=[back-t,h,z+W],P=[x,h+peak,z+ridge],Q=[x,h+peak,z-ridge];
   let off=(W-ridge)/4;
   // Trapezoidal hip UV projection, aligned along each ridge.
   function slope(a,b,c,e,run,end,up){
     let idx=roof.uv.length;
     quad(roof,a,b,c,e,roofColor,0,0,run/4,up/4,.86);
     roof.uv[idx+4]-=end;roof.uv[idx+8]-=end;roof.uv[idx+10]+=end;
   }
   slope(A,B,Q,P,2*W,off,Math.hypot(D,peak));
   slope(C,E,P,Q,2*W,off,Math.hypot(D,peak));
   for(let [a,b,c] of [[B,C,Q],[E,A,P]]){
     if(W-ridge>.12)slope(a,b,c,c,2*D,D/4,Math.hypot(W-ridge,peak));
     else {
       quad(ornament,a,b,c,c,plaster[tone],0,0,1,1,.78);
       // Bargeboards follow both rakes. Recess the attic grille between them.
       const side=Math.sign(a[2]-z),end=a[2]+side*.055;
       for(const e of [a,b]){
         const low=[e[0],h,end],high=[x,h+peak,end];
         quad(ornament,low,high,[x,h+peak-.16,end],[e[0],h-.16,end],wood);
       }
       if(peak>1.38&&Math.sin(x*7+z*4+side)>-.22){
         const mid=h+peak*.39;
         box(x,mid,end,.93,.72,.15,limestone);
         box(x,mid,end+side*.09,.72,.53,.08,0x392d26);
         for(let r=-1;r<2;r++)box(x,mid+.14*r,end+side*.14,.71,.049,.07,0x846349)
       }
     }
   }
   box(x,h-.12,z,d+t*2,.24,w+2*t,grand?limestone:wood);
   for(let k=-ridge+.4;k<ridge;k+=1.4)perches.push({x:x+S*k,y:h+peak+.085,z:z+cr*k})
   if(ridge>0.2)box(x,h+peak,z,.21,.17,ridge*2+.07,roofColor);
   if(grand)box(x,h-.5,z,d+.21,.4,w+.21,ashlar);
   const chim=named?1:grand?4:rand()<.35?2:1;
   for(let k=0;k<chim;k++){
     const cx=x+(k%2?-.17:.17)*d,cz=z+(k<2?.25:-.25)*w, top=h+peak+rand()*1.2;
     box(cx,(h+top)/2,cz,.78,top-h,1,grand?ashlar:pick([0xae6240,0xe2c39e,0xcf9b78]));
     box(cx,top-.22,cz,.89,.13,1.1,0x724834);
     box(cx,top,cz,.96,.24,1.2,wood);
     box(cx,top+.11,cz,1.04,.09,1.27,grand?ashlar:0xa2654b);
     if(grand||k===0){
       perches.push({x:x+cr*(cx-x)+S*(cz-z),y:top+.675,z:z-S*(cx-x)+cr*(cz-z)})
       box(cx,top+.17,cz,.63,.13,.8,0x473530);
       box(cx,top+.4,cz,.47,.44,.58,0x87513e);
       box(cx,top+.61,cz,.55,.105,.68,0x744432)
       box(cx,top+.66,cz,.37,.03,.49,0x292326)
       // Use the same plot rotation as the chimney, without advancing the layout RNG.
       if(k===0&&!civic&&style!=='chapel'&&Math.sin(x*81+z*39)>.79){
         chimneys.push({x:x+cr*(cx-x)+S*(cz-z),y:top+.675,z:z-S*(cx-x)+cr*(cz-z),scale:.86+.14*Math.sin(z)})
       }
     }
   }
   const bayStyle=pick([2,3,4,4]),gallery=!named&&style!=='rural'&&!civic&&!calvo&&rand()<.34,shops=style==='old'||style==='urban'&&rand()<.28;
   function elevation({side,length,n,bay,at,threshold,entry,sill}){
     function trim(q,y,extra,l,ht,dep,col){
       const p=at(q,y,extra);
       box(...p,side<2?dep:l,ht,side<2?l:dep,col);
     }
     function stone(q,width,lo,hi,depth=0){
       quad(masonry,at(q,lo,depth),at(q+width,lo,depth),at(q+width,hi,depth),at(q,hi,depth),
         0xc8b39b,q/5,(lo-base)/5,(q+width)/5,(hi-base)/5,.51);
     }
     const primary=side===0||calvo&&side===3;
     if(primary||grand){
       trim(length/2,h-.27,.1,length+.35,.18,.34,grand?0xd7c1a1:0x66422c);
       trim(length/2,h-.13,t-.04,length+.48,.16,.18,0x5c5046);
       if(!civic){
         trim(.19,(h+base)/2,.13,.104,h-base,.12,0x5f544c);
         for(let j=0;j<floors;j++)trim(.19,base+j*floorH+.61,.13,.15,.11,.17,metal)
       }
     }
     const corners=grand&&primary&&!named;
     // Build both faces and the curved soffit of each arch. The outer
     // edge reaches the pier axis so neighbouring spandrels meet.
     const top=base+floorH;
     function arcadeBay(q,span){
       const radius=span/2-.31,spring=base+1.84;
       function ring(k,r,depth){
         const a=k*Math.PI/14;
         return at(q+span/2+Math.cos(a)*r,spring+Math.sin(a)*r*(floorH-1.92)/(span/2),depth);
       }
       for(let k=0;k<14;k++){
         const a=ring(k,radius,.17),b=ring(k+1,radius,.17);
         const c=ring(k,radius,-.51),d=ring(k+1,radius,-.51);
         const u=ring(k,span/2,.17),v=ring(k+1,span/2,.17);
         const cap=p=>[p[0],top,p[2]];
         quad(ornament,a,b,v,u,k%2?limestone:0xe6c7a3);
         quad(ornament,u,v,cap(v),cap(u),ashlar);
         quad(ornament,a,b,d,c,0x987c61);
         quad(ornament,c,d,cap(d),cap(c),0x92745b);
       }
     }
     function arcadeDoor(q,span,level){
       const u=tone/8+.001;
       quad(faces,at(q,level,-arcadeDepth),at(q+span,level,-arcadeDepth),
         at(q+span,top,-arcadeDepth),at(q,top,-arcadeDepth),0x998776,u,.876,u+.123,.999,.65);
     }
     function pier(q,level=base){
       const height=base+1.9-level;
       trim(q,level+height/2,-.14,.62,height,.74,ashlar);
       trim(q,level+.28,-.14,.79,.56,.9,metal);
       trim(q,base+1.85,-.14,.83,.22,.91,limestone);
     }
     // Eight ground arches beneath nine upper bays.
     if(civic&&primary){
       const span=length/8;
       const plaza=surface(at(0,0,4),streetLevel);
       const steps=Math.ceil((base-plaza)/.16)+1;
       for(let k=0;k<steps;k++){
         const level=base-.16*k;
         trim(length/2,level-1,.18+.36*k,length+.82,2,.36,k%2?ashlar:0xcab498);
       }
       trim(length/2,top-.04,-arcadeDepth/2,length,.12,arcadeDepth,0x907560);
       for(let i=0;i<8;i++){
         const q=i*span;
         arcadeBay(q,span);
         pier(q);
         quad(masonry,at(q,base),at(q+span,base),at(q+span,base,-arcadeDepth),
           at(q,base,-arcadeDepth),0xbda48a,0,0,span/4,arcadeDepth/4,1.65);
       }
       pier(length);
       // Leave both ends open for the galleries up the side streets.
       const panel=(length-2*arcadeDepth)/6;
       for(let i=0;i<6;i++)arcadeDoor(arcadeDepth+i*panel,panel,base);
       for(let i=0;i<9;i++){
         const q=(i+.5)*bay, y=base+floorH*2;
         trim(q,y,.31,2.5,.2,.75,limestone);
         trim(q,y+.96,.67,2.45,.1,.12,metal);
         for(let j=-4;j<=4;j++)trim(q+j*.3,y+.5,.67,.079,.92,.09,metal)
       }
     }
     if(civic&&side>=2){
       // Walk uphill on both sides. The first opening shares its floor,
       // ceiling and corner pier with the gallery facing the square.
       const span=arcadeDepth,up=side===2?1:-1;
       let level=base,stop=up>0?0:length;
       // Tie the two projecting faces together above the corner capital.
       trim(stop+up*.03,top-1,-.03,.42,2,.42,ashlar);
       trim(stop+up*.23,base-1,.19,.52,2,.46,ashlar);
       for(let i=0;i<sideBays;i++){
         const q=up>0?i*span:length-(i+1)*span;
         const start=up>0?q:q+span,end=start+up*span;
         const prev=level;
         let landing=prev;
         if(i)for(const depth of [0,-span/2,-span]){
           landing=Math.max(landing,surface(at(end,0,depth),streetLevel)+.08);
         }
         if(top-landing<2.5){
           stone(up>0?q:0,length-i*span,base-5,top);
           break;
         }
         level=landing;
         stop=end;
         arcadeBay(q,span);
         pier(end,level);
         trim(end,level-1,-.04,.8,2,.84,ashlar);
         stone(q,span,base-5,level);
         if(i){
           trim(q+span/2,top-.04,-span/2,span,.12,span,0x907560);
           arcadeDoor(q,span,level);
           if(level>prev)stone(q,span,prev,level,-span);
           // Climb to the next landing inside the gallery.
           const count=Math.ceil((level-prev)/.17);
           for(let k=0;k<count;k++){
             trim(start+up*(k+.5)*.28,prev+(level-prev)*(k+1)/count-1,-span/2-.01,
               .28,2,span-.02,k%2?ashlar:0xcab498);
           }
           const run=span-count*.28;
           trim(end-up*run/2,level-1,-span/2-.01,run,2,span-.02,0xbfa78c);
         }
         // Wide entrance steps die into the rising pavement.
         const rise=level-surface(at(start,0,.3),streetLevel);
         for(let k=0;k<Math.ceil(rise/.16);k++){
           trim(q+span/2,level-.16*k-1,.16+.32*k,span-.62,2,.32,k%2?ashlar:0xcab498);
         }
       }
       trim(stop,(level+top)/2,-span/2,.16,top-level,span,0x907560);
       trim(stop,top-1,-.18,.18,2,.72,ashlar);
     }
     for(let i=0;i<n;i++){
       const q=i*bay;
       const shop=shops&&primary&&i!==entry;
       if(plot&&shop&&i===0){
         const [px,,pz]=at(bay/2,0)
         fronts.push({...plot,index:fronts.length,bay,door:entry*bay,a:rotation+Math.PI/2,
           x:x+cr*(px-x)+S*(pz-z),z:z-S*(px-x)+cr*(pz-z),y:threshold(i,.46)})
       }
       const bottom=civic?base:i===entry?sill:shop?threshold(i,.46):base;
       if(!civic||side<2)stone(q,bay,base-5,civic&&side===1?top:bottom);
       // Fill above downhill openings instead of stretching the joinery.
       const lintel=Math.min(base+floorH,bottom+floorH+.28);
       if(lintel<base+floorH)stone(q,bay,lintel,base+floorH);
       for(let j=0;j<floors;j++){
         if(civic&&j===0){
           if(!primary)wet(); // Preserve the patina sequence.
           continue;
         }
         const y=j?base+j*floorH:bottom, height=j?floorH:lintel-bottom;
         const styleId=j===0?(i===entry?0:shop?6:2)
            :grand?(calvo&&j===floors-1?5:3):bayStyle;
         const covered=primary&&gallery&&(i===0||i===n-1)&&j>0;
         const inset=!covered&&styleId>=2&&styleId<=5;
         // The open shutter leaves use their own section of the atlas.
         // Underneath them expose plain plaster, even at oblique angles.
         const shutters=inset&&styleId===4&&side<2;
         const column=styleId===6?(tone+3*i)%8:tone;
         const u=column/8+.001,v=(7-(shutters?2:styleId))/8+.001;
         if(styleId===0){
           const mid=q+bay/2;
           // Sample each rotated doorstep, stopping where the lane meets
           // the tread. Limit the run to keep the narrow streets passable.
           for(let k=0;k<6;k++){
             const out=.15+.28*k,level=bottom-.17*k;
             const below=surface(at(mid,level,out),ground);
             if(below+.065>=level)break;
             trim(mid,(level+below)/2-.22,out,bay*.68,level-below+.32,.28,0x907e6b);
             trim(mid,level-.032,out+.016,bay*.68+.05,.066,.306,k%2?0xbbaa94:0xc6b298);
           }
         }
    
         // Match the texture across extra vertices just below the cornice
         // and along the plinth. Shared baked lighting for GPU and Canvas.
         const light=.91+.09*wet(),tint=new THREE.Color().setRGB(light,light,light);
         function panel(a,b,lo,hi,left=0,right=1,depth=0){
           const k=faces.c.length;
           const l=q+bay*left,r=q+bay*right,bottom=y+a*height,top=y+b*height;
           quad(faces,at(l,bottom,depth),at(r,bottom,depth),at(r,top,depth),at(l,top,depth),
             tint,u+left*.123,v+a*.123,u+right*.123,v+b*.123,lo);
           for(const n of [6,12,15])for(let l=0;l<3;l++)faces.c[k+n+l]*=hi;
         }
         if(inset){
           // Align the four reveals to the sash pixels on the 128px atlas.
           const attic=styleId===5,door=styleId===3;
           const margin=(attic?29:35)/126,low=(attic?42:door?11:27)/126,high=(attic?91:106)/126;
           const l=q+bay*margin,r=q+bay*(1-margin),bottom=y+floorH*low,top=y+floorH*high;
           const depth=grand?-.19:-.145;
           panel(0,low,j?shade:.32,.86);
           panel(low,high,.86,1,0,margin);
           panel(low,high,.86,1,1-margin,1);
           panel(high,1,1,j===floors-1?.34:1);
           panel(low,high,.85,.61,margin,1-margin,depth);
           for(const edge of [l,r]){
             quad(ornament,at(edge,bottom),at(edge,bottom,depth),at(edge,top,depth),at(edge,top),ashlar)
           }
           for(const level of [bottom,top]){
             quad(ornament,at(l,level),at(r,level),at(r,level,depth),at(l,level,depth),level===top?0x79614d:limestone)
           }
           const mid=q+bay/2;
           trim(mid,bottom-.095,.055,r-l+.41,.145,.43,grand?limestone:0xd6bd9d);
           if(!grand&&side<2)trim(mid,top+.119,.043,r-l+.32,.16,.21,0xd9bd98);
           if(shutters){
             for(const sign of [-1,1]){
               const hinge=mid+sign*((r-l)/2+.05),angle=.13+.54*(1+Math.sin(x+z*3+q*5+j+sign));
               const tip=hinge+sign*.229*bay*Math.cos(angle),out=.06+.229*bay*Math.sin(angle);
               const U=tone/8+(sign<0?6:95)/1024;
               const [a,b]=sign<0?[[tip,out],[hinge,.06]]:[[hinge,.06],[tip,out]];
               // Both sides of a projecting shutter can be seen from the lane.
               for(const [p1,p2] of [[a,b],[b,a]]){
                 quad(faces,at(p1[0],bottom,p1[1]),at(p2[0],bottom,p2[1]),at(p2[0],top,p2[1]),at(p1[0],top,p1[1]),
                   0xffffff,U,.403,U+.026,.479,.82)
               }
             }
           }
           if(!grand&&j&&side<2&&Math.cos(z*2.3+q*4+j*9+x)>.86){
             trim(mid,bottom-.027,.25,1.06,.23,.28,0x984b32);
             trim(mid,bottom+.08,.25,1.14,.07,.33,0xbd7654);
             for(let k=-2;k<=2;k++){
               const pos=mid+k*.204,dy=.04*Math.sin(k*5+q);
               trim(pos,bottom+.16+dy,.26,.23,.16,.26,k%2?0x455831:0x627238);
               trim(pos+.037,bottom+.26+dy,.34,.107,.11,.12,k%2?0xe8c798:0xb52c25)
             }
           }
         }else if(j===floors-1){panel(0,.77,shade,1);panel(.77,1,1,.28)}
         else if(!j){panel(0,.21,.23,.74);panel(.21,1,.74,1)}
         else panel(0,1,shade,1);
       }
       if(primary&&grand&&!gallery){
          for(let j=1;j<floors;j++){
            const yy=base+(j+1)*floorH;
            trim(q+bay/2,yy-.37,.14,bay*.69,.16,.33,0xe0c9a4);
            trim(q+bay/2,yy-.24,.16,bay*.75,.09,.38,limestone)
          }
       }
       if(primary&&gallery&&(i===0||i===n-1)){
         for(let j=1;j<floors;j++){
           let y=base+j*floorH;
           quad(faces,at(q+.11,y,.76),at(q+bay-.11,y,.76),at(q+bay-.11,y+floorH,.76),at(q+.11,y+floorH,.76),0xffffff,.001,.001,.124,.124,.8);
         }
         trim(q+bay/2,base+(floors+1)*floorH/2,.365,bay-.18,(floors-1)*floorH,.75,limestone);
         for(const edge of [q+.12,q+bay-.12]){
           trim(edge,base+(floors+1)*floorH/2,.775,.11,(floors-1)*floorH,.12,limestone)
         }
         for(let j=1;j<floors;j++)trim(q+bay/2,base+j*floorH,.48,bay-.08,.16,.81,ashlar);
         trim(q+bay/2,h,.46,bay+.05,.2,1.02,wood)
       }
     }
     if(corners){
       for(const q of [.26,length-.26,length*.33,length*.67]){
         const foot=civic?top:base;
         trim(q,(foot+h)/2,.14,.4,h-foot,.3,limestone);
         trim(q,h-.65,.2,.71,.32,.46,limestone);
       }
       trim(length/2,base+floorH,.19,length+.2,.21,.43,limestone);
     }
     if(primary&&!['uriguen','dome','chapel'].includes(style)&&(grand||!gallery&&rand()<.45)&&floors>1){
       const l=grand?length*(civic?.955:.42):length*.83;
       for(let j=1;j<(calvo||civic?2:floors);j++){
         const y=base+j*floorH;
         if(j===1&&plot&&side===0)fronts.at(-1).balcony=y
         trim(length/2,y,.46,l,.21,1.12,grand?limestone:ashlar);
         trim(length/2,y+.9,.94,l,.095,.1,metal);
         trim(length/2,y+.3,.94,l,.09,.1,metal);
         const posts=Math.ceil(l/(grand?.42:.77));
         for(let i=0;i<=posts;i++)trim((length-l)/2+l*i/posts,y+.48,.94,.075,.88,.075,metal)
       }
     }
     if(primary&&(calvo||civic)){
       let L=length*.32,mid=length/2;
       trim(mid,h+.56,.03,L,1.1,.7,ashlar);
       trim(mid,h+1.04,.03,L+.66,.16,.89,limestone);
       if(civic){
         trim(mid,h+1.35,.33,3.47,2.1,.54,ashlar);
         trim(mid,h+2.43,.37,3.88,.25,.62,limestone);
         trim(mid,h+1.52,.66,1.31,1.36,.25,0xc09643);
         trim(mid,h+1.52,.80,1.04,1.06,.14,0x912d26);
         trim(mid,h+1.52,.91,.61,.75,.15,0xe9c073);
       }else quad(ornament,at(mid-L/2,h+1,.45),at(mid+L/2,h+1,.45),at(mid,h+3,.45),at(mid,h+3,.45),limestone);
       for(let i=0;i<=n;i++){
         trim(i*bay,h+.57,0,.35,1.14,.35,limestone);
         trim(i*bay,h+1.19,0,.49,.23,.49,ashlar)
       }
       trim(mid,h+.86,0,length,.16,.24,limestone);
     }
   }
   walls.forEach(elevation);
   if(civic)box(x,base-.12,z,d,.2,w-.03,ashlar);
   // Rotate all façade batches, joinery and roof together around the plot.
   if(rotation){
     function rotate(a,i){
       const X=a[i]-x,Z=a[i+2]-z;
       a[i]=x+cr*X+S*Z;a[i+2]=z-S*X+cr*Z;
     }
     for(const [b,k] of parts)for(let i=k;i<b.p.length;i+=3)rotate(b.p,i);
     for(let i=startBox;i<boxes.length;i++){rotate(boxes[i],0);boxes[i][7]=(boxes[i][7]||0)+rotation}
   }
   obstacle(x,z,d+1.1,w+.8,h+peak+.4,rotation)
 }

 // Butt ends leave a wedge of grass on the outside of each bend.
 // Round only shared ends, leaving landings and doorsteps square.
 const ends=new Map(),kerb=0x9a8268
 function join([x,z],radius,shade){
   const key=x+','+z,previous=ends.get(key)
   if(previous===undefined){ends.set(key,radius);return}
   if(previous===0)return
   ends.set(key,0)
   const r=Math.min(previous,radius)
   for(const [size,layer,col] of [[r,kerbEnds,kerb],[r-.42,streetEnds,shade]]){
     const ring=Array.from({length:16},(_,i)=>{
       const a=i*Math.PI/8
       return [x+size*Math.cos(a),z-size*Math.sin(a)]
     })
     const cells=patch(ring,layer)
     for(let i=0;i<ring.length;i++){
       const fan=[[x,z],ring[i],ring[(i+1)%ring.length]]
       cells.push({col,points:fan.map(([u,v])=>[u,v,u/4,-v/4])})
     }
   }
 }
 function road(a,b,width,shade=0xd7c5ac){
   const [x,z]=a,dx=b[0]-x,dz=b[1]-z,length=Math.hypot(dx,dz);
   const ux=dx/length,uz=dz/length,steps=Math.ceil(length/2.1);
   const edge=(d,t)=>[x+ux*d-uz*t,z+uz*d+ux*t]
   const k=width/2
   join(a,k,shade);join(b,k,shade)
   for(const [l,r,c,layer] of [[-k,-k+.42,kerb,kerbs],[-k+.42,k-.42,shade,streets],[k-.42,k,kerb,kerbs]]){
     const strip=patch([edge(0,r),edge(length,r),edge(length,l),edge(0,l)],layer)
     for(let j=0;j<steps;j++){
       const p=length*j/steps,q=length*(j+1)/steps
       tile(strip,edge(p,r),edge(q,r),edge(q,l),edge(p,l),c,p/4,-r/4,q/4,-l/4)
     }
   }
 }
 path(-126,-195,-80.25,457,0xe3d4c5);
 path(-91,-195,-85,457,0xcdbda8);
 // Four cantones, the central one aligned with the transporter landing.
 road([-132,-195],[-132,102],10.5);
 for(const z of [-113.27,-54.27,0,44.87])road([-82,z],[-136,z],6.54);
 road([-132,97],[-227,111],6.8);
 road([-227,111],[-284,149],6.8);
 road([-135,-166],[-215,-261],6.2);
 // Abaro carriage road, cliff walk, upland lane and private drives.
 function route(width,...points){
   for(let i=1;i<points.length;i++)road(points[i-1],points[i],width)
 }
 route(4.4,[-215,-261],[-213,-373],[-263,-454],[-272,-517],[-300,-615],[-326,-705])
 route(6.47,...abaro)
 route(3.16,[-345,-366],[-366,-366])
 route(3.83,[-332,-552],[-351,-554],[-363,-556],[-381,-556])
 route(2.55,[-381,-556],[-388.7,-561.65])
 route(2.25,[-373,-556],[-380,-579],[-418,-604])
 route(2.55,[-351,-554],[-359,-510],[-366,-498])
 route(2.58,[-316,-677],[-309,-676])
 route(3.71,[-331,-332],[-251,-332])
 route(2.38,[-252,-332],[-254,-306],[-245,-272],[-235,-272])
 route(2.64,[-289,-332],[-288,-376],[-293,-376])
 route(2.33,[-289,-332],[-292,-281],[-297,-277])
 route(4.85,[-217.6,-332],[-213,-332])
 // Cross the ridge between the walled plots, and turn back to the
 // cliff walk beyond the northern edge of Lexarza.
 route(4.12,[-334.35,-188],[-311,-188],[-253,-173],[-219,-173],[-195,-181],[-154,-188.56])
 route(3.7,[-349.5,-440],[-319,-425],[-279,-416],[-248,-429.7])
 // The orchard entrance and Epalza's rear gate open onto the two
 // narrow lanes between the enclosures.
 route(2.76,[-290,-215],[-256,-215],[-218,-237],[-194.8,-237])
 route(2.32,[-266,-68],[-257,-70],[-257,-121],[-218.5,-115],[-206,-113],[-132,-113.27])
 route(2.9,[-328.6,-58],[-301,-58],[-286,-53],[-259,-56],[-257,-70])
 road([-132,14],[-196,52],5.4);
 // Bend outside Santa Clara's enclosure, with a fork to the high road.
 route(5.4,[-196,52],[-217,75],[-224,96],[-227,111])
 route(4.25,[-227,111],[-273,109],[-322,117])
 road([-284,149],[-301,178],4.2)
 road([-301,178],[-301,220],4.2)
 const rear=-46
 // Pass the farm on its uphill side on the way to the middle cantón.
 route(3.55,[-241,120.33],[-241,141],townPoint(67,rear))
 // Plaza del Solar before its early twentieth-century enlargement.
 path(-144,92,-86,164,0xe6d6bd,squares);
 path(-125,97,-91,154,0xd7bf9c,squares);
 path(-124,98,-92,153,0xf3e3c9,squares);
 for(const z of [98,153])box(-108,3.24,z,32,.09,.29,ashlar);
 for(const x of [-124,-92])box(x,3.24,125.5,.28,.09,55,ashlar);
 house(-137,130,16.8,38,3,'civic',2,0xa75538,.237);
 // From the square towards the sea. The turn-of-the-century rear lane
 // remained lined with private gardens and orchards.
 house(-111,70,22.25,43.72,3,'calvo',0,0x8d5645);
 for(let i=0;i<5;i++){
   box(-99.8+i*.39,3.43-i*.07,70,.43,.82-i*.14,12,limestone)
   box(-111,3.43-i*.07,91.86+i*.39,10,.82-i*.14,.43,limestone)
 }
 function terrace(start,end,styles,tones){
   const w=(end-start)/styles.length;
   styles.forEach((style,j)=>house(-111,start+(j+.5)*w,22.25,w-.035,3,style,tones[j],j%2?0x9f543d:0xa6563c));
 }
 terrace(3.27,41.6,Array(5).fill('uriguen'),[4,0,6,0,4]);
 terrace(-51,-3.27,['dome','dome','pediment','mansard'],[4,4,0,6]);
 // Epalza's two wings and recessed chapel, rather than a through street.
 for(const z of [-101.5,-66.04])house(-111,z,22.25,16.9,3,'epalza',0,0x864c36);
 house(-118,-83.77,8.25,18.42,2,'chapel',4,0x545662);
 terrace(-166.54,-116.54,Array(5).fill('urizar'),[6,4,0,4,6]);
 // The three uphill streets and the short passages between blocks.
 // The deepest plots reach v=-42.9. Leave room for the back lane.
 const low=townPoint(-25,-29)
 const quayLane=z=>[-127-(z-167)/45,z]
 road(low,townPoint(115,-29),5.15)
 road(townPoint(-29,-2),townPoint(115,-2),5.15)
 road(quayLane(187),townPoint(115,25),5.15)
 for(const u of [0,67,115])road(townPoint(u,rear),townPoint(u,u===67?25:34),4.7)
 road(townPoint(0,rear),townPoint(115,rear),3.86)
 road(townPoint(115,rear),[-301,178],4.25)
 road(townPoint(115,25),[-307,240],3.8)
 route(4.2,townPoint(115,-2),[-271,232],[-304,231])
 // Stay outside the last row of houses on the descent past Salazar.
 route(6.1,[-121,156],[-143,185],townPoint(0,25))
 route(4.3,townPoint(0,34),[-143,214],[-151,229],[-165,237])
 route(3.9,[-165,237],[-162,254],[-163.5,259],[-170,282])
 // The Caminillo, above the houses on Muelle Viejo.
 const turns=[[-162,254],[-157,269],[-150,241],[-143,262],quayLane(241.5)]
 for(let i=1;i<turns.length;i++)road(turns[i-1],turns[i],3.05,0xe3d2b6)
 // Keep the approach north of the last plot and the barracks.
 road(townPoint(115,rear),[-301,195],4.2)
 // Plazuela and the three approaches on the 1891 plan.
 road([-301,220],[-309,254],7.8)
 road([-309,254],[-310,277],8.1)
 road([-310,277],[-282,327],6.4)
 road([-282,327],[-284,388],6.2)
 road([-306,253],[-385,254],6.1)
 road([-385,254],[-464,240],4.8)
 const top=u=>233+Math.max(0,-u-308)*.95,bottom=u=>277-Math.abs(u+310)*.63
 for(let x=-320;x<=-297;x+=1.25){
   const z0=top(x),z1=bottom(x),u=x+1.25
   const corners=[[x,z0],[x,z1],[u,bottom(u)],[u,top(u)]]
   const cells=patch(corners,squares)
   tile(cells,...corners,0xd3b58e,z0/4,x/4,z1/4,(x+1.25)/4)
 }
 road([-223,62],[-247,65],4.52)
 road([-229,63],[-231,76],2.6)
 road([-294,213],[-301,213],4.6)
 road([-353,246],[-353,254],3)
 route(3.6,[-223,62],[-214,62],[-196,52])
 route(4.18,[-154,100.25],low,[-149,155],townPoint(-29,-2))
 // The harbour chart gives block limits. Individual party walls are inferred.
 // Hold each row's street line while allowing shallow plots and rear courts.
 function plots(v,u,side,widths,levels){
   for(const [j,w] of widths.entries()){
     const depth=7.1+rand()*3.13, setback=.15+rand()*.54
     const [x,z]=townPoint(u+w*.5,v+side*(2.59+setback+depth*.5))
     if(j<2)plot={lane:[-29,-2,25].indexOf(v),number:(u>=70?10:0)+j*2+(side===1?2:1)}
     house(x,z,depth,w-.1,levels[j%levels.length],'old',pick([0,1,3,4,5,6,7]),pick(roofs),angle+side*Math.PI/2)
     plot=null
     u+=w
   }
 }
 // Each lane has its own rhythm. Keep the cut-out beside Torre Salazar.
 for(const [v,side,first,second,levels] of [
   [-29,-1,[6,9.5,6.2,7.3,6,8,6.5,5.5,6],[7.4,5.6,7,7.6,6.4,8],[3,4,3,2,3,3,4]],
   [-29, 1,[8.3,5.8,5.4,9,8.2,6,11,7.1],[6,5,8,5,5,7,6],[2,3,3,4,4,3]],
   [-2,-1,[5,5.3,7.5,5.8,6.1,8.4,5.9,6,5.6,5.4],[9,8.1,6,10,8.7],[4,3,3,3,4,2,3,3]],
   [-2, 1,[7,6.3,8,6.7,7,5.6,6.7,8,5.7],[8,6,8.5,5,6.2,8],[3,3,4,2,3]],
   [25,-1,[9.8,7.4,6,6.8,8,10.5,6.3,6],[6.2,5,9.7,9,5.4,6.4],[3,2,3,4,3,3]],
   [25, 1,[7,6.3,8,6.7],[7.5,8,11.3,6.1,8.4],[3,3,2,4,3,2]]
 ]){
   plots(v,3,side,first,levels)
   plots(v,70,side,second,levels.slice(2).reverse())
 }
 for(const [from,to,n] of [[166,203,5],[210,238,4],[245,273,4],[282,312,4],[320,343,3]]){
   let next=from
   for(let j=0;j<n;j++){
     const width=(to-next)/(n-j)+(j<n-1?(rand()-.5)*2.65:0)
     const depth=11+rand()*3.6
     house(-110.1-depth/2,next+width*.5,depth,width-.12,pick([2,3,3,4]),'old')
     next+=width
   }
 }
 route(5.8,[-121,156],quayLane(167),quayLane(347),[-122,354])
 for(const z of [206,241.5,277,316])road([-104,z],quayLane(z),4.85)
 road(quayLane(277),[-170,282],4.23)
 // Continue around the outside of Santa María's retaining wall. The
 // upper lane branches to the Bilbao road, the lower to Muelle Viejo.
 route(5.3,townPoint(115,34),[-218,282],[-224,301],[-208,323])
 route(4.11,[-208,323],[-190,345],[-168,348],[-158,339],quayLane(316))
 route(4.6,[-208,323],[-248,336],[-282.7,348])
 route(3.25,[-218,282],[-208,273],[-182,260],[-163.5,259])

 // Different parcels behind María Díaz de Haro. Wall runs leave gates at
 // the paths and respect the diagonal road and both transporter anchorages.
 const groves=[],blooms=[]
 function boundary(points,high=1.23,c=0xa99276){
   for(let i=1;i<points.length;i++){
     const [x,z]=points[i-1],[X,Z]=points[i],dx=X-x,dz=Z-z
     const length=Math.hypot(dx,dz),n=Math.ceil(length/2.25),a=Math.atan2(dx,dz)
     for(let j=0;j<n;j++){
       const u=x+dx*(j+.5)/n,v=z+dz*(j+.5)/n,h=ground(u,v)
       boxes.push([u,h+high/2-.19,v,.41,high+.38,length/n+.07,c,a])
       if(high>1.18)boxes.push([u,h+high,v,.53,.13,length/n+.07,0xd0b893,a])
     }
   }
 }
 function track(points,width=1.74){
   for(let i=1;i<points.length;i++)road(points[i-1],points[i],width,0xe3c790)
 }
 function bed(x,z,w,d,soil,plants=false){
   // Short sections step down with the terrace instead of floating above it.
   const n=Math.ceil(w/1.45)
   for(let k=0;k<n;k++){
     const u=x-w*.5+w*(k+.5)/n
     box(u,ground(u,z)+(plants ? .155 : .043),z,w/n+.03,plants ? .39 : .23,d,soil)
   }
 }
 boundary([[-140,-143],[-140,-164],[-199,-169],[-209,-132],[-206,-115],[-140,-115],[-140,-140]])
 track([[-132,-141.5],[-165,-138],[-191,-146],[-203,-143]])
 for(let j=0;j<7;j++){
   const x=-148-j*7.68
   for(let k=0;k<5;k++){
     const z=-159+k*8.5+j*.47
     if(Math.abs(z+141)<4||rand()<.16)continue
     groves.push([x+rand()*1.47,z+rand()*2,1.36+rand()*.87])
   }
 }
 // Epalza footbridge, steps down to a broad walk and curved flower beds.
 boundary([[-140,-87],[-140,-111],[-202,-111],[-216,-101],[-216,-85.6]],1.68)
 boundary([[-216,-82],[-216,-62],[-166,-56],[-140,-57],[-140,-80]],1.68)
 const ez=-83.77
 for(let i=0;i<15;i++){
   const x=-142.22-i*.45,h=8.62-.146*i,floor=ground(x,ez)
   box(x,(h+floor)*.5,ez,.48,Math.max(.18,h-floor),3.39,ashlar)
   for(const s of [-1,1])box(x,h+.36,ez+s*1.66,.46,.84,.19,limestone)
 }
 obstacle(-145.2,ez,7,3.5,9.33)
 track([[-148,ez],[-170,ez]],2.62)
 track([[-193,ez],[-218.5,ez],[-218.5,-115]],2.21)
 const ring=Array.from({length:25},(_,i)=>[-181.5+11.5*Math.cos(i*Math.PI/12),ez+8.6*Math.sin(i*Math.PI/12)])
 track(ring,2.21)
 for(let j=0;j<22;j++){
   const a=j*Math.PI/11
   const x=-181.5+7.81*Math.cos(a),z=ez+5.5*Math.sin(a)
   blooms.push([x,ground(x,z)+.3,z,1.22,pick([0x657340,0x536d3b,0x43552d])])
   for(let k=0;k<4;k++){
     const u=x+rand()-.5,v=z+rand()-.5
     blooms.push([u,ground(u,v)+1.57,v,.28,pick([0xb8332d,0xffcb65,0xca693d])])
   }
 }
 for(const sign of [-1,1]){
   for(let j=0;j<7;j++)groves.push([-151-8.87*j,ez+sign*(17.4+2.9*Math.sin(j*.82)),1.53+rand()*1.18])
   for(let j=0;j<4;j++)groves.push([-151-j*4.6,ez+sign*4.91,1.18])
 }
 // Cultivated strips and smaller rear gardens to either side of the bridge.
 boundary([[-140,-37],[-140,-51],[-196,-53],[-224,-44],[-227,-11],[-141,-10],[-140,-34]],.94)
 track([[-132,-35.5],[-162,-34],[-190,-31],[-222,-36]])
 for(let j=0;j<11;j++){
   const x=-147-j*3.56
   for(let k=0;k<2;k++){
     const z=k?-21:-43,span=k?13:10
     bed(x,z,2.66,span,0x826342)
     for(let r=0;r<span-1;r+=1.68)bed(x,z+(r-span*.5)+1,1.82,1.14,pick([0x56692d,0x969b4d,0x79873d]),true)
   }
 }
 for(let j=0;j<19;j++)groves.push([-199-rand()*21,-42+rand()*26])
 boundary([[-145,13],[-205,13],[-223,19],[-203,43],[-195,46],[-145,16]],1.01)
 for(let j=0;j<13;j++)groves.push([-196-rand()*15,19+rand()*12,1.27+rand()])
 boundary([[-140,66],[-140,25],[-191,56],[-221,93],[-184,98],[-140,92],[-140,70]],1.42)
 track([[-132,68],[-167,72],[-186,82],[-210,86]])
 track([[-157,39],[-156,58],[-167,72],[-165,94]])
 for(let i=0;i<25;i++){
   const x=-145-rand()*62,z=34+rand()*56
   if(z<31+(-145-x)*.79||Math.abs(z-70)<3)continue
   groves.push([x,z])
 }
 for(const [x,z] of [[-442,60],[-456,98],[-403,15],[-336,35],[-227,130],[-342,99],[-258,160],[-327,194],[-255,309],[-272,357],[-224,362],[-187,392],[-307,389]]){
   house(x,z,9+rand()*5,10+rand()*8,pick([1,2,2,3]),'rural',pick([0,4,7,5]),pick(roofs),rand()*.92-.36);
   // Move roadside trees around the corner of the farmhouse.
   groves.push(nearTramRoad(x+11,z-8,6)?[x,z-14]:[x+11,z-8],
     nearTramRoad(x-10,z+7,6)?[x,z+14]:[x-10,z+7])
 }
 // The smaller frontages on both sides of the Ojillo.
 for(const [x,z,w,d,f] of [[-325,239,13,15,3],[-338,239,13,14,2],[-348,267,11,14,2],[-359,267,10.6,14,2],[-371,267,12.5,14,3],[-385,267,14.4,14,2]]){
   house(x,z,d,w-.28,f,'old',pick([1,3,4,6]),pick(roofs),z>254?Math.PI/2:-Math.PI/2)
 }
 for(const z of [101,110,119,128,137,146,152])groves.push([-121,z],[-94,z]);
 for(const [x,z,size] of [[-186,89,10],[-189,64,6],[-149,51,5],[-211,-79,8],[-201,-68,8],[-153,-101,5],[-236,46,9],[-253,115,12],[-224,139,13],[-233,-120,14],[-250,-38,15],[-271,-77,7]]){
   for(let j=0;j<size;j++){
     const u=x+(rand()-.5)*15,v=z+(rand()-.5)*10
     groves.push([u,v,1.44+rand()*1.99])
   }
 }
 const leaves=blooms,trunks=[],twigs=[];
 for(let [x,z,radius] of groves){
   const y=ground(x,z),s=radius??(1.7+rand()*1.42);
   trunks.push([x,y+s,z,.34,s*2,.34,0x594433,x+z]);
   for(let k=0;k<3;k++){
     leaves.push([x+(k-1)*s*.53,y+s*(k===1?2.42:2.04+.12*Math.sin(z+k)),z+rand()*1.5-.75,s*(.49+rand()*.28),pick([0x72823a,0x566f3b,0x677f39,0x899646,0x8e9a4f])]);
   }
   for(const side of [-1,1]){
     const a=x+z+side;
     twigs.push([x+.32*s*Math.sin(a),y+s*(2.16+.27*Math.cos(a)),z+side*.59*s,s*.49,side===1?0x6b863e:0x577041]);
   }
 }
 // The promenade is kept open in front of the bridge and the central square.
 const castings=[],bell=[],walkers=[];
 function streetLevel(x,z){return ground(x,z)+lift(x,z)}
 function cylinder(x,y,z,w,h,c){castings.push([x,y,z,w,h,w,c])}
 function person(x,z,route){
   const s=.89+rand()*.17
   const coat=pick([0x544944,0x24282d,0x3d4946,0x544f43,0xf3ddba,0x754938])
   const dress=rand()>.51,skin=pick([0xdd9563,0xbc7855,0xe6ac79])
   const frock=dress&&pick([0x864335,0x364d50,0x5b6855,0x40414c,0xe1ae76,0x46697b])
   const blouse=dress&&rand()<.58
   const hat=dress?pick([wood,0xffdfac,0xd8a169]):pick([0x2a2521,0xe0c48c,metal])
   const parasol=dress&&rand()<.24&&pick([0xf2d7b3,0xa95143,0x6d6457])
   walkers.push({...outfit(walkers.length),x,z,route,s,coat,dress,skin,frock,blouse,hat,parasol})
 }
 function stroll(p,time,parts){
   const {x,route,s}=p,phase=x*2+p.z
   const {distance,turn,pace}=shuttle(time+route.offset,route.length,route.speed,1.8,.55)
   const z=p.z+distance
   const step=distance*5.48/s+phase
   const swing=.33*Math.sin(step)*pace
   const bounce=.036*pace*Math.cos(step)**2
   const gull=scene.userData.landed
   const glance=gull&&Math.hypot(gull.x-x,gull.z-z)<3.5?
     Math.max(-1,Math.min(1,Math.atan2(gull.x-x,gull.z-z)-turn)):.35*Math.sin(time*1.32+phase)
   parts.place(x,streetLevel(x,z),z,turn,0,s)
   const lift=.116*pace*Math.cos(step)*Math.cos(turn)
   walker(parts,p,bounce,swing,lift,glance,.09*Math.sin(time*2+phase))
 }
 for(let z of [175,196,218,232,253,267,289,306,329,340]){
   const x=-104.62,y=streetLevel(x,z),s=1.78+rand()*.54;
   box(x,y+.1,z,2,.22,2,ashlar);
   box(x,y+.295,z,2.12,.18,2.12,limestone);
   box(x,y+.38,z,1.8,.09,1.8,wood);
   trunks.push([x,y+2.2,z,.32,4.32,.32,0x594433,z]);
   for(let j=-1;j<=1;j++)leaves.push([x+(rand()-.5)*1.5,y+(j?3.82:4.98),z+j*1.02,s*(.83+rand()*.22),pick([0x57763b,0x89993f,0x6f8d42,0x5f7834])]);
 }
 for(let j=-9;j<7;j++){
   const x=-82.23,z=14+j*22.93,y=3.07;
   cylinder(x,y+.51,z,.32,1.07,metal);
   cylinder(x,y+2.51,z,.133,3.21,metal);
   for(let h of [1.09,3.58,3.88])cylinder(x,y+h,z,.23,.12,metal);
   cylinder(x,y+4.06,z,.44,.136,metal);
   cylinder(x,y+4.46,z,.45,.69,0xffe4a9);
   bell.push([x,y+4.96,z,.83,.4,.83,metal]);
   cylinder(x,y+5.19,z,.11,.25,metal);
 }
 // Keep companions together and give each group a clear stretch between
 // the bridge, pilot station and station forecourt.
 for(let i=0;i<28;i++){
   const z=i<10?-176+i*16.5:i<18?14+(i-10)*17:164+(i-18)*18
   const offset=rand()*28
   // Maintain the seeded stream used by the trees after this loop.
   const lane=-186+offset/28*526>158?0:rand()*1.2+rand()*.4
   const route={offset,length:13,speed:.86+rand()*.32}
   const x=i>=18?-106.8:i%2?-84.1-lane:-88.3-lane
   person(x,z,route)
   if(rand()<.54)person(x-1.36,z+.25,route)
 }
 for(let i=0;i<14;i++){
   const z=i%2?100:136
   person(-105+Math.floor(i/2)*1.39,z,{offset:rand()*21,length:12,speed:.72+rand()*.38})
 }
 movingParts(scene,'Portugalete • paseo',(time,parts)=>{
   for(const walker of walkers)stroll(walker,time,parts)
   // The terrier follows its owner, including the turn at each end.
   const {x,z,route}=walkers[0]
   const {distance,turn,pace}=shuttle(time+route.offset,route.length,route.speed,1.8,.55)
   const X=x+1.1,Z=z+distance-.77*Math.cos(turn)
   parts.place(X,streetLevel(X,Z),Z,turn)
   const {b}=parts
   b(0,.31,0,.24,.23,.53,0xd3a364)
   b(0,.48,.24,.24,.23,.25,0xbb7e4b)
   b(0,.45,.382,.152,.093,.091,0x352723)
   b(0,.47,-.29,.045,.3,.052,0xbd8248,0,.48*Math.sin(time*10),-.46)
   for(const s of [-1,1]){
     b(.12*s,.467,.221,.059,.19,.118,0x54362e)
     for(const k of [-1,1])b(s*.082,.136,.179*k,.067,.273,.079,0x9b5f3a,0,0,s*k*.52*pace*Math.sin(distance*11))
   }
 })
 // Each town uses the same atlas and joinery but can be culled separately.
 shopfronts(scene,fronts.slice())
 fronts.length=0
 const temp=new THREE.Object3D()
 const boxGeometry=new THREE.BoxGeometry()
 function finishHouses(name){
   for(const b of [faces,roof,masonry,ornament])emit(b,name)
   instances(boxGeometry,boxes,false,name)
   boxes.length=0
 }
 finishHouses('Portugalete • casas')
 const oldSeed=seed
 seed=1901
 santurceStreets({route,path,patch,tile,squares,quay,track,boundary,
   house(x,z,d,w,floors,style,tone,color,rotation,front){
     plot=front
     house(x,z,d,w,floors,style,tone,color,rotation)
     plot=null
   }
 })
 seed=oldSeed
 shopfronts(scene,fronts,'Santurce')
 finishHouses('Santurce • casas')
 pave()
 emit(paving,'Town paving')
 heritage(scene,ground,obstacle);
 terminus(scene,obstacle,chimneys);
 function emit(b,name){
   if(!b.p.length)return
   const geo=new THREE.BufferGeometry();
   for(let [key,array,size] of [['position',b.p,3],['color',b.c,3],['uv',b.uv,2]])geo.setAttribute(key,new THREE.Float32BufferAttribute(array,size));
   geo.computeVertexNormals();
   const material=b===faces?new THREE.MeshPhongMaterial({
      map:b.map,vertexColors:true,envMap:env,specularMap:specular,
      specular:0x8b9698,shininess:48,reflectivity:.26,combine:THREE.MixOperation
   }):new THREE.MeshLambertMaterial({map:b.map,vertexColors:true,side:b===ornament?THREE.DoubleSide:THREE.FrontSide});
   const mesh=new THREE.Mesh(geo,material);mesh.name=name;mesh.castShadow=b.shadow;mesh.receiveShadow=true;scene.add(mesh)
   b.p.length=b.c.length=b.uv.length=0
 }
 function instances(geo,list,tree,name=''){
   const m=new THREE.InstancedMesh(geo,new THREE.MeshLambertMaterial({vertexColors:!!geo.attributes.color}),list.length);
   list.forEach(([x,y,z,w,h,d,c,r=0],i)=>{
     temp.position.set(x,y,z);temp.rotation.y=r;
     if(tree){
       temp.scale.set(w*(.86+rand()*.32),w*(.97+rand()*.49),w);temp.rotation.y=rand()*5;
     }else temp.scale.set(w,h,d);
     temp.updateMatrix();m.setMatrixAt(i,temp.matrix);
     m.setColorAt(i,color.set(tree?h:c));
   });
   m.userData.cullSmallParts=geo===boxGeometry
   m.name=name;m.castShadow=m.receiveShadow=true;scene.add(m)
   if(tree)leafClusters(scene,m)
 }

 instances(trunk(),trunks,false);
 instances(canopy(1,1),leaves.concat(twigs),true);
 instances(new THREE.CylinderGeometry(.5,.5,1,6),castings,false);
 instances(new THREE.ConeGeometry(.5,1,8),bell,false)
 return chimneys
}
