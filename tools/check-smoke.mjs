// Run with node tools/check-smoke.mjs
import assert from 'node:assert/strict'
import {Scene} from '../dist/three.js'
import {harbour} from '../dist/harbour.js'
import {ground} from '../dist/terrain.js'

const scene=new Scene()
const home={x:-132,y:21,z:71,scale:1}
const tick=harbour(scene,ground,()=>{},[home])
const {parcel,look}=scene.getObjectByName('Chimney smoke').geometry.attributes
const funnels=[[26,-112,-.124,1],[-48,232,Math.PI-.08,.78],[43,-420,Math.PI-.32,1.25]]
const vents=[home,...funnels.map(([x,z,a,s])=>({x:x+s*Math.sin(a),y:12.46*s,z:z+s*Math.cos(a)}))]
tick(0)
const initial=parcel.array.slice()
for(let i=1;i<=100;i++){
  tick(i*.31)
  assert.ok(parcel.array.every(Number.isFinite))
  assert.ok(look.array.every(Number.isFinite))
  for(const mouth of vents){
    let nearest=Infinity
    for(let k=0;k<parcel.count;k++){
      const opacity=look.getZ(k)
      assert.ok(opacity>=0&&opacity<=1&&parcel.getW(k)>0)
      if(opacity>.04)nearest=Math.min(nearest,Math.hypot(parcel.getX(k)-mouth.x,parcel.getY(k)-mouth.y,parcel.getZ(k)-mouth.z))
    }
    assert.ok(nearest<1.4,'Humo separado de la chimenea en '+JSON.stringify(mouth))
  }
}
assert.notDeepEqual(parcel.array,initial)
tick(0)
assert.deepEqual(parcel.array,initial)
console.log('Origen, límites y repetibilidad del humo verificados.')
