import assert from 'node:assert/strict'
import {Scene,Raycaster,Vector3,Matrix4} from '../dist/three.js'
import {harbour} from '../dist/harbour.js'
import {ground} from '../dist/terrain.js'
import {pier} from '../dist/pier.js'
import {animate} from '../dist/motion.js'
import {perchAt} from '../dist/flock.js'

const scene=new Scene(),register=()=>{}
const update=harbour(scene,ground,register)
pier(scene,ground,register)
scene.updateMatrixWorld()
const wall=scene.children.filter(m=>m.name==='Muelle Nuevo • pretil')
const rail=scene.children.filter(m=>m.name==='Muelle de Hierro • barandilla')
const ray=new Raycaster(),down=new Vector3(0,-1,0),east=new Vector3(1,0,0)
function hit(meshes,x,y,z,dir){
  ray.set(new Vector3(x,y,z),dir)
  return ray.intersectObjects(meshes,false)[0]?.point
}
// Clear ferry approach, solid stone on either side, open entrance to the pier.
for(const z of [-9,0,9])assert.equal(hit(wall,-83,3.4,z,east),undefined)
for(const z of [-80,40,120])assert.ok(hit(wall,-80.3,3.4,z,east))
assert.equal(hit(wall,-80,5,-194,down),undefined)
// Check the moving rope against actual masonry, including the shore end
// that crosses the parapet. The coping bridges each opening.
const ropes=scene.getObjectByName('Ría • amarras'),matrix=new Matrix4()
for(const t of [0,60,120,180,240]){
  update(t);animate(scene,t)
  let slots=0
  for(let i=0;i<ropes.count;i++){
    ropes.getMatrixAt(i,matrix)
    const center=new Vector3().setFromMatrixPosition(matrix)
    if(center.x>-80||center.z>163)continue
    slots++
    for(const u of [-.2,0,.2]){
      const {y,z}=new Vector3(0,0,u).applyMatrix4(matrix)
      assert.equal(hit(wall,-80.4,y,z,east),undefined)
      assert.ok(hit(wall,-79.92,4,z,down)?.y>3.7)
    }
  }
  assert.equal(slots,5)
}
// An open middle, with the flat bar and the round handrail on both edges.
for(const x of [-82.58,-77.42]){
  for(const y of [3.61,4.13])assert.ok(hit(rail,x-.3,y,-432.5,east))
  assert.equal(hit(rail,x-.3,3.85,-432.5,east),undefined)
}
for(const [x,z,meshes] of [[-79.92,-150,wall],[-79.92,73,wall],[-82.58,-335,rail],[-77.42,-543,rail],[-76.1,-750,rail]]){
  const p=perchAt(scene.userData.perches,x,5,z)
  assert.ok(p)
  const contact=hit(meshes,p.x,5,p.z,down)
  assert.ok(contact&&Math.abs(contact.y-p.y)<.005)
}
console.log('Pretil, atraques, acceso al puente y posaderos de ambas barandillas verificados.')
