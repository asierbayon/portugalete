import * as T from './three.js'
import {light} from './weather.js'
import {onFrame} from './motion.js'

// Quay lights. Use a single pool of light on the paving nearest the viewer.
export function lamps(scene,camera){
 const lights=Array.from({length:16},(_,j)=>new T.Vector3(-82.23,7.53,14+(j-9)*22.93))
 lights.push(...(scene.userData.quayLights??[]))
 scene.userData.lamps=lights
 const lamp=new T.PointLight(0xffba62,0,13,1.6)
 scene.add(lamp)
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128
 const g=canvas.getContext('2d'),glow=g.createRadialGradient(64,64,1,64,64,64)
 for(const [r,a] of [[0,1],[.1,.88],[.25,.25],[1,0]])glow.addColorStop(r,'rgba(255,191,94,'+a+')')
 g.fillStyle=glow;g.fillRect(0,0,128,128)
 const paint=new T.SpriteMaterial({map:new T.CanvasTexture(canvas),transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 const sprites=lights.map(p=>{
   const s=new T.Sprite(paint);s.position.copy(p);s.scale.setScalar(4)
   s.userData.gpu=true;scene.add(s);return s
 })
 onFrame(scene,t=>{
   const {dusk}=light(t)
   paint.opacity=dusk
   let close=Infinity
   for(const s of sprites){
     s.visible=dusk>.01
     const distance=camera.position.distanceTo(s.position)
     if(distance<close){close=distance;lamp.position.copy(s.position)}
   }
   lamp.intensity=90*dusk*Math.max(0,Math.min(1,(12-close)/3))
   lamp.position.y-=.55
 })
}
