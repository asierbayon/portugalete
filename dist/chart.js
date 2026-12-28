// The outer coastline has islands, creeks and a river mouth. Sample the
// same triangles as the landing gull instead of extrapolating the two banks.
// Each 512 m square costs 16 KiB, and only the nearest tiles are retained.
export function coastalChart(ground){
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
