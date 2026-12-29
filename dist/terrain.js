import {estuaryDistricts} from './estuary.js'
import {muskizDistricts,arenaSand} from './muskiz-plan.js'
import {zierbenaDistricts} from './zierbena-plan.js'
import {sestaoDistricts} from './sestao-plan.js'
import {coast,shoreline,shoreHeight} from './santurce-plan.js'
import {nearTramRoad} from './santurce-streets.js'
import {serantesHeight,paradeGround} from './serantes-plan.js'
import {threshold} from './threshold.js'
import {trackX,grade} from './railway.js'
import {leafClusters} from './foliage.js'
// Local waterfront reconstruction. Coordinates in metres, scene +z points up river.
// The local quay and beach blend into modern relief sampled in the same axes.
import {axis as coord, heights} from './relief.js'
import * as THREE from './three.js'
const {min,max,abs,sin,cos,floor,hypot} = Math
const mix=(a,b,t)=>a+(b-a)*t
const clamp=t=>min(1,max(0,t))
function s(a,b,t){ t=clamp((t-a)/(b-a)); return t*t*(3-2*t) }
function rng(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296}
const random=rng(53071), grain=Array.from({length:65536},()=>random()*2-1)
function noise(x,z){
  const a=floor(x),b=floor(z)
  const u=s(0,1,x-a),v=s(0,1,z-b)
  const p=(a,b)=>grain[(a&255)+((b&255)<<8)]
  return mix(mix(p(a,b),p(a+1,b),u),mix(p(a,b+1),p(a+1,b+1),u),v)
}
const bend=z=>z<550?0:(z-550)*.102+100*(1-cos((z-550)*.004))+680*s(940,2700,z)
// First unchanged row of the Peñota grid. Only the west bank extends
// past the original 1152 m transition into the 64 m elevation data.
const seam=-714.7058823529412
const extent=(x,z)=>max(abs(x),x<0&&z<0?-z-896:abs(z))
export function bank(z,side){
  if(side<0&&z<seam)return shoreline(z)
  if(z>500)return bend(z)+side*(80+9*s(530,960,z)*sin(.011*z))
  if(side<0) {
    const a=max(0,-195-z),b=max(0,a-300)
    // Sand curves inland, then pinches out against the rock spur below Saltillo.
    const cove=34*s(0,103,a)-7*s(100,142,a)+51*s(141,202,a)+13*s(200,306,a)
    return -80-cove-b*(.25+.09*sin(b*.003))-
      s(260,610,a)*(55*noise(z/390,1.4)+22*noise(z/119,2.1))
  }
  const a=max(0,-300-z)
  return 80+a*(.41+.095*sin(a*.003))+s(260,700,a)*(90*noise(z/510,4.4)+39*noise(z/155,7.2))
}
export const beachStart=z=>bank(z,-1)
export function beachEnd(z){
  const a=-z
  const ledge=149+5*s(256,317,a)-7*s(332,372,a)+42*s(371,434,a)
  return -mix(127,ledge,s(195,254,a))
}
function height(x,z,side,d){
  if(d<0)return 0
  const w=side<0, q=w?-195:-300, a=q-z
  const r=hypot(x,z*.82)
  // Keep the Las Arenas terrace level through the last avenue and its
  // footways. Resume the hillside beyond the first grid line behind it.
  const outer=s(515,1100,r)
  const shoulder=w?max(0,-127-x)*.18:max(0,x-303)*.067*max(s(322,357,x),s(285,350,abs(z)))
  // Retain the level seafront, the lower rear lane, and a steeper old town.
  const rear=w?s(-144,-109,z)*(1-s(90,119,z))*s(120,129,-x)*(1-s(139,165,-x)):0
  const town=3+shoulder*(1-s(390,475,z)*(1-s(147,177,-x)))-1.48*rear+(w?s(100,210,z)*s(127,208,-x)*6.5:0)
  const bluff=w?s(0,44,a)*(1-s(201,279,a)):0
  const shelf=16.2+max(0,-x-207)*.186
  const soft=s(0,27,max(a,z-500)), terrace=w?mix(25+max(0,-x-215)*.103,shelf,bluff):town
  const hBack=w?max(0,-x-215):max(0,x-320)
  const dune=w?-beachEnd(z)-abs(x):260-abs(x)
  const sandh=d*mix(.058,.049,bluff)+.13*sin(.115*d)+.25*noise(x/16,z/29)*s(0,20,d)
  const cliff=s(0,w?mix(24,8,bluff):80,-dune+noise(x/47,z/27)*3)
  const local=mix(town,mix(sandh,terrace+(w?5:1)*noise(x/64,z/88)*s(15,170,hBack)
    +2.65*noise(x/13,z/22)*4*cliff*(1-cliff),cliff),s(0,55,a))
  const edge = extent(x,z)
  const apron = min(d*.138,21)*(1+.19*noise(x/23,z/49))
  const inland = s(0,w?340:430,d)
  const relief = mix(apron,max(0,elevation(x,z)),inland)
  const coast = mix(local,relief,max(outer,s(290,578,a),s(493,807,z)))
  // Taper cliffs to the water but keep a positive grade on sand. Multiplying
  // a beach that already slopes to zero by a second smoothstep flattened
  // the first two metres to within 2 cm of the sea, causing depth shimmer.
  const wet = coast-soft*(1-s(0,7.5,d))*max(0,coast-.047*d)
  let y = mix(wet,elevation(x,z),s(915,1140,edge))
  if(w&&z<seam)y=mix(y,shoreHeight(x,z,d,elevation(x,z)),s(-seam,818,-z))
  // Cut the uphill side of Santa María's forecourt into the slope. Allow
  // for terrain triangles that span the edge of the rotated paving.
  if(w && y>22.6){
    const dx=x+184,dz=z-306
    const outside=max(abs(dx-dz)*Math.SQRT1_2-20.8,abs(dx+dz)*Math.SQRT1_2-28.8)
    if(outside<22)y=mix(22.6,y,s(5,22,outside))
  }
  // A level shelf for the passenger line. Leave room for interpolation
  // between the increasingly widely spaced terrain rows at La Benedicta.
  if(w&&z>480&&z<1180){
    const offset=abs(x-trackX(z)),width=8+8*s(650,850,z)
    const shelf=(1-s(width,width+18,offset))*s(480,520,z)*(1-s(1090,1180,z))
    y=mix(y,grade(z),shelf)
  }
  // Overlap the two meshes below the surface to avoid cracks at different LODs.
  return y-55*s(1152,1340,edge)
}
function elevation(x,z){
  const i=lower(coord,x), j=lower(coord,z), n=coord.length
  const u=(x-coord[i])/(coord[i+1]-coord[i]),v=(z-coord[j])/(coord[j+1]-coord[j])
  const k=i+j*n
  return mix(mix(heights[k],heights[k+1],u),mix(heights[k+n],heights[k+n+1],u),v) || -3
}
// Refine just the DEM cells occupied by hand-built districts. Boundaries
// are multiples of the 64 m sample spacing. The extra vertices along each
// outer edge stay on the coarse segment so there are no gaps in the slope.
function detail(name,xs,zs,shape){
  function subdivide(values){
    const samples=coord.filter(x=>x>values[0]&&x<values.at(-1))
    return [...new Set([...samples,...values])].sort((a,b)=>a-b)
  }
  xs=subdivide(xs);zs=subdivide(zs)
  const h=new Float32Array(xs.length*zs.length)
  for(const [i,z] of zs.entries())for(const [j,x] of xs.entries())
    h[i*xs.length+j]=shape(x,z,elevation(x,z))
  return {name,xs,zs,h,contains:(x,z)=>x>=xs[0]&&x<=xs.at(-1)&&z>=zs[0]&&z<=zs.at(-1)}
}
const districts=[
  ...estuaryDistricts(detail,axis),
  ...muskizDistricts(detail,axis),
  ...zierbenaDistricts(detail,axis),
  ...sestaoDistricts(detail,axis),
  detail('Serantes • cumbre',axis(-2432,[[-2354,8],[-2314,2],[-2240,8]]),
    axis(-3264,[[-3145,8],[-3097,2],[-3008,8]]),serantesHeight),
  detail('Serantes • Nueve Cruces',axis(-2304,[[-2220,12],[-2066,1.5],[-1984,12]]),
    axis(-3008,[[-2927,12],[-2773,1.5],[-2688,12]]),serantesHeight),
  detail('Serantes • El Llano',axis(-1728,[[-1652,8],[-1596,3],[-1536,8]]),
    axis(-2432,[[-2312,8],[-2258,3],[-2240,6]]),serantesHeight),
  detail('Serantes • El Mazo',axis(-1664,[[-1560,12],[-1458,4],[-1344,12]]),
    axis(-2240,[[-2122,12],[-2020,4],[-1920,12]]),serantesHeight)
]
function mountains(scene,earth){
  const sand=new THREE.Color(0xf6d598)
  const green=new THREE.Color(0x50714e),rock=new THREE.Color(0x77715e)
  const grass=new THREE.Color(0x748451),tint=new THREE.Color(),gravel=new THREE.Color(0xbca378)
  function build({name,xs,zs,h},outer=false){
    // Write directly to the GPU attributes. Upstream tiles contain tens of
    // thousands of points each, so avoid expanding and then copying the attribute arrays.
    const geo=new THREE.BufferGeometry(),n=xs.length,count=n*zs.length
    const pos=new Float32Array(count*3),col=new Float32Array(count*3),uv=new Float32Array(count*2)
    const Index=count<=65535?Uint16Array:Uint32Array
    const idx=new Index((n-1)*(zs.length-1)*6)
    let end=0
    for(let i=0;i<zs.length;i++)for(let j=0;j<n;j++){
      const x=xs[j],z=zs[i],k=i*n+j,r=extent(x,z)
      const y=(h[k]||-3)-55*(1-s(1024,1152,r))
      const variation=noise(x/235,z/264)*.17+noise(x/544,z/519)*.21
      tint.copy(grass).lerp(green,s(24,195,y)).lerp(rock,s(365,820,y)).multiplyScalar(1+variation)
      if(!outer){
        tint.lerp(sand,arenaSand(x,z))
        const wear=paradeGround(x,z)
        tint.lerp(gravel,wear).multiplyScalar(1+noise(x/6,z/7)*.19)
      }
      pos[3*k]=x;pos[3*k+1]=y;pos[3*k+2]=z
      col[3*k]=tint.r;col[3*k+1]=tint.g;col[3*k+2]=tint.b
      uv[2*k]=.5+x/1740;uv[2*k+1]=.5-z/1740
      if(!i||!j||max(extent(xs[j-1],zs[i-1]),r)<=1024)continue
      if(outer&&districts.some(d=>d.contains((x+xs[j-1])/2,(z+zs[i-1])/2)))continue
      const a=k-n-1,b=k-n,c=k-1
      if(h[k]||h[a]||h[b]||h[c]){
        idx[end++]=a;idx[end++]=c;idx[end++]=k
        idx[end++]=k;idx[end++]=b;idx[end++]=a
      }
    }
    for(const [key,data,size] of [['position',pos,3],['color',col,3],['uv',uv,2]])
      geo.setAttribute(key,new THREE.BufferAttribute(data,size))
    geo.setIndex(new THREE.BufferAttribute(idx.subarray(0,end),1));geo.computeVertexNormals()
    const mesh=new THREE.Mesh(geo,earth)
    mesh.name=name;mesh.receiveShadow=!outer
    scene.add(mesh)
  }
  build({name:'Abra and the mountains of Bizkaia',xs:coord,zs:coord,h:heights},true)
  for(const district of districts)build(district)
}
// Resolve the very same triangle the gull can see on the slopes, including along the sinuous beach.
// Signal land as soon as the mesh starts. The vertical quay edge is not a gradual ramp.
let grid
function lower(array,x){
  let lo=0,hi=array.length-1
  while(hi-lo>1){
    const m=(hi+lo)>>1
    if(array[m]<=x) lo=m
    else hi=m
  }
  return lo
}
function triangle(h,k,n,u,v){
  const l=k+n
  if(u>=v)return (1-u)*h[k]+(u-v)*h[k+1]+v*h[l+1]
  return (1-v)*h[k]+(v-u)*h[l]+u*h[l+1]
}
const relief={xs:coord,zs:coord,h:heights}
export function ground(x,z){
  if(extent(x,z)>1152){
    const {xs,zs,h}=districts.find(d=>d.contains(x,z))??relief
    const i=lower(zs,z),j=lower(xs,x)
    const u=(x-xs[j])/(xs[j+1]-xs[j]),v=(z-zs[i])/(zs[i+1]-zs[i])
    return max(0,triangle(h,i*xs.length+j,xs.length,u,v))
  }
  const side=x<bend(z)?-1:1
  if(!grid)return height(x,z,side,side*(x-bank(z,side)))
  const {ds}=grid, row=grid[side],{zs}=row,i=lower(zs,z)
  const fracZ=clamp((z-zs[i])/(zs[i+1]-zs[i]))
  const d=side*(x-mix(row.x[i],row.x[i+1],fracZ))
  if(d<0)return 0
  const j=lower(ds,d),fracX=clamp((d-ds[j])/(ds[j+1]-ds[j]))
  return triangle(row.h,i*ds.length+j,ds.length,fracX,fracZ)
}
function tex2D(kind){
  if(typeof document==='undefined')return null
  const w=kind==='field'?2048:256, h=kind==='wall'?128:w
  const c=document.createElement('canvas'); c.width=w;c.height=h
  const p=c.getContext('2d'),rand=rng(817), n=()=>rand()-.5
  const rect=(color,...a)=>{p.fillStyle=color;p.fillRect(...a)}
  rect('#f9f7ee',0,0,w,h)
  if(kind==='field'){
    // A quilt of overlapping hedges, crofts and contours. Edge knots coincide on tile seams.
    const size=14,step=w/size
    let dots=Array.from({length:size*size},()=>[n()*117,n()*101])
    function knot(i,j){
      const offset=dots[((i+size)%size)+((j+size)%size)*size]
      return [i*step+offset[0],j*step+offset[1]]
    }
    for(let j=-1;j<=size;j++)for(let i=-1;i<=size;i++){
      const k=(i+size)%size,l=(j+size)%size
      const r=rng(((k+33*l)*173285)^71927)
      const corners=[knot(i,j),knot(i+1,j),knot(i+1,j+1),knot(i,j+1)]
      p.save(); p.beginPath();corners.forEach(([x,y])=>p.lineTo(x,y));p.closePath()
      p.fillStyle=['#d9e4dd','#fcf3dc','#c8d7c7','#c8cda6','#f2d99f','#e4edce','#e5e7d3','#fff5cb','#e3dfb7'][floor(9*r())]
      p.fill();p.clip();p.save();p.translate(i*step,j*step);p.rotate(.18+r()*2.2)
      const f=4+r()*8
      for(let t=-240;t<240;t+=f)rect('rgba(51,70,45,.075)',t,-240,1.6,480)
      p.restore();p.strokeStyle='rgba(22,61,48,.29)';p.lineWidth=2+r()*4;p.stroke()
      p.restore()
    }
    for(let i=0;i<3;i++){
      p.beginPath()
      for(let t=0;t<=w;t+=4){
        const a=195+608*i+82*sin(t*Math.PI/512)+49*sin(t*Math.PI/256)
        p.lineTo(i===2?t:a,i===2?a:t)
      }
      p.lineWidth=8;p.strokeStyle='#909766';p.stroke()
      p.lineWidth=4.5;p.strokeStyle='#fff1ce';p.stroke()
    }
    // Fade the crofts into the rolling parkland behind the villas. Several
    // octaves of small grass clumps and light patches remain at gliding height.
    p.save()
    p.translate(w*.5,h*.5)
    p.scale(1,1.53)
    const meadow=p.createRadialGradient(0,0,217,0,0,554)
    meadow.addColorStop(0,'#fbfbf7');meadow.addColorStop(.28,'#fafaf1')
    meadow.addColorStop(.7,'rgba(244,241,221,.47)');meadow.addColorStop(1,'rgba(244,241,221,0)')
    rect(meadow,-600,-600,1200,1200)
    p.restore()
    const stamp=document.createElement('canvas')
    stamp.width=48;stamp.height=48
    const brush=stamp.getContext('2d')
    const grad=brush.createRadialGradient(24,24,0,24,24,24)
    grad.addColorStop(0,'#4b583a');grad.addColorStop(.54,'#616b4a6b');grad.addColorStop(1,'#5a644400')
    brush.fillStyle=grad;brush.fillRect(0,0,48,48)
    for(let k=0;k<3;k++){
      const d=[77,26,8][k], amount=[1250,5400,13000][k]
      for(let i=0;i<amount;i++){
        const x=w*rand(),y=h*rand(),size=d*(.65+rand())
        p.globalAlpha=.05+rand()*.15
        p.drawImage(stamp,x,y,size*1.3,size*.88)
      }
    }
    p.globalAlpha=1
  }
  if(kind==='wall'){
    rect('#796e5c',0,0,w,h)
    for(let y=0;y<h;y+=16){
      const shift=(y%32?-16:0)
      for(let x=shift;x<w;x+=32){
        const l=146+floor(n()*36)
        const col='rgb('+l+','+(l-6)+','+(l-18)+')'
        rect(col,x+1,y+1,31,15)
        rect('#ffffff4d',x+1,y+1,30,1)
        if(x<0){rect(col,x+w+1,y+1,31,15);rect('#ffffff4d',x+w+1,y+1,30,1)}
      }
    }
    const g=p.createLinearGradient(0,0,0,h)
    g.addColorStop(0,'#362a2580');g.addColorStop(.09,'#39271e04')
    g.addColorStop(.5,'#39342237');g.addColorStop(.76,'#213a31bf');g.addColorStop(1,'#1a322f')
    rect(g,0,0,w,h)
  }
  let pixels=p.getImageData(0,0,w,h)
  for(let i=0;i<pixels.data.length;i+=4){
    const delta=n()*(kind==='field'?39:28)
    for(let j=0;j<3;j++)pixels.data[i+j]+=delta
  }
  p.putImageData(pixels,0,0)
  const t=new THREE.CanvasTexture(c)
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;t.colorSpace=THREE.SRGBColorSpace
  return t
}

