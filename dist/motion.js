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
  onFrame(scene,batch(scene,name,draw,true))
}
export function fixedParts(scene,name,draw){
  batch(scene,name,(_,parts)=>draw(parts),false)(0)
}
// Initialise even distant batches before the software renderer inventories
// the scene. The caller updates only the neighbourhoods in the current view.
export function viewParts(scene,name,draw){
  const update=batch(scene,name,draw,true)
  update(0)
  return update
}
function batch(scene,name,draw,moving){
  const groups=new Map(),pose=new T.Object3D(),base=new T.Matrix4()
  const cube=new T.BoxGeometry(),disk=new T.CylinderGeometry(.5,.5,1,10)
  const color=new T.Color(),material=new T.MeshLambertMaterial({flatShading:true})
  function place(x,y,z,yaw=0,pitch=0,scale=1,parent){
    pose.rotation.set(pitch,yaw,0,'YXZ')
    base.makeRotationFromEuler(pose.rotation).scale(pose.scale.setScalar(scale)).setPosition(x,y,z)
    if(parent)base.premultiply(parent.matrix)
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
  return (t,visible)=>{
    if(visible===false){
      for(const {mesh} of groups.values())mesh.visible=false
      return
    }
    draw(t,parts)
    for(const [g,group] of groups){
      if(!group.mesh){
        const mesh=group.mesh=new T.InstancedMesh(g,material,group.items.length)
        mesh.name=name
        mesh.userData.cullSmallParts=!moving&&(g===cube||g===disk)
        if(moving)movable(mesh).instanceMatrix.setUsage(T.DynamicDrawUsage)
        else mesh.castShadow=mesh.receiveShadow=true
        group.items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,color.setHex(c))})
        group.items=null
        scene.add(mesh)
      }else{
        if(visible)group.mesh.visible=true
        group.index=0
        group.mesh.instanceMatrix.needsUpdate=true
      }
      group.mesh.computeBoundingSphere()
    }
  }
}

// A return journey with a short stop at each end. Integrate a trapezoidal
// speed profile so wheels and footsteps can follow distance, even on braking.
export function shuttle(time,length,speed,stop,ramp){
  const travel=length/speed+ramp,half=travel+stop
  const phase=time%(2*half),t=phase%half,back=phase>=half
  const remaining=Math.max(0,travel-t)
  const distance=t<ramp?speed*t*t/(2*ramp):remaining<ramp?
    length-speed*remaining*remaining/(2*ramp):speed*(t-ramp/2)
  const u=Math.max(0,(t-travel)/stop)
  return {distance:back?length-distance:distance,
    travelled:Math.floor(time/half)*length+distance,
    pace:Math.min(1,t/ramp,remaining/ramp),
    turn:Math.PI*((back?1:0)+u*u*(3-2*u))}
}

// Register once, then update the same footprint used by flight avoidance.
export function movingObstacle(register,width,length){
  let move,registered=false
  return (x,z,top,yaw=0)=>{
    if(!registered){
      move=register(x,z,width,length,top,yaw)
      registered=true
    }else if(typeof move==='function')move(x,z,top,yaw)
  }
}

// Articulate a contiguous run of triangles in a coloured, non-indexed mesh.
// Always start from the rest pose so repeated frames cannot accumulate drift.
export function hinge(positions,start,pivot,axis){
  const rest=new Float32Array(positions.slice(start))
  const center=new T.Vector3(...pivot),direction=new T.Vector3(...axis).normalize()
  const rotation=new T.Quaternion(),v=new T.Vector3()
  return (attribute,angle)=>{
    rotation.setFromAxisAngle(direction,angle)
    for(let k=0;k<rest.length;k+=3){
      v.fromArray(rest,k).sub(center).applyQuaternion(rotation).add(center)
      v.toArray(attribute.array,start+k)
    }
    attribute.needsUpdate=true
  }
}
