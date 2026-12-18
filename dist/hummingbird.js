import * as T from './three.js'

// Local -Z is forward. The shoulders stay level as the body leans into flight.
export function createHummingbird(){
 const model=new T.Group(),body=new T.Group(),head=new T.Group(),tail=new T.Group()
 model.name='Colibrí'
 model.scale.setScalar(.64)
 model.add(body,head)
 body.add(tail)
 const {sin,cos,PI}=Math
 const plumage=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.43,metalness:.08})
 const ink=0x111526, ivory=0xfff1cc
 // Build a single coloured mesh for each independently moving part.
 function surface(parent,draw){
  const points=[],colors=[],indices=[],c=new T.Color()
  function patch(n,m,sample){
   const first=points.length/3
   for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
    const [x,y,z,tint,light=1]=sample(i/n,j/m)
    points.push(x,y,z)
    c.setHex(tint).multiplyScalar(light)
    colors.push(c.r,c.g,c.b)
    if(i<n&&j<m){
     const a=first+i*(m+1)+j,b=a+m+1
     indices.push(a,b,a+1,a+1,b,b+1)
    }
   }
  }
  function oval(x,y,z,w,h,d,tint){
   patch(16,24,(u,v)=>{
    const p=PI*(u-.5),a=2*PI*v,r=cos(p)
    return [x+w*r*sin(a),y+h*r*cos(a),z+d*sin(p),
     typeof tint==='function'?tint(r*cos(a),sin(p)):tint]
   })
  }
  draw(patch,oval)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices);g.computeVertexNormals()
  const mesh=new T.Mesh(g,plumage)
  parent.add(mesh)
  return mesh
 }
 surface(body,(patch,oval)=>{
  oval(0,0,.044,.072,.079,.151,(y,z)=>y<-.35?(z<-.42?0xb41249:ivory):0x006957)
  // Staggered rows of iridescent feathers wrap around the mantle.
  const greens=[0x00c5ad,0x00bf94,0x10bc80,0x44bd68,0x6fbc4a,0x4bac59,0x0caa78,0x009388]
  greens.forEach((color,i)=>{
   for(let j=-5;j<=5;j++)patch(6,6,(u,v)=>{
    const edge=2*v-1
    const a=(j+.5*(i%2))*.292+edge*.21*Math.sqrt(1-u**4)
    const p=-.85+i*.265+u*.48-.24*a*a+.035*sin(17*j+i),r=cos(p)*(1.04+.085*sin(u*2.7)-.048*edge*edge)
    return [.072*r*sin(a),.079*r*cos(a),.044+.151*sin(p),color,
     .52+.86*u+.22*cos(31*i+7*j)-.33*edge*edge]
   })
  })
 })
 head.position.set(0,.081,-.052)
 surface(head,(patch,oval)=>{
  oval(0,0,0,.066,.065,.071,(y,z)=>y>.32?0x00bfa7:y<-.36&&z<.13?0xed174f:y<-.25?ivory:0x004349)
  oval(0,-.038,-.024,.054,.049,.049,0xd70b48)
  for(const s of [-1,1]){
   oval(s*.058,.003,.022,.007,.009,.023,ivory)
   oval(s*.060,.006,-.018,.011,.015,.015,ink)
   oval(s*.069,.011,-.022,.003,.004,.004,ivory)
  }
  // Long needle bill with a slightly curved tip.
  patch(12,10,(u,v)=>{
   const r=.011*(1-.96*u**.7)
   return [r*sin(2*PI*v),-.006-.021*u*u+r*cos(2*PI*v),-.056-.203*u,ink]
  })
 })
 tail.position.z=.136
 surface(tail,patch=>{
  for(let i=-4;i<=4;i++)patch(10,6,(u,v)=>{
   const k=i/4,a=v*2-1,w=.016*(1-.98*u**9)
   return [k*(.024+.073*u)+w*a,.007-.011*k*k-.004*a*a,
    u*(.182+.056*k*k),u>.88&&Math.abs(i)>2?ivory:u<.52?0x007f78:0x162956,
    1.1-.58*a*a+.2*cos(i*18)]
  })
 })
 const wings=[]
 const blur=plumage.clone()
 blur.transparent=true;blur.opacity=.12;blur.depthWrite=false
 for(const s of [-1,1]){
  const joint=new T.Group()
  joint.position.set(.043*s,.047,-.01)
  joint.scale.x=s
  model.add(joint)
  const wing=surface(joint,patch=>{
   // Narrow primaries fan back from a short arm into a pointed tip.
   for(let i=0;i<15;i++)patch(12,6,(u,v)=>{
    const a=v*2-1,k=(i+a*.64+.6)/15.2
    const span=u*(1-.018*a*a*u**6)
    const x=(.064+.35*sin(PI*k*.5))*span+.036*k*(1-span)
    const z=(.12+.034*sin(PI*k)-.088*k**2)*span-.044*sin(PI*span)-.018*k
    return [x,.024*sin(PI*span)+.009*k-.002*a*a,z,
     u<.32?0x157e72:i===14?0x8baf96:u>.98?0xc7ad8c:0x59617a,
     .74+.52*u-.33*a*a+.12*cos(i*12)]
   })
  })
  // Sample the previous fraction of a stroke for a soft trailing edge.
  const stroke=[wing]
  for(let i=1;i<=4;i++){
   const trace=new T.Mesh(wing.geometry,blur)
   trace.userData.gpu=true
   joint.add(trace)
   stroke.push(trace)
  }
  wings.push(stroke)
 }
 let phase=0,lastTime=0
 function update(t,forward,bank,preview){
  // Keep at least twelve poses per beat, even on a slow frame or when
  // returning from first person. Only the wings slow down, never flight.
  const dt=Math.max(0,t-lastTime)
  lastTime=t
  const rate=2*PI*(5+.25*sin(t*3))
  phase=(phase+Math.min(PI/6,dt*rate))%(2*PI)
  body.rotation.x=.91-.64*forward+.025*sin(t*4)
  tail.rotation.x=.12+.11*sin(t*5)
  tail.scale.x=1-.34*forward
  head.rotation.y=.46*sin(1.9*t)+bank*.9
  head.rotation.x=.055*sin(t*3.6)
  model.position.y+=.008*sin(t*4.4)
  model.rotation.z=-bank
  if(preview)model.rotation.y+=1.04+.18*sin(t*1.35)
  for(const stroke of wings)for(let i=0;i<stroke.length;i++){
   const angle=phase-.075*i
   // Let the feather pitch follow the change of sweep through each reversal.
   stroke[i].rotation.set(.51+.32*cos(angle-.28),-.12-.46*cos(angle),.26+.5*sin(angle),'ZXY')
  }
 }
 return {model,update}
}