function axis(start,knots){
  const a=[start]
  for(const [end,gap] of knots){
    const n=Math.ceil((end-start)/gap)
    for(let i=1;i<=n;i++)a.push(mix(start,end,i/n))
    start=end
  }
  return a
}

export function terrain(scene,obstacle=()=>{}){
  // Preserve the colour and planting sequence from Peñota upriver.
  const rand=rng(-1708126723),extension=rng(1898)
  const field=tex2D('field'),wall=tex2D('wall')
  const build=(geo,mat,name)=>{
    const mesh=new THREE.Mesh(geo,mat)
    mesh.name=name;mesh.receiveShadow=true;scene.add(mesh);return mesh
  }
  const material=opts=>new THREE.MeshLambertMaterial(opts)
  const oldRows=axis(-1360,[[-1200,40],[-650,34],[-441,16],[-366,3],[-300,3],[-245,4],[-195,7],[-105,10],[-60,9],[0,10],[500,14],[700,12],[1200,36],[1360,40]])
  const ds=axis(0,[[8,2],[47,4],[69,2],[160,6],[223,10],[346,10],[630,22],[1200,36],[1640,43]])
  const extra=axis(-2240,[[-1950,24],[-1600,9],[-1400,6],[-1140,5],[-1130,1],[-1100,5],[seam,9]])
  const westRows=[...new Set([...extra,...oldRows.filter(z=>z>=seam),
    ...coast.map(([z])=>z).filter(z=>z<seam&&z>=-2240)])].sort((a,b)=>a-b)
  grid={ds}
  const palette = {}
  const color=hex=>palette[hex]||(palette[hex]=new THREE.Color(hex))
  const spare=new THREE.Color()
  const earth=material({vertexColors:true,map:field})
  // Let the foreground haze recede gradually so distant ridgelines stay distinct.
  earth.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <fog_vertex>', `
      #include <fog_vertex>
      #ifdef USE_FOG
        vFogDepth = min(vFogDepth,850.) + 505.*log(1.+max(vFogDepth-850.,0.)/960.);
      #endif
    `)
  }
  mountains(scene,earth)
  for(const side of [-1,1]){
    const west=side<0
    const zs=west?westRows:oldRows
    const row=grid[side]={x:[],h:[],zs}
    const geo=new THREE.BufferGeometry()
    const pos=[],uv=[],col=[],idx=[]
    const quay=west?-195:-300
    for(let i=0;i<zs.length;i++){
      const z=zs[i],bankX=bank(z,side),draw=west&&z<seam?extension:rand
      row.x.push(bankX)
      for(let j=0;j<ds.length;j++){
        const d=ds[j],x=bankX+side*d
        const y=height(x,z,side,d)
        row.h.push(y)
        const r=hypot(x,z*.89)
        const a=quay-z
        const v=spare
        const wiggle=30*noise(x/101,z/64)+16*noise(x/27,z/25)+6*noise(x/11,z/16)
        const farm = s(west?156:190,west?292:359,abs(x)+wiggle)
        const green=max(farm, s(137,163,abs(x))*(1-s(110,126,z)),s(422,554,z+wiggle),s(-53,39,a+wiggle*.43)*s(9,45,d))
        const tone=clamp(.41+.47*noise(x/109,z/134)+.27*noise(x/48,z/51)+.19*noise(x/21,z/24)+.14*noise(x/13,z/11))
        const far=s(355,970,r)
        const sand=s(0,42,a)*(1-s(west?325:409,west?445:534,a))
        const shale=west?s(-beachEnd(z)-4,-beachEnd(z)+3,-x)*(1-s(-beachEnd(z)+13,-beachEnd(z)+24,-x)):0
        // Earth tones darken below the extensive Atlantic forest, mist cools successive ridges.
        v.copy(color(0x698344)).lerp(color(0xbeb55d),tone)
        v.lerp(color(0x609050),far*.44)
        v.lerp(color(0x29593b),max(far,green*.7)*s(.02,.65,noise(x/163,z/180)+.40*noise(x/43,z/65)+.22*noise(x/16,z/21)))
        v.lerp(color(0x5b7961),s(170,380,y)*.55).lerp(color(0x47635d),s(800,2900,r)*.46)
        v.lerp(color(0x96856b),(1-s(10,68,d))*s(400,650,max(a,z-95)))
        if(sand>0){
          const e=west?(-beachEnd(z)):260
          const onSand=1-s(e-6,e+2,abs(x))
          v.lerp(color(0xf3d196),sand*onSand)
          v.lerp(color(0xa48e72),sand*onSand*(1-s(1,8+2*noise(z/16,7),d)))
          v.lerp(color(0xa8a08c),sand*shale*(.72+.27*draw()))
          v.lerp(color(0x765d42),sand*shale*(1-s(2,15,y))*.45)
        }
        if(green<1){
          const town=west?0xd7c092:0xabb16d
          v.lerp(color(town),1-green)
          v.lerp(color(west?0xe4d0ad:0xe5cba0),(1-green)*(1-s(west?18:20,west?23:27,d)))
        }
        if(west&&z<25&&x<-128&&y>6){
          const wt=s(5,29,-x-128)*s(22,-5,z)*s(5,12,y)
          v.lerp(color(0x496a35),wt*(.49+.32*noise(x/33,z/40)+.14*draw()))
        }
        if(west&&z< -1080){
          const town=s(1080,1156,-z)*(1-s(1360,1500,-z))*(1-s(698,771,-x))
          v.lerp(color(0xbca37b),town*.9)
        }
        v.multiplyScalar(.998+.066*draw()+.093*noise(x/26,z/27))
        pos.push(x,y,z);col.push(v.r,v.g,v.b)
        uv.push(.5+x/1740,.5-z/1740)
        if(i&&j){
          const k=i*ds.length+j, m=k-ds.length, p=idx
          if(west)p.push(m-1,m,k,k,k-1,m-1)
          else p.push(m-1,k-1,k,k,m,m-1)
        }
      }
    }
    for(const [name,array,dim] of [['position',pos,3],['color',col,3],['uv',uv,2]])geo.setAttribute(name,new THREE.Float32BufferAttribute(array,dim))
    geo.setIndex(idx);geo.computeVertexNormals()
    build(geo,earth,west?'Portugalete and the western hills':'Las Arenas and the right bank')
    // Quay masonry with a projecting limestone lip. Wall follows the tidal edge into the first few beach metres.
    const wg=new THREE.BufferGeometry(),wp=[],wu=[],wi=[]
    for(const z of zs){
      if(z<quay-30 || z>536)continue
      const x=bank(z,side)
      const j=wp.length/3
      const y=height(x,z,side,0)
      wp.push(x,y,z,x,-1.8,z)
      wu.push(z/8,1,z/8,0)
      if(j)wi.push(j-2,j-1,j,j,j-1,j+1)
    }
    wg.setAttribute('position',new THREE.Float32BufferAttribute(wp,3));wg.setAttribute('uv',new THREE.Float32BufferAttribute(wu,2));wg.setIndex(wi);wg.computeVertexNormals()
    build(wg,material({map:wall,side:THREE.DoubleSide}),'Tidal wall')
    // The western promenade in town.js reaches x=-80.25 at y=3.07.
    // Terminate the lip there, rather than burying a long strip 2 cm
    // below the paving. Split the surface to keep grazing angles stable.
    const length=500-quay,land=west?.25:.42
    const curb=new THREE.BoxGeometry(.42+land,.34,length,1,1,Math.ceil(length/12))
    curb.translate(side*(80+(land-.42)/2),2.94,(500+quay)/2)
    build(curb,material({color:0xdac7a4}),'Quay coping')
  }
  rockFace(scene,obstacle)
  santurceCliffs(scene)
  surf(scene,oldRows)
  populate(scene,rand,field)
}

// Exposed rock under the Abaro gardens, based on the dark, jointed face
// in AL0014/0130 and /0136. A continuous skirt follows the collision terrain.
function rockFace(scene,obstacle){
  const positions=[],colors=[],rand=rng(66351)
  function tri(a,b,c,t){
    for(const v of [a,b,c]){
      positions.push(...v)
      const wet=s(.2,4,v[1]),v1=t*(.44+.56*wet)
      colors.push(v1*1.09,v1*.95,v1*.79)
    }
  }
  const cuts=[-.15,.08,.16,.26,.34,.46,.59,.64,.73,.81,.88,.96,1],rows=[]
  for(let z=-242;z>=-403;z-=.86){
    const head=s(344,373,-z)*(1-s(376,403,-z))
    const cliff=beachEnd(z)+2.68+noise(z/7,2)*2.4
    const ledge=noise(z/5,61)*1.36+noise(z/1.3,56)*.52
    if(rows.length%3===0)obstacle(cliff-3.7+head*4,z,10,3,16.3)
    const row=cuts.map((r,j)=>{
      const x=cliff-10*r+ledge*(1-r)+head*(8-r*6)+rand()*.88+noise(z/6+r*3,31)*.8
      return [x, r===1?ground(x,z)-.34:1.65+r*14.4+noise(z/6,j)*1.5+rand()*.4,z-.94*r]
    })
    const prev=rows.at(-1)
    const seam=.12+rand()*.085+noise(z/7,38)*.046
    if(prev)for(let j=1;j<row.length;j++){
      const a=prev[j-1],b=prev[j],c=row[j],d=row[j-1]
      const t=seam*(j===7?.47:j===2?.78:1)+.024*rand()
      tri(a,c,b,t);tri(a,d,c,t*(.75+.45*rand()))
    }
    rows.push(row)
  }
  // Detached blocks run out into the shallows at the seaward end.
  const stone=new THREE.DodecahedronGeometry(1).attributes.position
  for(let i=0;i<235;i++){
    const z=-260-rand()*131, toe=s(335,371,-z)
    const x=beachEnd(z)+rand()*(3.4+toe*19), r=.36+rand()**2*(1.3+toe*3.2)
    const y=min(ground(x,z),2.35)-.21, t=.115+.15*rand()
    if(r>.75)obstacle(x,z,2*r,2*r,y+r)
    const pts=[]
    for(let k=0;k<stone.count;k++){
      const v=stone.getX(k),h=stone.getY(k),w=stone.getZ(k)
      pts.push([x+r*(v+.39*h),y+r*(.86*h-.18*v),z+r*(w+.27*h)])
      if(k%3===2)tri(...pts.splice(0),t*(.76+.43*rand()))
    }
  }
  const g=new THREE.BufferGeometry()
  for(const [name,list] of [['position',positions],['color',colors]])g.setAttribute(name,new THREE.Float32BufferAttribute(list,3))
  g.computeVertexNormals()
  const mesh=new THREE.Mesh(g,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}))
  mesh.name='Abaro • exposed rock';mesh.castShadow=mesh.receiveShadow=true
  scene.add(mesh)
}

// Alternating ledges and darker seams run down the tilted beds of rock.
// The last strip sinks into the turf. Use the faces themselves under the
// gull's feet so it can land on individual platforms close to the water.
function santurceCliffs(scene){
  const positions=[],colors=[],random=rng(1896)
  function triangle(a,b,c,value){
    for(const [x,y,z] of [a,b,c]){
      const k=value*mix(.31,1,s(.16,3.51,y))
      colors.push(k*1.15,k,k*.84)
      positions.push(x,y,z)
    }
  }
  for(const [start,end,step,depth] of [[-721,-1116,1.21,29],[-1401,-1934,1.86,58]]){
    let prev
    for(let z=start;z>end;z-=step){
      const t=s(0,16,start-z)*s(0,14,z-end)
      const rib=noise(z/7,33),ledge=noise(z/16,22)
      const width=depth*(.81+.17*ledge+.11*rib)
      const tone=.173+.066*noise(z/5,71)+.024*random()
      const row=[]
      for(let k=0;k<=11;k++){
        const f=k/11,Z=z-f*3.9
        const toe=-3.51+rib*1.7+.42*random()
        const d=mix(toe,width,f)
        const x=shoreline(Z)-d
        const lift=.8+.32*random()+1.04*noise(z/6+f*2,k*.66)+.65*sin(k*2.16+z*.06)
        const y=ground(x,Z)+(k===0||k===11?-.47:t*max(.161,lift)-.43*(1-t))
        row.push([x,y,Z])
        if(prev&&k){
          const a=prev[k-1],b=prev[k],c=row[k],e=row[k-1]
          const value=tone*(k===4||k===9?.61:1)
          triangle(a,b,c,value)
          triangle(a,c,e,value*(.81+.32*random()))
        }
      }
      prev=row
    }
  }
  const geo=new THREE.BufferGeometry()
  geo.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  const rock=new THREE.Mesh(geo,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}))
  rock.name='Santurce • Rocas de la costa'
  rock.userData.walkway=true
  rock.receiveShadow=true
  scene.add(rock)
}

// Shape and shade each crown as a soft volume. The colour gradient is
// baked into the vertices so the darker underside survives low sun angles.
function crown(seed){
  const g=new THREE.IcosahedronGeometry(1,0)
  const pos=g.attributes.position,col=[],norm=g.attributes.normal
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
    const w=noise(x*5+z+seed,y*13+z*7)
    const t=.46+.52*(1+y)+.215*w
    pos.setXYZ(i,x*(1+.18*w),y*(1+.095*w),z*(1+.16*w))
    col.push(t,t*.97,.75*t+.14)
    const normal=new THREE.Vector3(x,y*.82+.52,z).normalize()
    norm.setXYZ(i,normal.x,normal.y,normal.z)
  }
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3))
  return g
}

function populate(scene,rand,field){
  const canvas=field?.image, ctx=canvas?.getContext('2d')
  let ink
  if(ctx){
    ink=document.createElement('canvas');ink.width=ink.height=64
    const brush=ink.getContext('2d')
    const g=brush.createRadialGradient(32,32,0,32,32,32)
    g.addColorStop(0,'#28321c');g.addColorStop(.43,'#263420a9');g.addColorStop(1,'#30472200')
    brush.fillStyle=g;brush.fillRect(0,0,64,64)
  }
  // Hand-placed districts supersede the scenery generator. Consume the same
  // random choices even in reserved plots so distant scenery stays in place.
  function district(x,z){
    return (x< -235&&x> -1058&&z< -709)||
      (x>-1190&&x< -912&&z> -685&&z< -398)||
      (x> -455&&x< -214&&z> -710&&z< -40)||
      (x> -364&&x<22&&z>484&&z<1105)
  }
  function shadeGround(x,z,r,opacity){
    if(district(x,z)||!ctx||abs(x)>836||abs(z)>836)return
    const scale=canvas.width/1740
    ctx.globalAlpha=opacity
    ctx.drawImage(ink,canvas.width*.5+(x-r)*scale,canvas.width*.5+(z-r)*scale,2*r*scale,2*r*scale)
  }
  const matrix=new THREE.Object3D(), shade=new THREE.Color()
  const between=(a,b)=>mix(a,b,rand()),pick=arr=>arr[floor(arr.length*rand())]
  const objects={
    trees:[crown(2),true],
    shrubs:[crown(53),true],
    trunks:[new THREE.CylinderGeometry(.54,1,1,5,1,true),true],
    woods:[crown(14),false],
    farms:[new THREE.BoxGeometry(),true],
    tiles:[new THREE.CylinderGeometry(0,.705,1,4,1,true).rotateY(Math.PI/4),true]
  }
  for(const list of Object.values(objects)) list[2]=[]
  function put(type,x,y,z,w,h,d,angle,tint){
    matrix.position.set(x,y,z)
    matrix.rotation.set(0,angle,0)
    matrix.scale.set(w,h,d);matrix.updateMatrix()
    objects[type][2].push([matrix.matrix.clone(),tint])
  }
  const leaf=[0x40623b,0x768545,0x546b35,0x445e32,0x516a33,0x829043,0x5b7732]
  function tree(x,z,size=1,cypress=false){
    // Keep the convent, the Cristo junction and the Ojillo clear of hillside trees.
    if(x< -220&&x> -320&&z>6&&z<106||x< -262&&x> -401&&z>185&&z<299)return
    const h=between(5,10.5)*size,y=ground(x,z),a=rand()*Math.PI
    const tint=cypress?pick([0x304d36,0x324d34,0x30462f]):pick(leaf)
    if(nearTramRoad(x,z,2+h*(cypress?.22:.72)))return
    shadeGround(x,z,h*(cypress?.52:.83),.64)
    // Leave the Epalza gate and the two Abaro junctions clear.
    if(district(x,z)||hypot(x+214,z+84)<5||hypot(x+204,z+237)<7||
      (abs(x+325)<4&&abs(z)<35))return
    put('trunks',x,y+h*.2,z,h*.035,h*.88,h*.035,a,0x65563e)
    if (cypress)put('trees',x,y+h*.83,z,h*.19,h*.79,h*.193,a,tint)
    else {
      const r=h*.449
      put('trees',x,y+h*.77,z,r,r*1.1,r*.94,a,tint)
      put('trees',x+cos(a)*r*.78,y+h*.61,z+sin(a)*r*.77,r*.72,r*.71,r*.73,a+.5,tint)
      if(abs(x)<366&&abs(z)<450){
        put('shrubs',x-cos(a)*r*.73,y+h*.71,z-sin(a)*r*.62,r*.64,r*.79,r*.78,a-.71,tint)
        put('shrubs',x+sin(a)*r*.71,y+h*.84,z-cos(a)*r*.61,r*.72,r*.63,r*.69,a+1.4,tint)
      }
    }
  }
  for(let i=0;i<19;i++){
    const z=between(312,354),x=between(-360,-273)
    tree(x,z,between(.66,1.01),i%4===0)
  }
  // Wooded bluff above the old beach. Clumps thin towards the spring tide line.
  for(let j=0;j<47;j++){
    const z0=between(-526,-216),f=rand(),tone=pick(leaf)
    for(let i=0;i<5;i++){
      const z=z0+between(-12,12)
      const x=mix(beachEnd(z)-9,-211,clamp(f+between(-.27,.27)))
      if(ground(x,z)<6||(z< -273&&z> -391)||z> -274&&x>beachEnd(z)-15)continue
      const scale=between(.42,1.03)
      if(i<3)tree(x,z,scale,rand()<.12)
      const r=between(1.6,4.4)
      const x1=x+between(-2,2),z1=z+between(-1,4)
      put('shrubs',x1,ground(x1,z1)+r*.28,z1,r,r*.91,r*1.3,rand()*6,tone)
      shadeGround(x1,z1,r*1.65,.56)
    }
  }
  // Natural edge of the gardens. Leave both bridge stays and the villas clear.
  for(let i=0;i<41;i++){
    const z=between(-146,-16),x=between(-257,-212)
    if(Math.hypot(x+260,z+92)<11||Math.hypot(x+255,z+51)<11||Math.hypot(x+222,z+155)<12)continue
    tree(x,z,between(.52,1.23),rand()<.16)
  }
  for(let i=0;i<42;i++){
    const x=between(-331,-234),z=between(-5,42)+9*sin(x/19)
    tree(x,z,between(.53,1.08),rand()<.15)
  }
  for(const side of [-1,1])for(let i=0;i<52;i++){
    const x=side*between(314,376),z=between(-413,477)
    if(side<0&&z<310&&z>0)continue
    tree(side>0&&abs(z)<188?max(325,x):x,z,between(.67,1.39),rand()<.12)
  }
  for(let i=0;i<58;i++){
    const z=between(-412,-20)
    tree(between(-351,-283)+16*sin(z/60),z,between(.52,1.24),i%4===0)
  }
  for(const side of [-1,1])for(let j=0;j<19;j++){
    const z0=between(-675,775),x0=side*between(376,666)
    for(let i=0;i<4;i++){
      const x=x0+between(-18,18), z=z0+between(-21,21)
      if(ground(x,z)<5) continue
      tree(x,z,between(.8,1.45),i===0)
    }
  }
  // Small groups of holm oaks on the folds of the hills.
  for(let i=0;i<106;i++){
    const side=pick([1,-1]),z0=between(-1310,1320)
    const x0=bank(z0,side)+side*between(115,1340)
    for(let j=0;j<8;j++){
      const x=x0+between(-49,49),z=z0+between(-39,39)
      if(abs(x)<392 && abs(z)<490)continue
      if(z<0 && z>-760 && x>0 && x<417)continue
      const y=ground(x,z),size=between(9,21)
      if(y<15) continue
      if(district(x,z)){rand();rand();continue}
      shadeGround(x,z,size*1.48,.63)
      put('woods',x,y+2,z,size*1.09,size*.74,size,between(0,Math.PI),pick(leaf))
    }
  }
  // The dark canopy behind the lantern in AL0014/0130 ends before the stairs.
  for(const [x,z,k] of [[-178,-296,1.26],[-184,-290,1.33],[-192,-290,1.58],[-177,-285,1.13],[-189,-280,1.05],[-171,-293,.84],[-193,-299,1.35]]){
    tree(x,z,k)
  }
  for(const [z0,span] of [[-366,27],[-329,15],[-301,22]]){
    for(let i=0;i<40;i++){
      const z=z0+rand()*span,x=beachEnd(z)-between(1.9,8.1),r=between(.44,2.45)
      const h=ground(x,z)
      if(h>5&&h<16.3)put('shrubs',x,h-.21,z,r*.67,r,r*1.15,rand()*Math.PI,pick(leaf))
    }
  }
  // Iberian farmhouse silhouettes at the outer edge of the navigable scene.
  function farmhouse(x,z,a){
    const y=ground(x,z)
    if(y<3.5)return
    if(district(x,z)){for(let i=0;i<6;i++)rand();return}
    shadeGround(x,z,11,.38)
    const w=between(8,15),d=between(7,12),h=between(4.8,9),rise=between(3,5)
    put('farms',x,y+(h-6)*.5,z,w,h+6,d,a,pick([0xcdaf8e,0xf5debc,0xe2c89e,0xe4cdad]))
    // Recessed dark openings read from the river, even on the outlying farms.
    if(abs(x)<550&&abs(z)<900){
      const front=x<0?1:-1
      const sill=threshold(ground,x,z,a+front*Math.PI/2,0,w/2,1.32)-y
      function detail(u,v,k,width,height,depth,col){
        put('farms',x+u*cos(a)+k*sin(a),y+v,z+k*cos(a)-u*sin(a),width,height,depth,a,col)
      }
      for(const f of [-1,1]){
        for(let i=-1;i<=1;i++){
          detail(w*.28*i,h-1.62,f*d*.5,1.08,1.49,.12,0x554641)
          if(h>6){
            const low=threshold(ground,x,z,a+(f<0?Math.PI:0),f*w*.28*i,d/2,.67)-y
            detail(w*.28*i,Math.max(.345,low)+1.115,f*d*.5,1.33,2.23,.13,0x685042)
          }
        }
        for(let j=-1;j<=1;j++){
          if(f===front&&!j&&h-2.5<sill+2.54)continue
          detail(f*w*.5,h-1.62,j*d*.27,.16,1.53,1.08,0x493c37)
        }
      }
      detail(front*w*.5,sill+1.27,0,.18,2.54,2.38,0x4b3d32)
      detail(front*(w*.5+.19),sill-.32,0,.44,.64,2.64,0xb39b81)
      detail(-w*.18,h+rise*.6,-d*.23,1.06,rise+.45,.96,0xc9a788)
    }
    put('tiles',x,y+h+rise*.5,z,w+1.2,rise,d+1.2,a,pick([0x994a35,0x91503c,0xaf5132,0x794335]))
  }
  for(let i=0;i<38;i++){
    const z=between(-993,1035),side=pick([-1,1])
    const x=bank(z,side)+side*between(347,900)
    const a=between(-.5,.5)
    farmhouse(x,z,a)
    if(rand()<.56)farmhouse(x+19,z+8,a)
    for(let j=0;j<3;j++)tree(x-13+between(-1,1),z+j*5-5,between(.7,1.2),true)
  }
  for(const side of [-1,1]){
    for(const z0 of [-848,651]){
      for(let i=0;i<10;i++){
        const z=z0+i*23+between(-6,6)
        const x=bank(z,side)+side*(64+between(0,91))
        if(side>0&&z<0&&x<424)continue
        farmhouse(x,z,between(-.2,.2))
        if(rand()<.45)farmhouse(x+side*between(19,29),z+between(-7,8),between(-.4,.4))
        tree(x-side*13,z+7,1.2)
      }
    }
  }
  if(ctx){ctx.globalAlpha=1;field.needsUpdate=true}
  const matte=new THREE.MeshLambertMaterial(),foliage=new THREE.MeshLambertMaterial({vertexColors:true})
  for(const [name,[geo,shadows,items]]of Object.entries(objects)){
    const mesh=new THREE.InstancedMesh(geo,geo.attributes.color?foliage:matte,items.length)
    items.forEach(([m,tint],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,shade.setHex(tint))})
    mesh.name=name;mesh.castShadow=shadows;mesh.receiveShadow=shadows
    if(geo.attributes.color)leafClusters(scene,mesh)
    scene.add(mesh)
  }
}

// A narrow broken foam fringe and a turquoise shallows transition, following each bank.
function surf(scene,zs){
  function fringe(name,segments,offshore){
    const position=[],rgb=[],indices=[]
    for(const [side,z0,span] of segments)for(let z=z0;z>=z0-span;z--){
      const i=lower(zs,z),u=(z-zs[i])/(zs[i+1]-zs[i])
      const bankX=offshore?shoreline(z)+2.36+noise(z/7,33):mix(bank(zs[i],side),bank(zs[i+1],side),u)
      const shape=noise(z*.126,22)+noise(z*.63,101)*.38
      const foam=max(.32,1.16+.58*shape+.5*sin(.159*z))*(offshore?2.12:1)
      const w=s(0,32,z0-z)*(1-s(span-(offshore?48:139),span,z0-z))
      const n=position.length/3
      for(const [x,c,a] of [[0,0xfff9d4,.6],[foam*.45,0xfffdee,.83],[foam,0xf7ffee,.1],[foam+.34,0x74c6b7,.4],[foam+4.2+.41*sin(.28*z),0x80d2b7,0]]){
        const color=new THREE.Color(c)
        position.push(bankX-x*side,.014,z)
        rgb.push(color.r,color.g,color.b,w*a*(.8+shape*.27))
      }
      if(z!==z0)for(let k=n;k<n+4;k++)indices.push(k,k+1,k-4,k-4,k-5,k)
    }
    const g=new THREE.BufferGeometry()
    g.setAttribute('position',new THREE.Float32BufferAttribute(position,3))
    g.setAttribute('color',new THREE.Float32BufferAttribute(rgb,4));g.setIndex(indices)
    // Keep the fringe on the water with a constant depth offset, even when
    // both surfaces round to the same depth value. Retain rock/boat occlusion.
    const mesh=new THREE.Mesh(g,new THREE.MeshBasicMaterial({
      vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,
      polygonOffset:true,polygonOffsetFactor:0,polygonOffsetUnits:-2
    }))
    mesh.material.forceSinglePass=true
    mesh.name=name;mesh.userData.gpu=true;scene.add(mesh)
  }
  fringe('Low tide',[[-1,-234,455],[1,-330,455]],false)
  fringe('Espuma de Santurce',[[-1,-714,406],[-1,-1394,551]],true)
}
