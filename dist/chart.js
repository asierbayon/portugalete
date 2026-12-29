// The outer coastline has islands, creeks and a river mouth. Sample the
// same triangles as the landing gull instead of extrapolating the two banks.
// Each 512 m square costs 16 KiB, and only the nearest tiles are retained.
export function coastalChart(ground,scene){
 // Reuse the walkable faces, including jetties and the deck over the river.
 // Project once at startup. Each tile only rasterises nearby districts.
 const layers=[]
 for(const m of scene.children){
  if(!m.userData.walkway||!/^(Getxo|Arriluze|Ereaga|Algorta|Sestao|Zierbena|Muskiz|Barakaldo|Bilbao|Erandio|Leioa|Deusto|Lutxana|Begoña) •/.test(m.name))continue
  const p=m.geometry.attributes.position.array
  const path=new Path2D()
  for(let i=0;i<p.length;i+=9){
   path.moveTo(p[i],p[i+2])
   path.lineTo(p[i+3],p[i+5])
   path.lineTo(p[i+6],p[i+8])
   path.closePath()
  }
  m.geometry.computeBoundingBox()
  layers.push({path,...m.geometry.boundingBox})
 }
 const cache=new Map(),size=64,step=8,span=size*step
 function tile(x,z){
  const key=x+','+z
  if(cache.has(key))return cache.get(key)
  const sheet=document.createElement('canvas')
  sheet.width=sheet.height=size
  const ctx=sheet.getContext('2d')
  ctx.fillStyle='#1a5361';ctx.fillRect(0,0,size,size)
  ctx.fillStyle='#9da983'
  for(let j=0;j<size;j++){
   let start=-1
   for(let i=0;i<=size;i++){
    if(i<size&&ground(x+(i+.5)*step,z+(j+.5)*step)>.04){
     if(start===-1)start=i
    }else if(start!==-1){
     ctx.fillRect(start,j,i-start,1);start=-1
    }
   }
  }
  ctx.setTransform(1/step,0,0,1/step,-x/step,-z/step)
  ctx.fillStyle='#ddce9e'
  for(const {path,min,max} of layers){
   if(min.x<x+span&&min.z<z+span&&max.x>x&&max.z>z)ctx.fill(path)
  }
  if(cache.size>=48)cache.delete(cache.keys().next().value)
  cache.set(key,sheet)
  return sheet
 }
 return (ctx,pos)=>{
  for(let z=Math.floor((pos.z-620)/span)*span;z<pos.z+620;z+=span)
   for(let x=Math.floor((pos.x-620)/span)*span;x<pos.x+620;x+=span)
    ctx.drawImage(tile(x,z),x,z,span,span)
 }
}
