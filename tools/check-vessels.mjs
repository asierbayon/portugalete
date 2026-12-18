import {tide} from "../dist/weather.js"
import {fishing} from '../dist/fishing.js'
import {animate} from '../dist/motion.js'
import assert from 'node:assert/strict'
import {Scene,Vector3} from '../dist/three.js'
import {bank,ground} from '../dist/terrain.js'
import {harbour} from '../dist/harbour.js'
const scene=new Scene()
const update=harbour(scene,ground,()=>{})
fishing(scene,ground,()=>{})
const boats=scene.children.filter(m=>m.name==='Arrantzaleak')
assert.equal(boats.length,5)
const crew=boats.map(o=>o.geometry.attributes.position.array.slice())
// In boat space the stern hand rises above the cap, sweeps sideways,
// then returns to the line. Seeking back must restore the lighting too.
const {position,normal}=boats[0].geometry.attributes
const originalNormals=normal.array.slice()
function raisedHand(t){
  animate(scene,t)
  const [{start,count}]=position.updateRanges
  const hand=new Vector3()
  for(let i=start;i<start+count;i+=3){
    const x=position.array[i],y=position.array[i+1],z=position.array[i+2]
    if(z<0&&y>hand.y)hand.set(x,y,z)
  }
  return hand
}
const out=raisedHand(1.56),back=raisedHand(1.92)
assert.ok(out.y>2.3&&back.y>2.3&&out.distanceTo(back)>.2)
assert.ok(raisedHand(4.2).y<2.25)
assert.notDeepEqual(normal.array,originalNormals)
assert.deepEqual(raisedHand(1.56),out)
// The float rides the water independently of hull roll, dips on a bite
// and resurfaces as the fisherman lifts the tip of the cane.
function tackle(t){
  animate(scene,t)
  const [{start,count}]=position.updateRanges
  const point=new Vector3()
  let tip=-Infinity,float=Infinity
  for(let i=start/3;i<(start+count)/3;i++){
    point.fromBufferAttribute(position,i)
    if(point.x<2||point.z<2)continue
    tip=Math.max(tip,point.y)
    float=Math.min(float,point.applyMatrix4(boats[0].matrix).y-tide(t))
  }
  return {tip,float}
}
const waiting=tackle(0),bite=tackle(3.45),strike=tackle(4.35)
assert.ok(bite.tip<waiting.tip-.3&&strike.tip>waiting.tip+.9)
assert.ok(bite.float<waiting.float-.15&&tackle(120).float<waiting.float-.15)
for(const {float} of [waiting,strike,tackle(8),tackle(18),tackle(121)])assert.ok(Math.abs(float+.17)<.035)
assert.deepEqual(tackle(3.45),bite)
animate(scene,0)
assert.deepEqual(normal.array,originalNormals)
const ships=scene.children.filter(m=>m.name==='El Abra • vapor')
const sails=scene.children.filter(m=>m.name==='El Abra • velero')
const skiffs=scene.children.filter(m=>m.name==='El Abra • bote')
assert.deepEqual([ships.length,sails.length,skiffs.length],[3,15,30])
const fleet=[...ships,...sails,...skiffs,...boats]
// Check actual boot soles in the hull frame, including roll, scale and tide.
function checkCrew(name,hulls,count,inside){
  const boxes=scene.children.find(m=>m.name===name&&m.geometry.type==='BoxGeometry')
  assert.ok(boxes?.userData.moving)
  for(const hull of hulls){
    let feet=0
    for(let i=0;i<boxes.count;i++){
      const point=new Vector3().fromArray(boxes.instanceMatrix.array,16*i+12)
      if(inside(hull.worldToLocal(point)))feet++
    }
    assert.equal(feet,2*count,'Falta tripulación en '+hull.name+' '+hull.position.toArray())
  }
}
const initial=fleet.map(o=>o.position.clone())
const eye=o=>new Vector3(0,.83,-2).multiplyScalar(o.scale.x).applyQuaternion(o.quaternion).add(o.position)
const eyes=skiffs.map(eye)
for(let t=1;t<=500;t++){
  update(t)
  animate(scene,t)
  if([1,37,120,237,500].includes(t)){
    checkCrew('El Abra • boteros',skiffs,1,({x,y,z})=>
      Math.abs(x)<.4&&Math.abs(y-.385)<.001&&Math.abs(z)<.65)
    checkCrew('El Abra • marineros',sails,2,({x,y,z})=>
      Math.abs(x)<1.4&&Math.abs(y-1.334)<.001&&Math.abs(z)<4.5)
    checkCrew('El Abra • marineros',ships,5,({x,y,z})=>
      Math.abs(x)<3.8&&Math.min(Math.abs(y-3.434),Math.abs(y-5.994))<.001&&Math.abs(z)<12)
  }
  for(const [i,o] of fleet.entries()){
    const {x,z}=o.position
    if(t===1)assert.ok(o.position.distanceTo(initial[i])>.001)
    if(i>=48){
      if(t===1)assert.notDeepEqual(o.geometry.attributes.position.array,crew[i-48])
      continue
    }
    if(i>=18){
      assert.ok(eye(o).sub(new Vector3(0,tide(t),0)).distanceTo(eyes[i-18])<1e-6)
      continue
    }
    assert.ok(Math.abs(z)>35)
    for(const f of [-1,0,1]){
      const d=f*(i<3?23:6)*o.scale.x
      const u=x+d*Math.sin(o.rotation.y),v=z+d*Math.cos(o.rotation.y)
      assert.ok(u>bank(v,-1)+4&&u<bank(v,1)-4&&Math.abs(u+80)>7,'Costa '+[i,t,u,v])
    }
  }
}
update(0)
animate(scene,0)
boats.forEach((o,i)=>assert.deepEqual(o.geometry.attributes.position.array,crew[i]))
assert.deepEqual(fleet.map(o=>o.position),initial)
console.log('Rumbos, orillas, amarras y paso de la barquilla verificados.')
