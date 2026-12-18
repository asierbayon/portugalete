// Run with node tools/check-trees.mjs
import assert from 'node:assert/strict'
import {Scene,InstancedMesh,MeshLambertMaterial,Matrix4} from '../dist/three.js'
import {canopy,trunk,leafClusters} from '../dist/foliage.js'

function check(geometry){
  for(const {array} of Object.values(geometry.attributes))assert.ok(array.every(Number.isFinite))
  geometry.computeBoundingSphere()
  assert.ok(geometry.boundingSphere.radius>0)
}
check(trunk())
check(canopy(1,1))
const scene=new Scene()
const core=new InstancedMesh(canopy(.5),new MeshLambertMaterial(),1)
check(core.geometry)
core.setMatrixAt(0,new Matrix4().makeTranslation(8,4,2))
const brush={fillRect(){},beginPath(){},ellipse(){},fill(){}}
globalThis.document={createElement:()=>({getContext:()=>brush})}
leafClusters(scene,core,.5)
const leaves=scene.getObjectByName('Leaf clusters')
check(leaves.geometry)
assert.equal(leaves.instanceMatrix,core.instanceMatrix)
assert.equal(leaves.count,core.count)
console.log('Geometría de los árboles y alineación de las hojas verificadas.')
