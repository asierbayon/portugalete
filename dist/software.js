import {tide,wash,light as daylight} from './weather.js'
import * as THREE from './three.js';

// Canvas fallback for clients without WebGL. Bake the shared Three.js scene
// into spatially clustered triangles and sample the original texture atlases.
export function software(canvas,scene,camera,gull,skyPhoto){
 const ctx=canvas.getContext('2d',{alpha:false});
 const {min,max,floor,ceil,sqrt,abs}=Math;
 const clamp=x=>x>255?255:x<0?0:x|0;
 const pack=(r,g,b)=>0xff000000|clamp(r)|(clamp(g)<<8)|(clamp(b)<<16);
 const maps=new Map();
 function mipmap(t){
   const img=t?.image;
   if(!img?.getContext)return null;
   if(maps.has(t))return maps.get(t);
   let w=img.width,h=img.height;
   const chain=[];
   let p=new Uint32Array(img.getContext('2d').getImageData(0,0,w,h).data.buffer);
   while(w>=4 && h>=4){
     chain.push({w,h,p});
     const q=new Uint32Array(w*h/4);
     for(let j=0;j<h;j+=2)for(let i=0;i<w;i+=2){
        const k=j*w+i, a=p[k],b=p[k+1],c=p[k+w],d=p[k+w+1],m=0xff00ff;
        const rb=(((a&m)+(b&m)+(c&m)+(d&m))>>2)&m;
        const green=(((a&65280)+(b&65280)+(c&65280)+(d&65280))>>2)&65280;
        q[(j*w>>2)+(i>>1)]=rb|green;
     }
     p=q;w>>=1;h>>=1;
   }
   maps.set(t,chain);return chain;
 }
 const sunX=0.62/.29,sunZ=1/.29,invSun=1/Math.hypot(sunX,1,sunZ);
 const shadeW=2048, shadeH=2560, spm=2.5, offsetX=1090,offsetZ=1160;
 const shadow=new Float32Array(shadeW*shadeH);
 // Include the projection of the summit onto the tidal datum. Keep
 // 2 m cells at 1/64 m height precision outside the detailed quay atlas.
 const outerW=2112,outerH=3072,outerX=1772,outerZ=2460,outerScale=.5;
 const outerShadow=new Uint16Array(outerW*outerH);
 function cast(x,y,z,X,Y,Z,u,v,w,outer=false){
   // Project onto the tidal datum parallel to the sunlight; store highest caster.
   const width=outer?outerW:shadeW,height=outer?outerH:shadeH;
   const scale=outer?outerScale:spm,ox=outer?outerX:offsetX,oz=outer?outerZ:offsetZ;
   const a=(x-sunX*y)*scale+ox,b=(z-sunZ*y)*scale+oz;
   const c=(X-sunX*Y)*scale+ox,d=(Z-sunZ*Y)*scale+oz;
   const e=(u-sunX*v)*scale+ox,f=(w-sunZ*v)*scale+oz;
   if(!outer&&(min(a,c,e)<6||min(b,d,f)<6||max(a,c,e)>=width-6||max(b,d,f)>=height-6)){
     cast(x,y,z,X,Y,Z,u,v,w,true);
   }
   const det=(c-a)*(f-b)-(e-a)*(d-b);
   if(abs(det)<(outer?.008:.07))return;
   const y0=max(0,ceil(min(b,d,f))), y1=min(height-1,floor(max(b,d,f)));
   const x0=max(0,ceil(min(a,c,e))), x1=min(width-1,floor(max(a,c,e)));
   if(x0>x1||y0>y1)return;
   const A=(f-b)/det,B=(a-e)/det,C=(b-d)/det,D=(c-a)/det;
   for(let j=y0;j<=y1;j++){
     let s=A*(x0-a)+B*(j-b),t=C*(x0-a)+D*(j-b);
     for(let i=x0,k=j*width+x0;i<=x1;i++,k++,s+=A,t+=C){
       if(s<0||t<0||s+t>1)continue;
       const h=y+s*(Y-y)+t*(v-y);
       if(outer){
         if(h*64>outerShadow[k])outerShadow[k]=min(65535,h*64);
       }else if(h>shadow[k])shadow[k]=h;
     }
   }
 }
 // Filter the coarse edge so a distant wall never blinks by a whole cell.
 function outerShade(x,z,height){
   const u=x*outerScale+outerX,v=z*outerScale+outerZ;
   if(u<0||u>=outerW-1||v<0||v>=outerH-1)return 0;
   const k=floor(v)*outerW+floor(u),a=u-floor(u),b=v-floor(v),h=height*64;
   return (1-b)*((1-a)*(outerShadow[k]>h)+a*(outerShadow[k+1]>h))
         +b*((1-a)*(outerShadow[k+outerW]>h)+a*(outerShadow[k+outerW+1]>h));
 }
 const wires=[],fixed=[],moving=[],matrix=new THREE.Matrix4(), tint=new THREE.Color();
 const stride=20, reusable=new WeakMap();
 function bake(o,dynamic=false){
   const geo=o.geometry, pos=geo.attributes.position, uv=geo.attributes.uv, col=geo.attributes.color;
   if(!pos)return;
   const idx=geo.index?.array, end=idx?idx.length:pos.count;
   const count=o.isInstancedMesh?o.count:1;
   const groups=Array.isArray(o.material)?geo.groups:[{start:0,count:end,materialIndex:0}];
   const reuse=dynamic&&reusable.get(o);
   const xyz=reuse?reuse.xyz:new Float32Array(pos.count*3);
   const data=dynamic?(reuse?reuse.data:new Float32Array(stride*end*count/3)):null;
   if(dynamic&&!reuse)reusable.set(o,{data,xyz});
   const ferry=o.name.includes('barquilla');
   const isBridge=o.isInstancedMesh&&/pylons|suspension|barquilla/.test(o.name);
   const chunks=[];
   for(const group of groups){
     const m=Array.isArray(o.material)?o.material[group.materialIndex]:o.material;
     if(!m||m.visible===false)continue;
     const tex=mipmap(m.map), mat=m.color||new THREE.Color(1,1,1);
     const bins=new Map();
     function bucket(key){
       let b=bins.get(key);
       if(!b||b.n>=b.a.length){
         b={a:data||new Float32Array(stride*256),n:0,
           lo:1e10,bottom:1e10,near:1e10,hi:-1e10,top:-1e10,far:-1e10,
           peak:0,tex,side:m.side,ferry:ferry?o:null,ox:o.position.x,hero:dynamic};
         bins.set(key,b);chunks.push(b);
       }
       return b;
     }
     const one=dynamic?bucket(0):null;
     for(let inst=0;inst<count;inst++){
       if(o.isInstancedMesh){o.getMatrixAt(inst,matrix);matrix.premultiply(o.matrixWorld)}
       else matrix.copy(o.matrixWorld);
       const e=matrix.elements, p=pos.array;
       if(o.instanceColor)o.getColorAt(inst,tint);else tint.setRGB(1,1,1);
       const red=mat.r*tint.r,green=mat.g*tint.g,blue=mat.b*tint.b;
       // Bridge beams narrower than a pixel need analytic coverage.
       if(isBridge){
         const a=Math.hypot(e[0],e[1],e[2]),b=Math.hypot(e[4],e[5],e[6]),c=Math.hypot(e[8],e[9],e[10]);
         const len=max(a,b,c),axis=len===a?0:len===b?4:8;
         const width=sqrt((a*b*c)/len);
         if(len>width*4 && width<.5){
           wires.push({ferry:ferry?o:null,ox:o.position.x,
             x:e[12],y:e[13],z:e[14],dx:e[axis]*.5,dy:e[axis+1]*.5,dz:e[axis+2]*.5,
             width,r:245*sqrt(red),g:234*sqrt(green),b:242*sqrt(blue)});
         }
       }
       for(let k=0;k<p.length;k+=3){
         const x=p[k],y=p[k+1],z=p[k+2];
         xyz[k]=x*e[0]+y*e[4]+z*e[8]+e[12];
         xyz[k+1]=x*e[1]+y*e[5]+z*e[9]+e[13];
         xyz[k+2]=x*e[2]+y*e[6]+z*e[10]+e[14];
       }
       const stop=min(group.start+group.count,end);
       for(let i=group.start;i<stop;i+=3){
         const I=idx?idx[i]:i,J=idx?idx[i+1]:i+1,K=idx?idx[i+2]:i+2;
         const a=3*I,b=3*J,c=3*K;
         const x=xyz[a],y=xyz[a+1],z=xyz[a+2],X=xyz[b],Y=xyz[b+1],Z=xyz[b+2],u=xyz[c],v=xyz[c+1],w=xyz[c+2];
         if(!dynamic&&y<0&&Y<0&&v<0) continue;
         const nx=(Y-y)*(w-z)-(v-y)*(Z-z),ny=(Z-z)*(u-x)-(w-z)*(X-x),nz=(X-x)*(v-y)-(u-x)*(Y-y);
         const area=sqrt(nx*nx+ny*ny+nz*nz);if(!dynamic&&area<1e-8)continue;
         const dot=(nx*sunX+ny+nz*sunZ)*invSun/max(1e-8,area);
         const scale=x<0&&z< -920&&area<25?160:abs(x)>2800||abs(z)>2800?4250:abs(x)>810||abs(z)>880?1272:abs(x)>460||abs(z)>535?433:111;
         const cell=one||bucket(((floor((x+X+u)/scale)*65536+floor((z+Z+w)/scale))*3+(area<.08?0:area<1?1:2))*1500+scale);
         const r=cell.a, k=cell.n;cell.n+=stride;
         r[k]=x;r[k+1]=y;r[k+2]=z;r[k+3]=X;r[k+4]=Y;r[k+5]=Z;r[k+6]=u;r[k+7]=v;r[k+8]=w;
         if(!reuse&&tex&&uv){
           r[k+9]=uv.getX(I);r[k+10]=1-uv.getY(I);
           r[k+11]=uv.getX(J);r[k+12]=1-uv.getY(J);
           r[k+13]=uv.getX(K);r[k+14]=1-uv.getY(K);
         }
         if(!reuse){
         const color=col&&m.vertexColors;
         r[k+15]=255*sqrt(red*(color?(col.getX(I)+col.getX(J)+col.getX(K))/3:1));
         r[k+16]=255*sqrt(green*(color?(col.getY(I)+col.getY(J)+col.getY(K))/3:1));
         r[k+17]=255*sqrt(blue*(color?(col.getZ(I)+col.getZ(J)+col.getZ(K))/3:1));
         }
         r[k+18]=m.isMeshBasicMaterial?.65:dot;
         r[k+19]=area;
         cell.peak=max(cell.peak,area);cell.lo=min(cell.lo,x,X,u);cell.hi=max(cell.hi,x,X,u);
         cell.bottom=min(cell.bottom,y,Y,v);cell.top=max(cell.top,y,Y,v);
         cell.near=min(cell.near,z,Z,w);cell.far=max(cell.far,z,Z,w);
         if(!dynamic&&!ferry&&o.castShadow&&area>.025)cast(x,y,z,X,Y,Z,u,v,w);
       }
     }
   }
   for(let b of chunks){
     if(!b.n)continue;
     b.x=(b.lo+b.hi)/2;b.y=(b.bottom+b.top)/2;b.z=(b.near+b.far)/2;
     b.r=Math.hypot(b.hi-b.x,b.top-b.y,b.far-b.z);
     if(!dynamic){
        if(b.n<b.a.length*.6)b.a=b.a.slice(0,b.n);
        fixed.push(b);
     }
   }
   return chunks;
 }
 scene.updateMatrixWorld(true);
 function collect(o,hero=false){
   if(!o.visible||o.userData.gpu||o===gull)return;
   hero=hero||o.userData.moving;
   if(o.isMesh){if(hero)moving.push(o);else bake(o)}
   for(const child of o.children)collect(child,hero);
 }
 collect(scene);
 let level,coastScale,W,H,image,depth,pixels,fx,fy,cx,cy,V,M,sx,sy,sz,thin;
 const near=.28;
 function raster(b,r,k,x,y,q,X,Y,Q,h,j,t,u,v,U,B,l,p){
   const iz=1/q,iZ=1/Q,it=1/t;
   x=cx+x*fx*iz;X=cx+X*fx*iZ;h=cx+h*fx*it;
   y=cy-y*fy*iz;Y=cy-Y*fy*iZ;j=cy-j*fy*it;
   const det=(X-x)*(j-y)-(h-x)*(Y-y);
   if(abs(det)<(b.hero?.01:thin)||b.side===0&&det>0||b.side===1&&det<0)return;
   const start=max(0,ceil(min(y,Y,j))),stop=min(H-1,floor(max(y,Y,j)));
   if(stop<start||max(x,X,h)<0||min(x,X,h)>=W)return;
   const light=max(0,r[k+18]*(det<0?1:-1));
   const f=(q+Q+t)/3;
   const range=min(f,850)+505*Math.log1p(max(0,f-850)/960);
   const fog=1-1/(1+range*(.00079+.00000036*range));
   const R=r[k+15]*(.524+.819*light)*(1-fog),G=r[k+16]*(.544+.652*light)*(1-fog),L=r[k+17]*(.594+.388*light)*(1-fog);
   const haze=min(1,f/4500),hr=(172+5*haze)*fog,hg=(184+11*haze)*fog,hb=(197+13*haze)*fog;
   let texture=null,tw=0,th=0;
   if(b.tex){
     const chain=b.tex,area=abs(((U-u)*(p-v)-(l-u)*(B-v))/det)*chain[0].w*chain[0].h;
     const level=area>3?min(chain.length-1,floor(.5*Math.log2(area))):0;
     texture=chain[level].p;tw=chain[level].w;th=chain[level].h;
   }
   const ds=(j-y)/det,dt=(y-Y)/det,es=(x-h)/det,et=(X-x)/det;
   const di=ds*(iZ-iz)+dt*(it-iz);
   u*=iz;v*=iz;U=U*iZ-u;B=B*iZ-v;l=l*it-u;p=p*it-v;
   const du=ds*U+dt*l,dv=ds*B+dt*p;
   const c=pack(R+hr,G+hg,L+hb);
   const d1=(X-x)/(Y-y),d2=(h-x)/(j-y),d3=(h-X)/(j-Y);
   for(let yy=start;yy<=stop;yy++){
     let xa=1e10,xb=-1e10;
     if(yy>=min(y,Y)&&yy<=max(y,Y)&&y!==Y)xa=xb=x+(yy-y)*d1;
     if(yy>=min(y,j)&&yy<=max(y,j)&&y!==j){const a=x+(yy-y)*d2;xa=min(xa,a);xb=max(xb,a)}
     if(yy>=min(Y,j)&&yy<=max(Y,j)&&Y!==j){const a=X+(yy-Y)*d3;xa=min(xa,a);xb=max(xb,a)}
     const i0=max(0,ceil(xa)),i1=min(W-1,floor(xb));
     if(i0>i1)continue;
     const s=(i0-x)*ds+(yy-y)*es,a=(i0-x)*dt+(yy-y)*et;
     let inv=iz+s*(iZ-iz)+a*(it-iz), index=yy*W+i0, end=yy*W+i1;
     if(texture){
       let uu=u+s*U+a*l,vv=v+s*B+a*p;
       for(;index<=end;index++,inv+=di,uu+=du,vv+=dv){
         if(depth[index]>=inv)continue;
         const z=1/inv,tx=uu*z,ty=vv*z;
         const sample=texture[((tx-floor(tx))*tw|0)+((ty-floor(ty))*th|0)*tw];
         depth[index]=inv;
         pixels[index]=pack((sample&255)*R/255+hr,(sample>>8&255)*G/255+hg,(sample>>16&255)*L/255+hb);
       }
     }else for(;index<=end;index++,inv+=di)if(inv>depth[index]){depth[index]=inv;pixels[index]=c}
   }
 }
 // Only geometry crossing the near plane needs new vertices.
 function clipped(b,r,k,x,y,z,X,Y,Z,h,j,t){
   const points=[[x,y,z,r[k+9],r[k+10]],[X,Y,Z,r[k+11],r[k+12]],[h,j,t,r[k+13],r[k+14]]],out=[];
   for(let i=0;i<3;i++){
      const a=points[i],d=points[(i+1)%3];
      if(a[2]>=near)out.push(a);
      if((a[2]>=near)!==(d[2]>=near)){
        const f=(near-a[2])/(d[2]-a[2]);out.push(a.map((x,k)=>x+(d[k]-x)*f));
      }
   }
   for(let i=2;i<out.length;i++){
     const [a,d,e]=[out[0],out[i-1],out[i]];
     raster(b,r,k,a[0],a[1],a[2],d[0],d[1],d[2],e[0],e[1],e[2],a[3],a[4],d[3],d[4],e[3],e[4]);
   }
 }
 function draw(b){
   const dx=b.ferry?b.ferry.position.x-b.ox:0;
   const a=V[0],d=V[4],g=V[8],o=V[12]+dx*a;
   const B=V[1],e=V[5],h=V[9],p=V[13]+dx*B;
   const c=-V[2],f=-V[6],i=-V[10],q=-V[14]+dx*c;
   const tx=cx/fx,ty=cy/fy;
   const z=b.x*c+b.y*f+b.z*i+q;
   if(z+b.r<near||abs(b.x*a+b.y*d+b.z*g+o)>z*tx+b.r*sqrt(1+tx*tx)||
      abs(b.x*B+b.y*e+b.z*h+p)>z*ty+b.r*sqrt(1+ty*ty))return;
   const r=b.a,cutoff=(max(z-b.r,0)/fx)**2*(b.hero?.01:thin);
   if(b.peak<cutoff)return;
   for(let k=0;k<b.n;k+=stride){
     if(r[k+19]<cutoff)continue;
     const x=r[k],y=r[k+1],w=r[k+2],X=r[k+3],Y=r[k+4],Z=r[k+5],u=r[k+6],v=r[k+7],l=r[k+8];
     const D=x*c+y*f+w*i+q,E=X*c+Y*f+Z*i+q,F=u*c+v*f+l*i+q;
     if(D<near&&E<near&&F<near)continue;
     const A=x*a+y*d+w*g+o,C=X*a+Y*d+Z*g+o,G=u*a+v*d+l*g+o;
     if(A>D*tx&&C>E*tx&&G>F*tx||A<-D*tx&&C<-E*tx&&G<-F*tx)continue;
     const J=x*B+y*e+w*h+p,K=X*B+Y*e+Z*h+p,N=u*B+v*e+l*h+p;
     if(J>D*ty&&K>E*ty&&N>F*ty||J<-D*ty&&K<-E*ty&&N<-F*ty)continue;
     if(D<near||E<near||F<near)clipped(b,r,k,A,J,D,C,K,E,G,N,F);
     else raster(b,r,k,A,J,D,C,K,E,G,N,F,r[k+9],r[k+10],r[k+11],r[k+12],r[k+13],r[k+14]);
   }
 }
 // Subpixel ironwork is integrated along the beam centerline against the depth buffer.
 function wiresAA(){
   for(let cable of wires){
     const dx=cable.ferry?cable.ferry.position.x-cable.ox:0;
     const x=cable.x+dx,y=cable.y,z=cable.z,a=cable.dx,b=cable.dy,c=cable.dz;
     const d=-V[2]*x-V[6]*y-V[10]*z-V[14],D=-V[2]*a-V[6]*b-V[10]*c;
     if(d-abs(D)<near||cable.width*fx>1.8*(d+abs(D)))continue;
     const h=V[0]*x+V[4]*y+V[8]*z+V[12],u=V[0]*a+V[4]*b+V[8]*c;
     const l=V[1]*x+V[5]*y+V[9]*z+V[13],v=V[1]*a+V[5]*b+V[9]*c;
     const iz=1/(d-D),iZ=1/(d+D);
     const x0=cx+fx*(h-u)*iz,x1=cx+fx*(h+u)*iZ,y0=cy-fy*(l-v)*iz,y1=cy-fy*(l+v)*iZ;
     if(max(x0,x1)<0||min(x0,x1)>W||max(y0,y1)<0||min(y0,y1)>H)continue;
     const vertical=abs(y0-y1)>abs(x0-x1);
     const q0=vertical?y0:x0,q1=vertical?y1:x1,p0=vertical?x0:y0,p1=vertical?x1:y1;
     const ds=1/(q1-q0), start=max(0,ceil(min(q0,q1))), stop=min((vertical?H:W)-1,floor(max(q0,q1)));
     const fog=1-1/(1+d*(.0003+.000000415*d));
     const R=cable.r*(1-fog)+fog*95,G=cable.g*(1-fog)+fog*154,B=cable.b*(1-fog)+fog*188;
     for(let i=start;i<=stop;i++){
       const f=(i-q0)*ds, inv=iz+(iZ-iz)*f, screen=cable.width*fx*inv;
       if(screen>=1.8)continue;
       const j=p0+(p1-p0)*f,k=floor(j);
       if(k<0||k+1>=(vertical?W:H))continue;
       const strength=min(.92,.19+screen*.98,(1.8-screen)*1.25);
       for(let h=0;h<2;h++){
         const idx=vertical?i*W+k+h:(k+h)*W+i;
         if(depth[idx]>(1.009*inv))continue;
         const col=pixels[idx],w=strength*(h?j-k:1-j+k);
         pixels[idx]=pack((col&255)*(1-w)+R*w,(col>>8&255)*(1-w)+G*w,(col>>16&255)*(1-w)+B*w);
       }
     }
   }
 }
 // Reflect visible scene points into a small planar image. Looking up this
 // buffer through moving wave normals preserves the silhouette of each quay.
 let ref,refZ,rw,rh;
 function reflect(){
    const w=W>>1,h=H>>1;
    if(rw!==w||rh!==h){
      rw=w;rh=h;ref=new Uint32Array(w*h);refZ=new Float32Array(w*h);
    }
    refZ.fill(0);
    const step=2,M1=M[1]/fx,M2=M[5]/fy;
    for(let j=0;j<H;j+=step){
      const k=(cy-j)*M2-M[9]-cx*M1;
      let height=k;
      for(let i=0,index=j*W;i<W;i+=step,index+=step,height+=step*M1){
        const iz=depth[index];
        if(iz<.0011||iz>.21)continue;
        const pointY=2*(height+(sy-level)*iz);
        if(pointY<=0)continue;
        const inv=1/(1+pointY*V[6]);
        const v=(cy+(j-cy+pointY*V[5]*fy)*inv)*.5|0;
        if(v<0||v>=h)continue;
        const u=(cx+(i-cx-pointY*V[4]*fx)*inv)*.5|0;
        if(u<0||u>=w)continue;
        const p=v*w+u, dinv=iz*inv;
        if(refZ[p]<dinv){refZ[p]=dinv;ref[p]=pixels[index]}
      }
    }
 }
 // Extract tidal contours from the mesh without drawing the GPU-only foam.
 const shore=new Float32Array(1856);
 const surf=scene.getObjectByName('Low tide')?.geometry?.attributes.position;
 if(surf)for(let i=0;i<surf.count;i+=5){
    const x=surf.getX(i),z=surf.getZ(i);
    shore[(x<0?0:928)-Math.round(z)]=x;
 }
 const noise=new Float32Array(65536);
 let seed=67252;
 for(let i=0;i<65536;i++)noise[i]=(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
 function n(x,z){
    const i=floor(x),k=floor(z),a=i&255,b=(i+1)&255,c=(k&255)<<8,d=((k+1)&255)<<8;
    const u=x-i,v=z-k;
    return (noise[c+a]*(1-u)+noise[c+b]*u)*(1-v)+(noise[d+a]*(1-u)+noise[d+b]*u)*v;
 }
 const skyCanvas=document.createElement('canvas')
 skyCanvas.width=4096;skyCanvas.height=1024
 const sc=skyCanvas.getContext('2d')
 sc.drawImage(skyPhoto,0,0)
 const panorama=new Uint32Array(sc.getImageData(0,0,4096,1024).data.buffer)
 function env(x,y,z){
   const a=2802-651.8986*Math.atan2(x,z)
   const b=max(0,min(1022,1023-651.8986*Math.atan2(y,sqrt(x*x+z*z))))
   return panorama[(a&4095)+((b|0)<<12)]
 }
 function sky(x,y,z,t){
   const inv=1/sqrt(x*x+y*y+z*z)
   const rgb=env(x,y,z),r=rgb&255,g=rgb>>8&255,b=rgb>>16&255
   const sun=max(0,(x*sunX+y+z*sunZ)*invSun*inv),s2=sun*sun,s4=s2*s2,s16=s4*s4*s4*s4;
   const glow=s16*47+(sun>.983?130*(sun-.983)*58:0);
   const haze=max(0,1-y*inv*5.2)**2
   return pack((r*.81+27)*(1-haze)+225*haze+glow,(g*.81+32)*(1-haze)+220*haze+glow*.93,(b*.823+38)*(1-haze)+215*haze+glow*.79)
 }
 function sea(x,y,z,t,d,px,py){
   const X=sx+x*d,Z=sz+z*d;
   // Estimate the two-pixel water sample's world footprint. The grazing
   // component grows quadratically with depth. Skip unresolved octaves.
   const span=d/fy*max(1,d/(sy-level))
   const a=span<1?.5+(n(X*.61+t*.28,Z*1.31+t*.57)-.5)*min(1,(1-span)*1.36):.5
   const b=span<.48?.5+(n(X*1.66-t*.41,Z*3.36-t*.67)-.5)*min(1,(.48-span)*2.81):.5
   const c=span<.21?.5+(n(X*3.27+t*.45,Z*7.21-t*.52)-.5)*min(1,(.21-span)*6.5):.5
   const long=span>.17&&span<3?(n(X*.25+t*.19,Z*.46+t*.19)-.5)*min(1,(span-.17)*1.4,(3-span)*.5):0
   const wave=a*.51+b*.32+c*.17+long*.46;
   let swell=n(X*.026,Z*.029+t*.034);
   const ripple=(wave-.5)*min(1,286/d);
   const mist=d*d/(d*d+435000);
   const inv=1/sqrt(x*x+y*y+z*z),fres=max(0,1+y*inv);
   const sun=max(0,(x*sunX-y+z*sunZ)*invSun*inv),s2=sun*sun,s4=s2*s2,s8=s4*s4,s16=s8*s8;
   const solar=s16*s16;
   const r1=(wave-.5)*.365+(c-.5)*.065,r2=(b-.5)*.135+.035*(a-.5)
   const gold=max(0,((x+r2)*sunX-y+r1+(z-r2)*sunZ)*invSun/sqrt((x+r2)**2+(-y+r1)**2+(z-r2)**2))
   const gloss=gold**180*1.35;

   let glint=(max(0,wave-.826+.06*solar)*min(1,250/d)*610+solar*22+gloss*239);
   if(Z>-195&&Z<500)glint+=max(0,1-abs(abs(X)-80))*wave*133;
   if(Z<-195&&Z>-788){
     const q=(X<0?0:928)-Z,i=floor(q),dist=abs(X/coastScale-shore[i]-(shore[i+1]-shore[i])*(q-i));
     if(shore[i]&&shore[i+1]&&dist<13){
       const shallow=1-dist/13,foam=max(0,1.6-abs(dist-.1-1.36*wave));
       swell+=shallow*.91;
       glint+=foam*(32+108*wave);
     }
   }
   const rgb=env(x+r2,-y+r1,z-r2)
   let cr=rgb&255,cg=rgb>>8&255,cb=rgb>>16&255,mirror=.10+.66*fres*fres;

   const ix=(px+W*(.024*ripple+.004*r2))*.5|0,iy=(py+H*(.052*ripple+.015*r2)*(min(1,75/d)))*.5|0;
   if(ix>=0&&ix<rw&&iy>=0&&iy<rh){
     let k=iy*rw+ix;
     // Avoid wrapping a hole on the right edge into the next scanline.
     if(!refZ[k]){
       if(ix+1<rw&&refZ[k+1])k++
       else if(iy+1<rh&&refZ[k+rw])k+=rw
       else if(iy>0)k-=rw
     }
     if(refZ[k]>0&&refZ[k]*d<1.046){
       const rgb=ref[k]; cr=rgb&255;cg=rgb>>8&255;cb=rgb>>16&255;
       mirror=min(.88,mirror+.19);
     }
   }
   const U=offsetX+X*spm+(b-.5)*.83,V=offsetZ+Z*spm+(a-.5)*1.3;
   let shade=1;
   if(U>0&&U<shadeW-1&&V>0&&V<shadeH-1){
     const k=(V|0)*shadeW+(U|0),u=U%1,v=V%1
     shade-=.28*((1-v)*((1-u)*(shadow[k]>.18)+u*(shadow[k+1]>.18))+v*((1-u)*(shadow[k+shadeW]>.18)+u*(shadow[k+shadeW+1]>.18)))
   }else shade-=.28*outerShade(X,Z,.3);
   const tint=shade*(1-mirror), shine=glint*shade;
   return pack(((7+25*swell+21*ripple)*tint+mirror*cr+shine)*(1-mist)+mist*225,
     ((34+24*swell+28*ripple)*tint+mirror*cg+shine*.91)*(1-mist)+mist*220,
     ((47+29*swell+32*ripple)*tint+mirror*cb+shine*.75)*(1-mist)+mist*215);
 }
 function finish(t,flying){
   const dx=M[0]/fx,dy=M[1]/fx,dz=M[2]/fx;
   for(let j=0,index=0;j<H;j++){
     const a=(cy-j)/fy;
     let x=-dx*cx+a*M[4]-M[8],y=-dy*cx+a*M[5]-M[9],z=-dz*cx+a*M[6]-M[10];
     for(let i=0;i<W;i++,index++,x+=dx,y+=dy,z+=dz){
       const inv=depth[index];
       if(!inv||y+(sy-level)*inv<0){
         if(flying&&(j&1)&&depth[index-W]===0){
           pixels[index]=pixels[index-W];continue;
         }
         const value=y<-.0001?sea(x,y,z,t,(level-sy)/y,i,j):sky(x,y,z,t);
         pixels[index]=value;
         if(i+1<W&&!depth[index+1]){
           i++;index++;x+=dx;y+=dy;z+=dz;pixels[index]=value;
         }
         continue;
       }
       if(inv<.001||inv>.25)continue;
       const d=1/inv,Y=sy+d*y;
       const wx=sx+x*d-Y*sunX,wz=sz+z*d-Y*sunZ;
       const U=offsetX+wx*spm+.5|0,V=offsetZ+wz*spm+.5|0;
       let shade;
       if(U<0||U>=shadeW-1||V<0||V>=shadeH-1){
         shade=.33*outerShade(wx,wz,Y+.96);
         if(!shade)continue;
       }else{
         const k=V*shadeW+U;
         if(shadow[k]<=Y+.52)continue;
         const ch=(shadow[k+1]>Y+.52?1:0)+(shadow[k+shadeW]>Y+.52?1:0);
         shade=.215+ch*.076;
       }
       const p=pixels[index];
       pixels[index]=pack((p&255)*(1-shade),(p>>8&255)*(1-shade*.752),(p>>16&255)*(1-shade*.388));
     }
   }
 }
 // Integrate scattered sunlight through a downsampled, depth-occluded view.
 function scatter(t){
   const {mist:morning,dusk}=daylight(t)
   const z=-(V[2]*sunX+V[6]+V[10]*sunZ)*invSun;
   const sunlit=z>=.32
   const X=cx+fx*(V[0]*sunX+V[4]+V[8]*sunZ)*invSun/z
   const Y=cy-fy*(V[1]*sunX+V[5]+V[9]*sunZ)*invSun/z
   const m=5,w=ceil(W/m),h=ceil(H/m),light=new Float32Array(w*h)
   if(sunlit)for(let j=0;j<h;j++)for(let i=0;i<w;i++){
     const x=i*m,y=j*m,rx=(X-x)/24,ry=(Y-y)/24
     let amp=0
     for(let l=1;l<=24;l++){
       const a=x+rx*l,b=y+ry*l
       if(a<0||a>=W||b<0||b>=H)continue
       const k=floor(b)*W+floor(a)
       if(depth[k]<.001&&b<cy+M[9]*fy/M[5])amp+=1
     }
     const r=((x-X)**2+(y-Y)**2)/(fy*fy)
     light[j*w+i]=(.05+.95*amp/24)*(.53/(1+8*r)+.49/(1+125*r))*min(1,(z-.32)*2)
   }
   for(let j=0,k=0;j<H;j++){
     const v=j/m,b=floor(v),dv=v-b,row=b*w,row2=min(h-1,b+1)*w
     for(let i=0;i<W;i++,k++){
       const u=i/m,a=floor(u),du=u-a,c=min(w-1,a+1)
       const scatter=(light[row+a]*(1-du)+light[row+c]*du)*(1-dv)+(light[row2+a]*(1-du)+light[row2+c]*du)*dv
       const d=depth[k],q=d>0?min(1,.0052/d):0
       const height=(cy-j)/fy*M[5]-M[9]+(i-cx)/fx*M[1]
       // One midpoint sample of the river layer. Depth is reciprocal and
       // the water has no depth entry, so clip descending rays at sea level.
       const span=1/max(1/540,d,-height/sy)
       let mist=0
       if(span>6&&min(sy,sy+height*span)<30){
         const mid=span*.5,level=sy+height*mid
         const x=sx+mid*((i-cx)/fx*M[0]+(cy-j)/fy*M[4]-M[8])-1.6*t
         const z=sz+mid*((i-cx)/fx*M[2]+(cy-j)/fy*M[6]-M[10])-.48*t
         const bank=n(x/72,z/72)
         const amount=max(0,1-level/(12+19*bank))*span*(.0006+.0016*bank)
         mist=amount*(1+morning)/(1+amount*(1+morning))
       }
       const air=sunlit?min(.84,scatter*(d>.14?.09:d>.002?.8:.83)+q*.23*z):0
       if(!air&&!mist&&!dusk)continue
       const col=pixels[k]
       let edge=0
       if(sunlit&&d>.15&&j>1&&depth[k-W]<.135)edge=85*z
       const keep=(1-air)*(1-mist),fog=mist*(1-air)
       pixels[k]=pack(((col&255)*keep+202*fog+292*air+edge)*(1-.46*dusk),((col>>8&255)*keep+214*fog+246*air+edge*.72)*(1-.44*dusk),((col>>16&255)*keep+218*fog+208*air+edge*.36)*(1-.29*dusk))
     }
   }
 }
 const smoke=scene.getObjectByName('Chimney smoke')?.geometry.attributes;
 const point=new THREE.Vector3();
 function steam(){
   if(!smoke)return
   const {parcel,look}=smoke
   for(let l=0;l<parcel.count;l++){
     point.fromBufferAttribute(parcel,l).applyMatrix4(camera.matrixWorldInverse);
     if(point.z>=-.5)continue;
     const inv=-1/point.z,x=cx+point.x*fx*inv,y=cy-point.y*fy*inv,r=parcel.getW(l)*.5*fx*inv;
     const opacity=look.getZ(l)*min(1,-point.z/parcel.getW(l))*max(0,min(1,(680+point.z)/490))
     const tone=68+114*look.getY(l)
     if(!opacity)continue
     if(x+r<0||x-r>W||y+r<0||y-r>H)continue;
     for(let j=max(0,floor(y-r));j<min(H,y+r);j++)for(let i=max(0,floor(x-r));i<min(W,x+r);i++){
       const k=j*W+i;if(depth[k]>=inv)continue;
       const d=1-((x-i)**2+(j-y)**2)/(r*r);
       if(d<=0)continue;
       const a=d*d*opacity,p=pixels[k];
       pixels[k]=pack((p&255)*(1-a)+a*tone,(p>>8&255)*(1-a)+a*(tone-6),(p>>16&255)*(1-a)+a*(tone-11));
     }
   }
 }
 // Adjust only after a sustained slowdown, so crossing a dense street or a
 // first-frame shader warmup cannot repeatedly resize the presentation buffer.
 let cost=0, samples=0, quality=0;
 const budgets=[476000,407000,327000];
 const frustum=new THREE.Frustum(),projection=new THREE.Matrix4();
 return function render(time,flying=false){
   const started=performance.now();
   const width=canvas.clientWidth||innerWidth,height=canvas.clientHeight||innerHeight;
   const scale=min(flying?1.28:2,sqrt((flying?budgets[quality]:1830000)/(width*height)));
   const w=max(1,Math.round(width*scale)),h=max(1,Math.round(height*scale));
   if(W!==w||H!==h){
     canvas.width=W=w;canvas.height=H=h;
     image=ctx.createImageData(W,H);pixels=new Uint32Array(image.data.buffer);depth=new Float32Array(W*H);
   }
   thin=flying?.67+quality*.27:.1;
   cx=W*.5;cy=H*.5;
   scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
   V=camera.matrixWorldInverse.elements;M=camera.matrixWorld.elements;
   sx=M[12];sy=M[13];sz=M[14];
   fx=cx*camera.projectionMatrix.elements[0];fy=cy*camera.projectionMatrix.elements[5];
   depth.fill(0);
   for(let i=fixed.length-1;i>=0;i--)draw(fixed[i]);
   frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
   for(const o of moving){
     if(!o.visible||!frustum.intersectsObject(o))continue;
     if(o.userData.bathers&&Math.hypot(sx+110,sz+296)>=245)continue;
     for(const b of bake(o,true))draw(b);
   }
   gull.traverseVisible(o=>{if(o.isMesh&&!o.userData.gpu)for(let b of bake(o,true))draw(b)});
   level=tide(time);coastScale=1+wash(time)/6.5;
   reflect();
   finish(time,flying);
   wiresAA();
   steam();scatter(time);
   ctx.putImageData(image,0,0);
   const {dusk}=daylight(time)
   if(dusk>.01)for(const lamp of scene.userData.lamps??[]){
     point.copy(lamp).applyMatrix4(camera.matrixWorldInverse)
     if(point.z>-.4)continue
     const r=-2*fx/point.z,u=Math.round(cx-point.x*fx/point.z),v=Math.round(cy+point.y*fy/point.z)
     if(u<0||u>=W||v<0||v>=H||depth[u+v*W]>1/(-point.z-.35))continue
     const glow=ctx.createRadialGradient(u,v,0,u,v,r)
     glow.addColorStop(0,'rgba(255,218,127,'+dusk+')')
     glow.addColorStop(.32,'rgba(255,168,64,'+.25*dusk+')')
     glow.addColorStop(1,'transparent')
     ctx.fillStyle=glow;ctx.fillRect(u-r,v-r,r*2,r*2)
   }
   if(flying){
     cost+=min(165,performance.now()-started);
     if(++samples===18){
       if(cost>18*76&&quality<2)quality++;
       else if(cost<18*39&&quality>0)quality--;
       samples=cost=0;
     }
   }
 };
}
