// A walkable mesh and its contact surface share the same triangles.
// Supply the corners in world coordinates, in order round the quad.
// Paths that turn can specify [x,y,z,u,v] to bend the grain with them.
import * as T from './three.js'
export function walkway(scene,name,material){
  const vertices=[],uv=[]
  function quad(a,b,c,d){
    for(const [x,y,z,u=x/5,v=z/5] of [a,b,c,a,c,d]){
      vertices.push(x,y,z)
      uv.push(u,v)
    }
  }
  function finish(){
    const geometry=new T.BufferGeometry()
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
    geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    geometry.computeVertexNormals()
    const mesh=new T.Mesh(geometry,material)
    mesh.name=name
    mesh.receiveShadow=true
    mesh.userData.walkway=true
    scene.add(mesh)
    return mesh
  }
  return {quad,finish}
}
