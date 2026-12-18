import {wind} from './weather.js'
import * as T from './three.js'

// A shared, ragged density profile. Rotate it as each parcel expands so
// the plume breaks into eddies without generating noise on every frame.
function densityMap(){
  const pixels=new Uint8Array(128*128)
  let seed=1900
  const grid=Float32Array.from({length:64*64},()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296))
  function noise(x,y){
    const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,k=i+j*64
    return (grid[k]*(1-u)+grid[k+1]*u)*(1-v)+(grid[k+64]*(1-u)+grid[k+65]*u)*v
  }
  for(let i=0;i<pixels.length;i++){
    const x=(i%128)/128,y=(i>>7)/128
    const n=.58*noise(x*6,y*6)+.28*noise(x*15,y*15)+.14*noise(x*44,y*44)
    const edge=Math.max(0,1-4*((x-.5)**2+(y-.5)**2))
    pixels[i]=255*Math.min(1,edge*edge*n*1.95)
  }
  const map=new T.DataTexture(pixels,128,128,T.RedFormat)
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter
  map.generateMipmaps=true;map.needsUpdate=true
  return map
}

export function smoke(scene,sources){
  const count=sources.reduce((n,s)=>n+(s.ship?32:18),0)
  const geo=new T.InstancedBufferGeometry().copy(new T.PlaneGeometry())
  geo.instanceCount=count
  const parcel=new T.InstancedBufferAttribute(new Float32Array(count*4),4).setUsage(T.DynamicDrawUsage)
  const look=new T.InstancedBufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
  geo.setAttribute('parcel',parcel);geo.setAttribute('look',look)
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:{density:{value:densityMap()}},
    vertexShader:`
      attribute vec4 parcel;
      attribute vec3 look;
      varying vec2 tex;
      varying vec2 tint;
      void main(){
        vec4 p=viewMatrix*vec4(parcel.xyz,1.);
        float c=cos(look.x),s=sin(look.x);
        p.xy+=mat2(c,s,-s,c)*position.xy*parcel.w;
        tex=uv;
        float fade=smoothstep(.5,parcel.w*.6+1.,-p.z)*(1.-smoothstep(190.,680.,-p.z));
        tint=vec2(look.y,look.z*fade);
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      uniform sampler2D density;
      varying vec2 tex;
      varying vec2 tint;
      void main(){
        float a=texture2D(density,tex).r*tint.y;
        vec3 soot=mix(vec3(.048,.045,.042),vec3(.48,.45,.41),tint.x);
        gl_FragColor=vec4(soot,a);
      }`
  })
  const mesh=new T.Mesh(geo,material)
  mesh.name='Chimney smoke'
  mesh.frustumCulled=false;mesh.userData.gpu=true
  scene.add(mesh)
  return t=>{
    let i=0
    for(const {x,y,z,scale,ship,strength=1,phase=x*.73+z*.39} of sources){
      const n=ship?32:18
      for(let j=0;j<n;j++,i++){
        const u=(t/(ship?13:7)+j/n+Math.abs(phase))%1
        const a=phase+j*2.4+t*.61
        const drift=(ship?30:12)*u*u+wind(t)*u*.73
        const height=(ship?18:9)*u*(1.3-.38*u)
        const spread=u*scale
        const size=scale*((ship?3.4:1.18)+(ship?22:10)*u)*(.96+.13*Math.sin(a))
        parcel.setXYZW(i,x+drift+spread*2*Math.sin(a),
          y+height*scale+spread*Math.sin(a*1.6),z+.3*drift+spread*2*Math.cos(a),size)
        const alpha=strength*(ship?.41:.27)*(1-u)**1.8*Math.min(1,u*n)
        look.setXYZ(i,a*.49,ship?.08+.65*u:.52+.43*u,alpha)
      }
    }
    parcel.needsUpdate=look.needsUpdate=true
  }
}
