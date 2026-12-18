import * as THREE from './three.js';

// Built as five elongated waterfront blocks after the 1878 survey and
// Muelle Nuevo elevations collected by Gorka Pérez de la Peña. Volumes,
// subdivisions and masonry colours are interpretive, not surveyed parcels.
export function town(scene,ground,obstacle){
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
 function glass(g,x,y,w,h){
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
 // A single atlas of ground floor, sash, shutter, arcade, and mirador bays.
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
       if(j===1){
         arch(9,6,110,122,trim); arch(16,13,96,115,'#634834'); arch(21,17,86,111,'#312e29');
         r(2,56,16,5,trim);r(110,56,16,5,trim);r(59,4,10,15,trim);
       }else if(j===0){
         arch(26,10,76,118,trim);arch(31,15,66,113,dark);r(34,44,60,84,sash);
         for(let x of [37,66])for(let y of [48,88]){r(x,y,25,36,dark);r(x+2,y+2,21,32,sash)}
         r(58,70,4,5,'#d7b36d');r(67,70,4,5,'#d7b36d');
       }else{
         r(8,17,112,111,sash);r(14,45,100,80,dark);
         for(let x=19;x<110;x+=32){glass(g,x,49,26,55);r(x,49,26,6,'#182b2d');r(x,108,26,13,sash)}
         g.font='bold 12px Georgia';g.fillStyle=trim;g.textAlign='center';g.fillText(['CAFÉ','VINOS','FONDA','SASTRE','TELAS','PAN','TABERNA','FARMACIA'][i],64,35);
       }
       shade(0,trim,5);
     }else if(j===7){
       // Enclosed timber gallery
       r(0,0,128,128,'#f9e8c9');
       for(let x=4;x<120;x+=30){
         r(x,8,27,85,'#393630');glass(g,x+2,11,23,78);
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
         const x=a+5+k*(w/2-3);glass(g,x,b+6,w/2-7,h-13);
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
 // The shaded cool panes receive the specular reflection. Plaster, stone and
 // wood stay matte. The six faces represent the two banks, hills and sky.
 const specular=texture(1024,1024,g=>{
   const pix=façades.image.getContext('2d').getImageData(0,0,1024,1024);
   const p=pix.data;
   for(let k=0;k<p.length;k+=4){
     const glass=p[k+2]>=p[k]+4&&p[k+1]>=p[k]+6&&p[k+2]<196;
     p[k]=p[k+1]=p[k+2]=glass?245:0;
   }
   g.putImageData(pix,0,0)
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
 const faces=batch(façades), roof=batch(tiles), paving=batch(setts,false), ornament=batch(null);
 const color=new THREE.Color();
 function quad(b,a,d,e,f,col=0xffffff,u=0,v=0,U=1,V=1,shadow=1){
   color.set(col);
   const {r,g,b:blue}=color;
   b.p.push(...a,...d,...e,...a,...e,...f);
   b.uv.push(u,v,U,v,U,V,u,v,U,V,u,V);
   for(let i of [shadow,shadow,1,shadow,1,1])b.c.push(r*i,g*i,blue*i)
 }
 const boxes=[];
 function box(x,y,z,w,h,d,c){boxes.push([x,y,z,w,h,d,c])}
 function path(x1,z1,x2,z2,dy=.11,c=0xf3e5cd){
   // Segmented thresholds follow the rise of the hillside.
   const nx=Math.ceil((x2-x1)/5),nz=Math.ceil((z2-z1)/8);
   const p=(x,z)=>[x,ground(x,z)+dy,z];
   for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
     let x=x1+i*(x2-x1)/nx,z=z1+j*(z2-z1)/nz,X=x1+(i+1)*(x2-x1)/nx,Z=z1+(j+1)*(z2-z1)/nz;
     quad(paving,p(x,Z),p(X,Z),p(X,z),p(x,z),c,x/4,-Z/4,X/4,-z/4);
   }
 }
 function house(x,z,d,w,floors,style='urban',tone=Math.floor(rand()*8),roofColor=pick(roofs)){
   let front=x+d/2,back=x-d/2,left=z-w/2,right=z+w/2;
   let grand=style==='villa'||style==='civic'||style==='calvo',civic=style==='civic',calvo=style==='calvo';
   const floorH=grand?3.98:3.1+rand()*.34;
   const base=ground(front,z),h=base+floors*floorH,peak=grand?3.4:Math.min(w,d)*(.19+rand()*.12);
   const shade=0.8+rand()*.2;
   const cols=(W)=>Math.max(2,Math.round(W/(grand?3.7:3.2)));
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
     else quad(ornament,a,b,c,c,plaster[tone],0,0,1,1,.78)
   }
   box(x,h-.12,z,d+t*2,.24,w+2*t,grand?limestone:wood);
   if(ridge>0.2)box(x,h+peak,z,.21,.17,ridge*2+.07,roofColor);
   if(grand)box(x,h-.5,z,d+.21,.4,w+.21,ashlar);
   const chim=grand?4:rand()<.35?2:1;
   for(let k=0;k<chim;k++){
     const cx=x+(k%2?-.17:.17)*d,cz=z+(k<2?.25:-.25)*w, top=h+peak+rand()*1.2;
     box(cx,(h+top)/2,cz,.78,top-h,1,grand?ashlar:pick([0xae6240,0xe2c39e,0xcf9b78]));
     box(cx,top,cz,.96,.24,1.2,wood);
     if(grand||k===0){
       box(cx,top+.17,cz,.63,.13,.8,0x473530);
       box(cx,top+.4,cz,.47,.44,.58,0x87513e);
       box(cx,top+.64,cz,.54,.07,.69,0x4c3630)
     }
   }
   const bayStyle=pick([2,3,4,4]),gallery=style!=='rural'&&!civic&&!calvo&&rand()<.34,shops=style==='old'||style==='urban'&&rand()<.28;
   function elevation(side,length){
     const n=civic&&side===0?9:cols(length),bay=length/n;
     function at(q,y,extra=0){
       if(side===0)return [front+extra,y,right-q];
       if(side===1)return [back-extra,y,left+q];
       if(side===2)return [front-q,y,left-extra];
       return [back+q,y,right+extra];
     }
     function trim(q,y,extra,l,ht,dep,col){
       const p=at(q,y,extra);
       box(...p,side<2?dep:l,ht,side<2?l:dep,col);
     }
     const primary=side===0||calvo&&side===3;
     if(primary||grand){
       trim(length/2,h-.27,.1,length+.35,.18,.34,grand?0xd7c1a1:0x66422c);
       trim(length/2,h-.13,t-.04,length+.48,.16,.18,0x5c5046);
       if(!civic)trim(.19,(h+base)/2,.13,.104,h-base,.12,0x5f544c)
     }
     const corners=grand&&primary;
     // Casa Consistorial has eight ground arches but nine upper bays.
     // The arcade is recessed, with a continuous balcony and nine small ones.
     if(civic&&primary){
       const span=length/8;
       for(let i=0;i<8;i++){
         const q=i*span,top=base+floorH;
         const u=tone/8+.001;
         quad(faces,at(q,base,-1.4),at(q+span,base,-1.4),at(q+span,top,-1.4),at(q,top,-1.4),0x988a76,u,.751,u+.123,.874,.7);
         trim(q+span/2,top-.05,-.65,span,.16,1.6,ashlar);
         for(let k=0;k<14;k++){
           const a=k*Math.PI/14,b=a+Math.PI/14;
           function ring(theta,r){return at(q+span*.5+Math.cos(theta)*r,base+1.84+Math.sin(theta)*r,.17)}
           const rad=span*.43;
           const X=ring(a,rad),Y=ring(b,rad),A=ring(a,rad+.27),B=ring(b,rad+.27);
           quad(ornament,X,Y,B,A,k%2?limestone:0xe6c7a3);
           quad(ornament,A,B,[B[0],top,B[2]],[A[0],top,A[2]],ashlar);
           quad(ornament,X,Y,[Y[0]-.7,Y[1],Y[2]],[X[0]-.7,X[1],X[2]],ashlar)
         }
       }
       for(let i=0;i<=8;i++){
         trim(i*span,base+.95,-.14,.62,1.9,.74,ashlar);
         trim(i*span,base+.28,-.14,.79,.56,.9,metal);
         trim(i*span,base+1.85,-.14,.83,.22,.91,limestone)
       }
       for(let i=0;i<9;i++){
         const q=(i+.5)*bay, y=base+floorH*2;
         trim(q,y,.31,2.5,.2,.75,limestone);
         trim(q,y+.96,.67,2.45,.1,.12,metal);
         for(let j=-4;j<=4;j++)trim(q+j*.3,y+.5,.67,.079,.92,.09,metal)
       }
     }
     for(let i=0;i<n;i++){
       const q=i*bay;
       for(let j=0;j<floors;j++){
         if(civic&&primary&&j===0)continue;
         const y=base+j*floorH;
         const styleId=j===0?(civic||calvo?1:shops&&primary?6:i===Math.floor(n/2)?0:2)
            :grand?(calvo&&j===floors-1?5:3):bayStyle;
         const u=tone/8+.001,v=(7-styleId)/8+.001;
    
         // Match the texture across extra vertices just below the cornice
         // and along the plinth. Shared baked lighting for GPU and Canvas.
         const light=.91+.09*wet(),tint=new THREE.Color().setRGB(light,light,light);
         function panel(a,b,lo,hi){
           const k=faces.c.length;
           quad(faces,at(q,y+a*floorH),at(q+bay,y+a*floorH),at(q+bay,y+b*floorH),at(q,y+b*floorH),tint,u,v+a*.123,u+.123,v+b*.123,lo);
           for(const n of [6,12,15])for(let l=0;l<3;l++)faces.c[k+n+l]*=hi;
         }
         if(j===floors-1){panel(0,.77,shade,1);panel(.77,1,1,.28)}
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
         trim(q+bay/2,h,.46,bay+.05,.2,1.02,wood)
       }
     }
     if(corners){
       for(const q of [.26,length-.26,length*.33,length*.67]){
         trim(q,(base+h)/2,.14,.4,h-base,.3,limestone);
         trim(q,h-.65,.2,.71,.32,.46,limestone);
       }
       trim(length/2,base+floorH,.19,length+.2,.21,.43,limestone);
     }
     if(primary&&(grand||!gallery&&rand()<.45)&&floors>1){
       const l=grand?length*(civic?.955:.42):length*.83;
       for(let j=1;j<(calvo||civic?2:floors);j++){
         const y=base+j*floorH;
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
   for(let s=0;s<4;s++)elevation(s,s<2?w:d);
   box(x,base-1.18,z,d-.03,2.4,w-.03,ashlar);
   obstacle(x,z,d+1.1,w+.8,h+peak+.3)
 }

 // The quay and the public square, with the stepped terraces of the old town.
 path(-127,-52,-80.25,457,.07,0xe3d4c5);
 path(-96,-52,-88,457,.11,0xcdbda8);
 path(-129,250,-87,305,.16,0xffefd1);
 path(-122,255,-94,300,.2,0xdbc8ad);
 path(-121,256,-95,299,.23,0xffefdb);
 for(let z of [253,302])box(-108,3.24,z,37,.09,.26,ashlar);
 for(let x of [-125,-91])box(x,3.24,277.5,.28,.09,49,ashlar);
 path(-148,-14,-127,250,.12,0xdbccb6);
 path(-204,250,-129,305,.14,0xcbb69d);
 path(-298,305,-127,454,.15,0xe8d6bf);
 for(let z of [51,104,153,204,249])path(-236,z-2,-127,z+3,.18,0xd5c1a8);
 for(let z of [351,380,406,434])path(-324,z-2,-128,z+2,.26,0xc4ae96);
 path(-178,12,-170,300,.21,0xc6b69e);
 path(-223,38,-216,305,.22,0xd4c1ad);
 // Detached palaces and terraced houses along the first extension.
 house(-115,31,21,29,3,'villa',4,0x81564b);
 house(-118,65,21,18,3,'villa',6);
 house(-118,91,22,17,3,'villa',0);
 house(-114,116,19,17,4,'villa',4);
 house(-114,138,19,22,4,'villa',7);
 for(let i=0;i<3;i++)house(-115,163+i*15,21,14.91,4,'villa',[0,3,0][i],0xaa5030);
 house(-115,230,23,36,3,'calvo',0,0x8d5645);
 for(let i=0;i<5;i++){
   box(-103.5+i*.39,3.43-i*.07,230,.43,.82-i*.14,12,limestone)
   box(-115,3.43-i*.07,248+i*.39,10,.82-i*.14,.43,limestone)
 }
 house(-134.5,278,17,35,3,'civic',2,0xa75538);
 // Historic compact rows. Plot widths vary within each block.
 function row(x1,x2,start,end,count,style='urban',levels=[3,4]){
   const slices=Array.from({length:count},()=>.76+.46*rand());
   const sum=slices.reduce((a,b)=>a+b,0);
   let last=start;
   for(let p of slices){
     const width=(end-start)*p/sum;
     const d=x2-x1-rand()*2;
     const x=x2-d/2-rand()*.6;
     house(x,last+width/2,d,width-.13,pick(levels),style);
     last+=width;
   }
 }
 for(let [a,b] of [[19,48],[56,100],[109,149],[158,201],[209,246]]){
   row(-151,-136,a,b,Math.round((b-a)/11));
 }
 row(-170,-156,56,100,4);row(-170,-156,112,148,3);
 row(-170,-156,159,200,4);row(-170,-156,209,248,4);
 row(-170,-153,257,298,4);
 row(-198,-183,111,149,3);row(-197,-184,160,200,3);
 row(-200,-182,208,245,3);row(-200,-183,255,302,5);
 row(-218,-205,160,200,3);row(-218,-205,211,243,3);
 // Muelle Viejo and three main streets climbing the slope.
 row(-117,-104,308,348,5,'old');
 row(-117,-104,354,378,3,'old',[2,3]);
 row(-117,-104,383,403,3,'old',[2,3]);
 row(-117,-104,410,431,3,'old',[2,3]);
 row(-117,-104,438,453,2,'old',[2,3]);
 for(const x of [-137,-159,-181,-203,-225,-247,-269,-291]){
   row(x,x+14,308,347,5,'old',[3,3,4,5]);
   if(x>-225)continue;
   for(const [a,b] of [[355,377],[384,402],[410,430],[438,452]]){
     if(x===-291&&a>400)continue;
     row(x,x+14,a,b,Math.round((b-a)/7.5),'old',[2,3,3,4]);
   }
 }
 // Scattered villas and farmsteads in fields behind the waterfront.
 let groves=[];
 for(let x=-194;x>-350;x-=34){
   for(let z=41;z<250;z+=34){
     if((x>-221&&z>90)||rand()<.29)continue;
     const cx=x+rand()*7-3,cz=z+rand()*7-3;
     house(cx,cz,11+rand()*5,12+rand()*5,pick([2,2,3]),x>-235?'villa':'rural',pick([0,4,7]),pick(roofs));
     // Garden walls climb in short runs of stone retaining work.
     for(const dz of [-12,12]){
       for(let dx=-10;dx<=10;dx+=4){
         const gx=cx+dx,gz=cz+dz;
         box(gx,ground(gx,gz)+.32,gz,4,1.44,.42,0xa99a80);
         box(gx,ground(gx,gz)+1.05,gz,4,.14,.53,0xc7b293);
       }
     }
     for(let dz of [-7,7])box(cx+12,ground(cx+12,cz+dz)+.53,cz+dz,.42,1.23,10,0x9e9077);
     groves.push([cx+10,cz-9],[cx+11,cz-3],[cx-9,cz+9]);
     path(cx+8,cz-12,cx+12,cz+12,.14,0xd3b996)
   }
 }
 for(let z of [16,50,77,102,153,205,251,305,350,382,409,435])groves.push([-121,z],[-127,z]);
 for(let z of [258,267,276,285,294])groves.push([-118,z],[-97,z]);
 for(let z=23;z<245;z+=13)groves.push([-132,z],[-173,z]);
 const leaves=[];
 for(let [x,z] of groves){
   const y=ground(x,z),s=1.7+rand()*1.42;
   box(x,y+s,z,.34,s*2,.33,wood);
   for(let k=0;k<3;k++){
     leaves.push([x+(k-1)*s*.45,y+s*(k===1?2.34:1.89),z+rand()*1.5-.75,s*(.64+rand()*.28),pick([0x72823a,0x566f3b,0x677f39,0x899646,0x8e9a4f])]);
   }
 }
 // The promenade is kept open in front of the bridge and the central square.
 const castings=[],skirts=[],bell=[];
 function streetLevel(x,z){
   return z>256&&z<299&&x<-95?3.23:z>250&&z<305&&x<-87?3.16:x>-96&&x<-88?3.11:3.07;
 }
 function cylinder(x,y,z,w,h,c){castings.push([x,y,z,w,h,w,c])}
 function person(x,z,dir=1){
   const base=streetLevel(x,z),s=.89+rand()*.17;
   const coat=pick([0x544944,0x24282d,0x3d4946,0x544f43,0xf3ddba,0x754938]),linen=0xfff2d7;
   const dress=rand()>.51;
   const skin=pick([0xdd9563,0xbc7855,0xe6ac79]);
   const part=(dy,w,h,d,c,dx=0,dz=0)=>box(x+dx*s,base+s*dy,z+dz*s*dir,w*s,h*s,d*s,c);
   if(dress){
     const frock=pick([0x864335,0x364d50,0x5b6855,0x40414c,0xe1ae76,0x46697b]);
     skirts.push([x,base+.535*s,z,.73*s,.91*s,.71*s,frock]);
     part(1.17,.36,.53,.29,rand()<.58?linen:frock);
     part(.97,.38,.11,.32,wood);
     for(const j of [-1,1])part(1.22,.15,.34,.25,linen,.203*j);
   }else{
     for(const j of [-1,1]){
       part(.45,.163,.83,.2,metal,j*.107,j*.11);
       part(.085,.168,.13,.33,wood,j*.107,j*.11+.045);
       part(1.14,.13,.57,.22,coat,j*.25,-.08*j);
     }
     part(1.1,.41,.74,.31,coat);
     part(1.36,.13,.23,.03,linen,0,.16);
     part(1.37,.05,.17,.03,wood,0,.18);
   }
   part(1.58,.235,.28,.245,skin);
   const hat=dress?pick([wood,0xffdfac,0xd8a169]):pick([0x2a2521,0xe0c48c,metal]);
   cylinder(x,base+1.717*s,z,(dress?.65:.44)*s,.052*s,hat);
   cylinder(x,base+1.805*s,z,.295*s,.157*s,hat);
   if(dress&&rand()<.24){
     cylinder(x+.4,base+1.7*s,z,.032,1.32*s,wood);
     bell.push([x+.4,base+2.26*s,z,1.26,.34,1.26,pick([0xf2d7b3,0xa95143,0x6d6457])]);
   }
 }
 for(let z of [18,35,73,90,125,142,168,185,215,245,311,328,364,396,413,439]){
   const x=-98.8,y=streetLevel(x,z),s=1.78+rand()*.54;
   box(x,y+.1,z,2,.22,2,ashlar);
   box(x,y+.295,z,2.12,.18,2.12,limestone);
   box(x,y+.38,z,1.8,.09,1.8,wood);
   cylinder(x,y+2.2,z,.32,4.32,wood);
   for(let j=-1;j<=1;j++)leaves.push([x+(rand()-.5)*1.5,y+(j?3.82:4.98),z+j*1.02,s*(.83+rand()*.22),pick([0x57763b,0x89993f,0x6f8d42,0x5f7834])]);
   const bx=-86.5;
   box(bx,y+.5,z,.61,.13,2.28,wood);
   box(bx-.31,y+.91,z,.078,.28,2.28,wood);
   for(let j of [-1,1]){
      box(bx,y+.25,z+.9*j,.42,.51,.09,metal);
      box(bx-.29,y+.73,z+.9*j,.08,.65,.08,metal);
   }
 }
 for(let j=0;j<20;j++){
   const x=-82.23,z=14+j*22.93,y=3.07;
   cylinder(x,y+.51,z,.32,1.07,metal);
   cylinder(x,y+2.51,z,.133,3.21,metal);
   for(let h of [1.09,3.58,3.88])cylinder(x,y+h,z,.23,.12,metal);
   cylinder(x,y+4.06,z,.44,.136,metal);
   cylinder(x,y+4.46,z,.45,.69,0xffe4a9);
   bell.push([x,y+4.96,z,.83,.4,.83,metal]);
   cylinder(x,y+5.19,z,.11,.25,metal);
 }
 for(let i=0;i<28;i++){
   const x=pick([-84,-89,-95])+rand()*1.1,z=18+rand()*418,dir=rand()>.5?1:-1;
   person(x,z,dir);
   if(rand()<.54)person(x-1.02,z+.25,dir)
 }
 for(let i=0;i<14;i++)person(-114+rand()*13,254+rand()*46);
 for(const b of [faces,roof,paving,ornament]){
   if(!b.p.length)continue;
   const geo=new THREE.BufferGeometry();
   for(let [key,array,size] of [['position',b.p,3],['color',b.c,3],['uv',b.uv,2]])geo.setAttribute(key,new THREE.Float32BufferAttribute(array,size));
   geo.computeVertexNormals();
   const material=b===faces?new THREE.MeshPhongMaterial({
      map:b.map,vertexColors:true,envMap:env,specularMap:specular,
      specular:0x8b9698,shininess:48,reflectivity:.26,combine:THREE.MixOperation
   }):new THREE.MeshLambertMaterial({map:b.map,vertexColors:true,side:b===ornament?THREE.DoubleSide:THREE.FrontSide});
   const mesh=new THREE.Mesh(geo,material);mesh.castShadow=b.shadow;mesh.receiveShadow=true;scene.add(mesh)
 }
 const temp=new THREE.Object3D();
 function instances(geo,list,tree){
   const m=new THREE.InstancedMesh(geo,new THREE.MeshLambertMaterial(),list.length);
   list.forEach(([x,y,z,w,h,d,c],i)=>{
     temp.position.set(x,y,z);
     if(tree){
       temp.scale.set(w,w*1.2,w);temp.rotation.y=rand()*5;
     }else temp.scale.set(w,h,d);
     temp.updateMatrix();m.setMatrixAt(i,temp.matrix);
     m.setColorAt(i,color.set(tree?h:c));
   });
   m.castShadow=m.receiveShadow=true;scene.add(m)
 }
 instances(new THREE.BoxGeometry(),boxes,false);
 instances(new THREE.IcosahedronGeometry(1,0),leaves,true);
 instances(new THREE.CylinderGeometry(.5,.5,1,6),castings,false);
 instances(new THREE.CylinderGeometry(.21,.5,1,7),skirts,false);
 instances(new THREE.ConeGeometry(.5,1,8),bell,false)
}
