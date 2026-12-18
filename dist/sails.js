import * as T from './three.js'

// The canvas and the rigging use the same coordinates, measured from the
// tack towards the head (u) and the clew (v).
export const hanks=Array.from({length:10},(_,i)=>[.033+.102*i,.014])
export const robands=Array.from({length:7},(_,i)=>[.011,.032+.15*i])
export const jibSheet=[.014,.932]
export function sailPoint(main,u,v){
  const w=1-u-v
  // Fullest below mid-height, with a taut luff and a twisting free edge.
  const belly=v*(w*(main?2.4:1.9)*(.35+4*u)+u*(.7+.12*Math.sin(21*u)))
  return main
    ? [.08+.87*v+belly,2.5+9.88*u,-1.5+6.2*v+.64*u*v]
    : [.48*v+belly,2.68+9*u+.35*v-.6*v*w,-6.92+4.86*u+4.92*v-.39*u*v]
}

// Pack the main and the jib into opposite corners of one canvas. Leave
// space around the bolt ropes so the mipmaps keep their colour at a distance.
const size=1024, margin=16, span=960
function sailcloth(){
  if(typeof document==='undefined')return null
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  const g=canvas.getContext('2d')
  g.fillStyle='#ede2ce'
  g.fillRect(0,0,size,size)
  const thread='rgba(78,49,26,.55)', overlap='rgba(146,101,60,.28)'
  function seam(a,b,width){
    g.beginPath();g.moveTo(...a);g.lineTo(...b)
    g.strokeStyle=overlap;g.lineWidth=width;g.stroke()
    g.strokeStyle=thread;g.lineWidth=2;g.stroke()
    g.setLineDash([4,3]);g.strokeStyle='#fff8df';g.lineWidth=1;g.stroke()
    g.setLineDash([])
  }
  function eyelet(x,y,r){
    g.beginPath();g.ellipse(x,y,r*1.4,r,0,0,2*Math.PI)
    g.fillStyle='#513224';g.fill()
    g.strokeStyle='#c4914e';g.lineWidth=2.5;g.stroke()
  }
  for(const main of [true,false]){
    g.save()
    if(!main){g.translate(size,size);g.rotate(Math.PI)}
    g.translate(margin,size-margin);g.scale(1,-1)
    const cut=new Path2D('M0 0 H960 L0 960 Z')
    g.clip(cut)
    g.fillStyle='#fffdf7';g.fill(cut)
    // Broadcloth strips, with a little shade where one overlaps the next.
    const count=main?11:9
    for(let j=1;j<count;j++){
      const y=span*j/count,x=(span-y)/1.09
      const shade=g.createLinearGradient(0,y,0,y+span/count)
      shade.addColorStop(0,'rgba(124,73,31,.15)')
      shade.addColorStop(1,'rgba(124,73,31,0)')
      g.fillStyle=shade
      g.beginPath();g.moveTo(0,y);g.lineTo(x,y+.09*x);g.lineTo(0,span);g.fill()
      const reef=main&&(j===1||j===3)
      seam([0,y],[x,y+.09*x],reef?16:7)
      if(reef){
        // Short reef ties lie against the canvas on both faces.
        for(let k=64;k<x-30;k+=119){
          const h=y+.09*k,drift=12+9*Math.sin(k+j)
          g.beginPath();g.moveTo(k,h)
          g.quadraticCurveTo(k-6,h-20,k+drift,h-42)
          g.strokeStyle='#76502f';g.lineWidth=4;g.stroke()
          eyelet(k,h,5)
        }
      }
    }
    // Successively smaller patches spread the load out from each corner.
    for(const [x,y] of [[0,0],[span,0],[0,span]]){
      for(const r of [181,129,80]){
        g.beginPath();g.ellipse(x,y,r,r*.74,0,0,2*Math.PI)
        g.fillStyle='rgba(154,110,62,.18)';g.fill()
        g.strokeStyle=thread;g.lineWidth=1.8;g.stroke()
      }
    }
    g.lineJoin='round'
    g.strokeStyle=overlap;g.lineWidth=30;g.stroke(cut)
    g.strokeStyle=thread;g.lineWidth=9;g.stroke(cut)
    g.setLineDash([5,3]);g.lineWidth=1.5
    g.stroke(new Path2D('M13 13 H928 L13 928 Z'))
    g.setLineDash([])
    for(const [u,v] of hanks)eyelet(v*span,u*span,5)
    if(main)for(const [u,v] of robands)eyelet(v*span,u*span,5)
    else eyelet(jibSheet[1]*span,jibSheet[0]*span,9)
    g.restore()
  }
  // Fine warp and weft. Use a fixed sequence so all boats share the weave.
  let seed=1900
  for(let i=0;i<size;i++){
    seed=Math.imul(1664525,seed)+1013904223>>>0
    g.fillStyle='rgba(119,85,45,'+(.11*seed/4294967296)+')'
    g.fillRect(i,0,1,size);g.fillRect(0,i,size,1)
  }
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
  return map
}

export function makeSails(){
  const material=new T.MeshLambertMaterial({map:sailcloth(),vertexColors:true,side:T.DoubleSide})
  return (cloth,ivory)=>{
    const positions=[],colors=[],uv=[],indices=[]
    function sheet(main,tint){
      const color=new T.Color(tint),n=14
      for(let j=0;j<=n;j++)for(let k=0;k<=n-j;k++){
        const u=j/n,v=k/n,i=positions.length/3
        positions.push(...sailPoint(main,u,v))
        colors.push(color.r,color.g,color.b)
        const x=(margin+span*v)/size,y=(margin+span*u)/size
        uv.push(main?x:1-x,main?y:1-y)
        if(j+k===n)continue
        const next=i+n-j+1
        indices.push(i,next,i+1)
        if(j+k<n-1)indices.push(i+1,next,next+1)
      }
    }
    sheet(true,cloth)
    sheet(false,ivory)
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    const sails=new T.Mesh(geometry,material)
    sails.name='Mayor y foque'
    sails.receiveShadow=true
    return sails
  }
}
