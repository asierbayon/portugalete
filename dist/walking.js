// Town paving sits above the terrain by different amounts along the quay,
// streets and squares. Index its unshared triangles once for foot placement.
export function walkingSurface(paving,ground){
 const p=paving.geometry.attributes.position.array
 const cells=new Map()
 const cell=v=>Math.floor(v/5)
 for(let i=0;i<p.length;i+=9){
  const x0=cell(Math.min(p[i],p[i+3],p[i+6])),x1=cell(Math.max(p[i],p[i+3],p[i+6]))
  const z0=cell(Math.min(p[i+2],p[i+5],p[i+8])),z1=cell(Math.max(p[i+2],p[i+5],p[i+8]))
  for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++){
   const key=x*4096+z
   if(!cells.has(key))cells.set(key,[])
   cells.get(key).push(i)
  }
 }
 return (x,z)=>{
  const terrain=ground(x,z)
  const nearby=cells.get(cell(x)*4096+cell(z))
  if(nearby)for(const i of nearby){
   const dx=x-p[i],dz=z-p[i+2]
   const ax=p[i+3]-p[i],az=p[i+5]-p[i+2],bx=p[i+6]-p[i],bz=p[i+8]-p[i+2]
   const area=ax*bz-az*bx
   if(!area)continue
   const u=(dx*bz-dz*bx)/area,v=(ax*dz-az*dx)/area
   if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)
    return Math.max(terrain,p[i+1]*(1-u-v)+p[i+4]*u+p[i+7]*v)
  }
  return terrain
 }
}
