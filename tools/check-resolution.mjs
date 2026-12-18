import assert from 'node:assert/strict'
import {PerspectiveCamera} from '../dist/three.js'
import {trackMotion,flightScale,sceneRatio} from '../dist/resolution.js'

const camera=new PerspectiveCamera(),moving=trackMotion(camera)
assert.equal(moving(0),false)
camera.rotateY(.01)
camera.updateMatrixWorld()
assert.ok(moving(1))
assert.ok(moving(1.3))
camera.zoom=2
assert.ok(moving(1.5))
assert.equal(moving(2),false)
camera.position.z=40
camera.updateMatrixWorld()
assert.ok(moving(3))

const adapt=flightScale()
for(let i=0;i<720;i++)assert.equal(adapt(i%10===0?.125:.016,true),1)
function sample(dt){
 let scale
 for(let i=0;i<36;i++)scale=adapt(dt,true)
 return scale
}
assert.equal(sample(.055),.9)
assert.equal(sample(.055),.8)
assert.equal(sample(.055),.8)
assert.equal(sample(.033),.8)
assert.equal(sample(.075),2/3)
assert.equal(sample(.019),.8)
assert.equal(sample(.019),.9)
assert.equal(sample(.019),1)
assert.equal(sample(.06),.9)
assert.equal(adapt(.06,false),1)

assert.equal(sceneRatio(1440,900,1),1.5)
assert.equal(sceneRatio(390,844,3),2)
for(const [w,h] of [[1440,900],[1920,1080],[3840,2160]]){
 const ratio=sceneRatio(w,h,2)
 assert.ok(Math.floor(w*ratio)*Math.floor(h*ratio)<=4000000)
}
console.log('Resolución en vuelo y en reposo verificada.')
