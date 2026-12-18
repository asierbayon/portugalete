// Stay responsive while panning or zooming at zero speed. Give short gaps
// between input events a grace period before restoring the still view.
export function trackMotion(camera){
 const previous=camera.matrixWorld.clone()
 let zoom=camera.zoom,lastChange=-Infinity
 return time=>{
  if(!previous.equals(camera.matrixWorld)||zoom!==camera.zoom){
   previous.copy(camera.matrixWorld)
   zoom=camera.zoom
   lastChange=time
  }
  return time-lastChange<.4
 }
}

// Measure recent frame times only. Slow frames from unrelated parts of the
// flight must not accumulate, and a faster stretch can recover lost detail.
export function flightScale(){
 let level=0,count=0,total=0
 return (dt,moving)=>{
  if(!moving){
   level=count=total=0
  }else{
   total+=Math.min(dt,.08)
   if(++count===36){
    if(total>count*.044&&level<2)level++
    else if(total>count*.06&&level===2)level++
    else if(total<count*.028&&level>0)level--
    count=total=0
   }
  }
  return level===3?2/3:1-level*.1
 }
}

// Sample thin railings, rooflines and windows above CSS resolution even on
// 1× displays. Bound the multisampled colour and depth buffers on large screens.
export function sceneRatio(width,height,dpr){
 return Math.min(2,Math.max(1.5,dpr),Math.sqrt(4000000/(width*height)))
}
