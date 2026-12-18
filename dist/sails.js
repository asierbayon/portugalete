import * as T from './three.js'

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
      seam([0,y],[x,y+.09*x],7)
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
    function sheet(main,tint,tack,head,clew){
      const color=new T.Color(tint),n=14
      for(let j=0;j<=n;j++)for(let k=0;k<=n-j;k++){
        const u=j/n,v=k/n,w=1-u-v,i=positions.length/3
        const p=tack.map((a,d)=>a*w+head[d]*u+clew[d]*v)
        // Keep the luff taut, with a fuller belly below mid-height and a
        // gently twisting free edge. All three corners stay fixed.
        p[0]+=v*(w*(main?2.4:1.9)*(.35+4*u)+u*(.7+.12*Math.sin(21*u)))
        p[1]-=main?0:.6*v*w
        p[2]+=(main?.64:-.39)*u*v
        positions.push(...p);colors.push(color.r,color.g,color.b)
        const x=(margin+span*v)/size,y=(margin+span*u)/size
        uv.push(main?x:1-x,main?y:1-y)
        if(j+k===n)continue
        const next=i+n-j+1
        indices.push(i,next,i+1)
        if(j+k<n-1)indices.push(i+1,next,next+1)
      }
    }
    sheet(true,cloth,[.08,2.5,-1.5],[.08,12.38,-1.5],[.95,2.5,4.7])
    sheet(false,ivory,[0,2.68,-6.92],[0,11.68,-2.06],[.48,3.03,-2])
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
