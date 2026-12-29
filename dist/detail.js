import {Matrix4,Vector3} from './three.js'

// Keep the visible instances at the front of each static batch. Swapping
// across the boundary leaves the other transforms and their colours intact.
function swap(attribute,i,j){
 const {array,itemSize}=attribute
 for(let k=0,a=i*itemSize,b=j*itemSize;k<itemSize;k++,a++,b++){
  const value=array[a];array[a]=array[b];array[b]=value
 }
}

function batch(mesh){
 const total=mesh.count,leaves=mesh.userData.leafRadius
 // The solid crown must keep every tree, even when no sprays are visible.
 if(leaves){
  mesh.instanceMatrix=mesh.instanceMatrix.clone()
  if(mesh.instanceColor)mesh.instanceColor=mesh.instanceColor.clone()
 }
 if(!mesh.boundingSphere)mesh.computeBoundingSphere()
 const {instanceMatrix,instanceColor}=mesh,m=instanceMatrix.array
 const rangeSq=new Float32Array(total)
 const scale=new Vector3(),matrix=new Matrix4()
 for(let i=0;i<total;i++){
  mesh.getMatrixAt(i,matrix)
  const {x,y,z}=scale.setFromMatrixScale(matrix)
  const length=Math.max(x,y,z),width=x+y+z-length-Math.min(x,y,z)
  // Keep long outlines even if thin. A leaf spray needs a much larger
  // crown than a solid object before the individual leaves resolve.
  const range=leaves?length*2*leaves/12:Math.max(width/.65,length/5)
  rangeSq[i]=range*range
 }
 let count=total
 // A cached shadow must not depend on the zoom at the last map refresh.
 if(mesh.castShadow){
  mesh.onBeforeShadow=()=>{mesh.count=total}
  mesh.onAfterShadow=()=>{mesh.count=count}
 }
 let changed=false
 function exchange(i,j){
  if(i===j)return
  swap(instanceMatrix,i,j)
  if(instanceColor)swap(instanceColor,i,j)
  const r=rangeSq[i];rangeSq[i]=rangeSq[j];rangeSq[j]=r
  changed=true
 }
 function distanceSq(i,{x,y,z}){
  const k=i*16,dx=m[k+12]-x,dy=m[k+13]-y,dz=m[k+14]-z
  return dx*dx+dy*dy+dz*dz
 }
 return (eye,focalSq)=>{
  if(!mesh.visible)return
  const end=count
  // Retire visible parts 10% farther away than the distance at which
  // they return. Recheck the part swapped in from the end of the batch.
  for(let i=0;i<count;){
   if(distanceSq(i,eye)>1.21*rangeSq[i]*focalSq)exchange(i,--count)
   else i++
  }
  for(let i=end;i<total;i++){
   if(distanceSq(i,eye)<rangeSq[i]*focalSq)exchange(i,count++)
  }
  if(changed){
   instanceMatrix.needsUpdate=true
   if(instanceColor)instanceColor.needsUpdate=true
   changed=false
  }
  mesh.count=count
 }
}

export function mobileDetail(scene){
 const batches=scene.children.filter(m=>m.userData.cullSmallParts||m.userData.leafRadius).map(batch)
 const previous=new Vector3()
 let last=0
 return (camera,height)=>{
  // Use the full-resolution lens, independent of transient flight slowdowns.
  const focal=height*.5*camera.projectionMatrix.elements[5]
  if(last===focal&&previous.distanceToSquared(camera.position)<1)return
  previous.copy(camera.position);last=focal
  for(const update of batches)update(previous,focal*focal)
 }
}

// A view along the estuary can include the entire valley in the camera
// frustum. FogExp2(.00059) leaves <0.4% contrast at 4 km. Cull a batch
// only after its nearest possible point has crossed that distance. Keep
// the contour of the hills and every moving object under its own control.
export function districtDetail(scene){
 const bounds=[]
 for(const m of scene.children){
  if(!m.visible||m.userData.moving||!m.frustumCulled)continue
  if(!m.isInstancedMesh&&!m.userData.walkway)continue
  const shape=m.isInstancedMesh?m:m.geometry
  if(!shape.boundingSphere)shape.computeBoundingSphere()
  const {center,radius}=shape.boundingSphere
  const range=radius+4050
  bounds.push({mesh:m,x:center.x,y:center.y,z:center.z,maxSq:range*range})
 }
 const last=new Vector3(Infinity,Infinity,Infinity)
 return ({position:p})=>{
  if(last.distanceToSquared(p)<16)return
  last.copy(p)
  for(const {mesh,x,y,z,maxSq} of bounds){
   const dx=x-p.x,dy=y-p.y,dz=z-p.z
   mesh.visible=dx*dx+dy*dy+dz*dz<maxSq
  }
 }
}
