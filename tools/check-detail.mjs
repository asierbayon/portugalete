import assert from 'node:assert/strict'
import {Color,Matrix4,PerspectiveCamera,Scene} from '../dist/three.js'
import {mobileDetail,districtDetail} from '../dist/detail.js'
import {fixedParts,movingParts} from '../dist/motion.js'

const scene=new Scene(),camera=new PerspectiveCamera(90,1,.36,24000)
function rails({b}){
  b(0,0,-120,.13,1,.13,0xff0000)
  b(0,0,-20,.13,1,.13,0x00ff00)
  b(0,0,-300,.08,10,.08,0x0000ff)
}
fixedParts(scene,'Quay',rails)
movingParts(scene,'Ship',(_,parts)=>rails(parts))
const [quay,ship]=scene.children
const detail=mobileDetail(scene)
const matrix=new Matrix4(),color=new Color()
function visible(z,zoom=1){
  camera.position.z=z
  camera.zoom=zoom
  camera.updateProjectionMatrix()
  detail(camera,1000)
  assert.equal(ship.count,3)
  return Array.from({length:quay.count},(_,i)=>{
    quay.getMatrixAt(i,matrix)
    quay.getColorAt(i,color)
    return [matrix.elements[14],color.getHex()]
  }).sort(([a],[b])=>a-b)
}

// At a focal length of 500 px the short posts resolve at 100 m.
// Keep the long rail and do not change the cached shadow silhouette.
const two=[[-300,0x0000ff],[-20,0x00ff00]]
const all=[two[0],[-120,0xff0000],two[1]]
assert.deepEqual(visible(0),two)
quay.onBeforeShadow()
assert.equal(quay.count,3)
quay.onAfterShadow()
assert.equal(quay.count,2)
assert.deepEqual(visible(-15),two)
assert.deepEqual(visible(-25),all)
assert.deepEqual(visible(-15),all)
assert.deepEqual(visible(0),two)
assert.deepEqual(visible(0,2),all)
assert.deepEqual(visible(1500),[])
assert.deepEqual(visible(0),two)
assert.deepEqual(visible(-120),all)
assert.deepEqual(visible(-145),[two[0],all[1]])

// A batch can straddle the haze. Keep both ends until the entire volume
// is distant, then restore it on a direct jump back into town.
const cull=districtDetail(scene)
camera.position.z=3900
cull(camera)
assert.equal(quay.visible,true)
camera.position.z=6000
cull(camera)
assert.equal(quay.visible,false)
assert.equal(ship.visible,true)
camera.position.z=0
cull(camera)
assert.equal(quay.visible,true)
console.log('Detalle móvil, zoom, sombras y estabilidad de las instancias verificados.')
