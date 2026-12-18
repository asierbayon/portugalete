import * as T from './three.js'

// All motion uses the flight clock, including the title view and pauses.
const clocks=new WeakMap()
export function onFrame(scene,pose){
  if(!clocks.has(scene))clocks.set(scene,[])
  clocks.get(scene).push(pose)
  pose(0)
}
export function animate(scene,t){
  for(const pose of clocks.get(scene)??[])pose(t)
}

// Shadow maps and the software scenery are baked just once. Keep moving
// geometry out of both caches so it never leaves a second silhouette behind.
export function movable(mesh){
  mesh.userData.moving=true
  mesh.castShadow=false
  mesh.receiveShadow=true
  return mesh
}

// Build one instance buffer per shape. A pose emits the same parts in the
// same order every frame, so only their transforms need to change.
export function movingParts(scene,name,draw){
  const groups=new Map(),pose=new T.Object3D(),base=new T.Matrix4()
  const cube=new T.BoxGeometry(),disk=new T.CylinderGeometry(.5,.5,1,10)
  const color=new T.Color(),material=new T.MeshLambertMaterial({flatShading:true})
  function place(x,y,z,yaw=0,pitch=0,scale=1){
    pose.rotation.set(pitch,yaw,0,'YXZ')
    base.makeRotationFromEuler(pose.rotation).scale(pose.scale.setScalar(scale)).setPosition(x,y,z)
  }
  function add(g,x,y,z,w,h,d,c,yaw=0,roll=0,pitch=0){
    pose.position.set(x,y,z);pose.rotation.set(pitch,yaw,roll,'YXZ')
    pose.scale.set(w,h,d);pose.updateMatrix()
    const m=pose.matrix.premultiply(base)
    if(!groups.has(g))groups.set(g,{items:[],index:0})
    const group=groups.get(g)
    if(group.mesh)group.mesh.setMatrixAt(group.index++,m)
    else group.items.push([m.clone(),c])
  }
  const parts={place,add,b:(...p)=>add(cube,...p),disk}
  onFrame(scene,t=>{
    draw(t,parts)
    for(const [g,group] of groups){
      if(!group.mesh){
        const mesh=group.mesh=movable(new T.InstancedMesh(g,material,group.items.length))
        mesh.name=name
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
        group.items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,color.setHex(c))})
        group.items=null
        scene.add(mesh)
      }else{
        group.index=0
        group.mesh.instanceMatrix.needsUpdate=true
      }
      group.mesh.computeBoundingSphere()
    }
  })
}
