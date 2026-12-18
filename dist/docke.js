// Oráa's 1888 sketch places the opening halfway along the dividing quay.
// A short bridge carries the footpath over the water between the basins.
import * as T from './three.js'
import {walkway} from './walkway.js'
import {portYaw,portPoint as at,quayLevel} from './santurce-plan.js'
const high=quayLevel+.178,level=high-9*.16
const start=12.3,end=19.5,half=2.15,far=31,run=9*.38
export const dockBridge={start,end,y:level}

export function docke(kit,strip){
  const {scene,place,b,add,rock,cylinder,cutStone,obstacle,finish}=kit
  const ashlar=(x,y,z,w,h,d,c)=>add(rock(w,h,d),x,y,z,w,h,d,c)
  const cream=0xe4ccaa,stone=0xaa8e6c,oak=0x7e4f2c,tar=0x3e3228,iron=0x2f3e3d
  const perches=scene.userData.perches
  const surface=new T.MeshLambertMaterial({map:cutStone.map,color:cream,side:T.DoubleSide})
  const steps=walkway(scene,'El Docke • Escaleras',surface)
  const point=(u,v,h)=>{
    const [x,z]=at(u,v)
    return [x,h,z]
  }
  const block=(u,v,w,d,h,under)=>obstacle(...at(u,v),w,d,h,portYaw,under)
  place(...point(0,0,0),portYaw)
  // Down from the square and up again at the higher outer wall.
  for(const s of [1,-1]){
    const origin=s>0?0:far
    for(let k=0;k<9;k++){
      const h=high-(k+1)*.16,v=origin+s*k*.38,V=v+s*.38
      steps.quad(point(-half,v,h),point(-half,V,h),point(half,V,h),point(half,v,h))
      ashlar(0,h/2-.534,(v+V)/2,half*2,h+1.048,.38,stone)
      b(0,h+.072,v,half*2,.174,.054,cream)
    }
    for(const side of [-1,1]){
      const u=side*(half-.08),mid=origin+s*run/2
      for(let j=0;j<=3;j++)cylinder(u,high+.42-.48*j,origin+s*1.14*j,.078,1.11,iron)
      for(const h of [.43,.94])b(u,high+h-.72,mid,.071,.062,3.73,iron,0,0,s*Math.atan2(1.44,run))
      block(u,mid,.076,run,high+.98)
    }
  }
  steps.finish()
  // Coping and timber fenders. Do not continue the wall under the bridge.
  for(const [lo,hi] of [[run,start],[end,far-run]]){
    strip([lo,hi].map(v=>[...at(-half,v),...at(half,v),level]))
    const length=hi-lo,v=(lo+hi)/2
    for(const side of [-1,1]){
      const u=side*(half-.22)
      ashlar(u,level+.24,v,.49,.64,length+.04,stone)
      b(u,level+.58,v,.6,.126,length+.04,cream)
      block(u,v,.48,length,level+.64)
      b(half*side,.19,v,.147,.86,length,0x514a40)
      for(let j=1.16;j<length;j+=3.02){
        cylinder((half+.11)*side,1.1,lo+j,.235,2.64,tar)
        cylinder((half+.11)*side,2.26,lo+j,.266,.113,iron)
        const [x,z]=at(u,lo+j)
        perches.push({x,z,y:level+.65})
      }
    }
  }
  // Planked crossing. Water remains navigable beneath the girders.
  const length=end-start,mid=(start+end)/2,under=level-.372
  const deck=walkway(scene,'El Docke • Pasarela sobre la bocana',
    new T.MeshLambertMaterial({color:oak,side:T.DoubleSide}))
  deck.quad(point(-half,start,level),point(-half,end,level),point(half,end,level),point(half,start,level))
  deck.finish().userData.underside=under
  block(0,mid,2*half,length,level,under)
  for(let i=0;i<28;i++){
    const v=start+length*(i+.5)/28
    b(0,level-.047,v,half*2+.05,.112,length/28-.012,i%3?oak:0x936441)
    for(const u of [-1.68,1.68])cylinder(u,level+.015,v,.043,.014,iron)
  }
  for(const s of [-1,1]){
    b(1.68*s,level-.231,mid,.23,.28,length,tar)
    for(let i=0;i<=6;i++)cylinder(2*s,level+.45,start+length*i/6,.08,1.02,iron)
    for(const h of [.43,.94])b(2*s,level+h,mid,.07,.072,length,iron)
    block(2*s,mid,.094,length,level+.98,under)
  }
  // The seaward wall turns back to Murrieta. Join each edge to the
  // sloping bank separately, without filling the basin underneath.
  strip([[...at(half,far),...at(half,far+4.27),high],
    [...at(-31,far),...at(-31,far+4.27),high],
    [-657.91,-1215.67,-655.32,-1213.11,high]])
  for(let i=0;i<12;i++){
    const u=.65-3.04*i
    ashlar(u,high+.23,35.06,3.065,.72,.6,stone)
    b(u,high+.61,35.06,3.06,.153,.68,cream)
    block(u,35.06,3.04,.61,high+.71)
    const [x,z]=at(u,35.06)
    perches.push({x,z,y:high+.71})
  }
  finish('El Docke • Barandillas, muros y pasarela')
}
