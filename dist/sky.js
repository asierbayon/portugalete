import {tide,wash,light} from './weather.js'
import * as T from './three.js'
import {flightScale,sceneRatio} from './resolution.js'
import {mobileDetail} from './detail.js'
import {ground} from './terrain.js'
const vtx=`
varying vec3 wp;
void main(){
 vec4 w=modelMatrix*vec4(position,1.);
 wp=w.xyz;
 gl_Position=projectionMatrix*viewMatrix*w;
}`
const noise=`
float hash(vec2 p){vec3 p3=fract(vec3(p.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
`
export function sky(scene,camera,canvas,skyPhoto,fallback){
 const mobile=matchMedia('(pointer: coarse)').matches
 const detail=mobile?mobileDetail(scene):null
 // Geometry already gets up to 4× MSAA in frame. The canvas only displays
 // a full-screen quad, so a second multisampled buffer would waste memory.
 const renderer=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',alpha:false})
 renderer.debug.onShaderError=fallback
 renderer.setClearColor(0xbddaf2)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 renderer.shadowMap.needsUpdate=true
 const sun=new T.DirectionalLight(0xffddb0,4.2)
 sun.position.set(394,203,715)
 sun.target.position.set(-40,0,15)
 Object.assign(sun.shadow.camera,{left:-450,right:450,top:498,bottom:-498,near:60,far:1500})
 sun.shadow.camera.updateProjectionMatrix()
 sun.castShadow=true
 sun.shadow.normalBias=.15
 sun.shadow.bias=-.00014
 const side=mobile||innerWidth<700?2048:4096
 sun.shadow.mapSize.set(side,side)
 // Shift both ends of the sun vector together. Quantize translation to
 // whole shadow texels in light space, so static masonry stays aligned.
 const ray=sun.position.clone().sub(sun.target.position)
 const forward=new T.Vector3(ray.x,0,ray.z).normalize()
 const right=new T.Vector3(forward.z,0,-forward.x)
 const texelX=900/side, texelZ=996/side*ray.length()/ray.y
 const shift=new T.Vector3()
 function recenterShadow(){
  shift.subVectors(camera.position,sun.target.position)
  if(shift.lengthSq()<300*300)return
  // At the Serantes summit even the ground is 450 m above the quay.
  sun.target.position.y=Math.round(camera.position.y/50)*50
  sun.target.position.addScaledVector(right,Math.round(shift.dot(right)/texelX)*texelX)
  sun.target.position.addScaledVector(forward,Math.round(shift.dot(forward)/texelZ)*texelZ)
  sun.position.copy(sun.target.position).add(ray)
  renderer.shadowMap.needsUpdate=true
 }
 scene.add(sun,sun.target,new T.HemisphereLight(0xe1eaff,0xe4c6af,1.52))
 scene.fog=new T.FogExp2(0xb0c3d2,.00065)
 const rim=new T.DirectionalLight(0xffe9cf,.32)
 rim.position.set(-.37,.36,-.87);scene.add(rim)
 // Compress highlights on pale plaster and the white feathers.
 renderer.toneMapping=T.NeutralToneMapping
 renderer.toneMappingExposure=1.12
 const photo=new T.Texture(skyPhoto)
 photo.wrapS=T.RepeatWrapping;photo.flipY=false;photo.needsUpdate=true
 const u={time:{value:0},photo:{value:photo}}
 const dome=new T.Mesh(new T.SphereGeometry(22400,48,32),new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,vertexShader:vtx,fragmentShader:`
 varying vec3 wp;
 uniform sampler2D photo;
 void main(){
  vec3 d=normalize(wp-cameraPosition);
  vec2 uv=vec2(.6841-atan(d.x,d.z)*.15915494,.5-asin(clamp(d.y,0.,1.))*.31830989);
  // Differentiate through the panorama wrap without sampling the coarsest mip.
  vec2 dx=dFdx(uv),dy=dFdy(uv);
  dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
  vec3 c=textureGrad(photo,uv,dx,dy).rgb*vec3(.81,.81,.823)+vec3(.106,.125,.149);
  c=mix(c,vec3(.882,.863,.843),pow(max(0.,1.-max(0.,d.y)*5.2),2.));
  float s=max(0.,dot(d,normalize(vec3(.62,.29,1.))));
  c+=vec3(1.,.93,.79)*(.19*pow(s,16.)+.68*pow(s,161.)+2.2*pow(s,4100.));
  gl_FragColor=vec4(pow(c,vec3(2.2)),1.);
 }`}))
 // Keep the panorama in both the flight and water reflection passes.
 dome.name='Sky panorama'
 scene.add(dome)
 const mirror=new T.PerspectiveCamera(), rt=new T.WebGLRenderTarget(innerWidth<740?544:1024,640)
 const clipWater=[new T.Plane(new T.Vector3(0,1,0),.025)]
 const mtx=new T.Matrix4(), dir=new T.Vector3()
 const shadowTex={value:null}
 const foam=scene.getObjectByName('Low tide'),spray=scene.getObjectByName('Espuma de Santurce')
 const reflectedAt=new T.Vector3(), reflectedRotation=new T.Quaternion()
 const water=new T.Mesh(new T.PlaneGeometry(43000,43000,32,32).rotateX(-Math.PI/2),new T.ShaderMaterial({
  uniforms:{...u,ref:{value:rt.texture},vp:{value:mtx},shade:shadowTex,shadowVP:{value:sun.shadow.matrix}},vertexShader:vtx,fragmentShader:`
  varying vec3 wp;
  uniform sampler2D ref;
  uniform float time;
  uniform mat4 vp;
  uniform sampler2D shade;
  uniform mat4 shadowVP;
  float shadowAt(vec2 offset,vec3 p){
    vec4 sampleDepth=texture2D(shade,p.xy+offset);
    float depth=dot(sampleDepth,vec4(.99609375,.0038909912,.0000151992,.0000000596));
    return step(depth+.00023,p.z);
  }
  ${noise}
  // Blend unresolved wave octaves toward their mean. Especially at grazing
  // angles one pixel covers several metres of water along the line of sight.
  float wave(vec2 p,vec2 footprint){
    float f=max(footprint.x,footprint.y);
    return mix(noise(p),.5,smoothstep(.36,1.45,f));
  }
  void main(){
   vec3 v=cameraPosition-wp;
   float d=length(v);
   v/=d;
   vec2 p=wp.xz;
   float t=time*.52;
   vec2 span=fwidth(p);
   vec2 A=vec2(.61,1.31),B=vec2(1.66,3.36),C=vec2(3.27,7.21);
   vec2 F=vec2(5.,13.),K=vec2(1.6,.17);
   float a=wave(p*A+t,span*A);
   float b=wave(p*B-vec2(t*.4,t),span*B);
   float c=wave(p*C+vec2(t,-t),span*C);
   float fine=wave(p*F+vec2(-t,t*1.4),span*F);
   float crest=wave(p.yx*K+.7*a-.56*t,span.yx*K);
   float shore=exp(-abs(abs(p.x)-80.)*.18)*step(-195.,p.y)*step(p.y,500.);
   // Trade short ripples for longer swells before the water goes glassy.
   vec2 L=vec2(.25,.46);
   float swell=(wave(p*L+t*.36,span*L)-.5)*smoothstep(.17,1.,max(span.x,span.y));
   float h=(a*.6+b*.3+c*.1)-.5+swell*.58;
   float broad=wave(p*.032+t*.013,span*.032);
   vec3 blue=mix(vec3(.025,.102,.16),vec3(.135,.25,.35),broad*.56+a*.21+.17*crest);
   vec4 q=vp*vec4(wp,1.);
   vec2 uv=q.xy/q.w*.5+.5;
   uv+=vec2(h*.018+(c-.5)*.006,(b-.5)*.018+h*.054+(fine-.5)*.005)*clamp(88./d,.14,1.);
   vec3 reflectColor=pow(max(texture2D(ref,uv).rgb,vec3(0.)),vec3(.4545));
   float fres=pow(1.-clamp(v.y,0.,1.),2.);
   vec3 color=mix(blue,reflectColor,.12+fres*.76);
   vec3 P=(shadowVP*vec4(wp+vec3(h*.5,0.,h),1.)).xyz;
   vec2 off=vec2(.00042,.00024);
   float occlusion=0.;
   if(all(greaterThan(P,vec3(0.)))&&all(lessThan(P,vec3(1.)))){
     occlusion=.25*(shadowAt(off,P)+shadowAt(-off,P)+shadowAt(vec2(-off.x,off.y),P)+shadowAt(vec2(off.x,-off.y),P));
   }
   color*=vec3(1.)-vec3(.22,.17,.11)*occlusion-.1*shore;
   vec3 n=normalize(vec3((b-.5)*.14,1.,(crest-.5)*.22+(fine-.5)*.07+swell*.095));
   float spec=pow(max(dot(reflect(-v,n),normalize(vec3(.62,.29,1.))),0.),220.);
   color+=vec3(1.,.87,.63)*spec*1.15*(1.-occlusion);
   color+=vec3(.034,.045,.055)*(a+b+c-1.5);
   color+=vec3(.29,.31,.31)*smoothstep(.81,.92,a*.47+b*.28+c*.16+fine*.09)*clamp(220./d,0.,1.);
   float foam=abs(abs(wp.x)-80.);
   if(wp.z>-195. && wp.z<500.)color+=.38*(1.-smoothstep(0.,1.2,foam))*(a+b)*.5;
   color=mix(color,vec3(.823,.884,.889),1.-exp(-d*d*.00000048));
   gl_FragColor=vec4(pow(max(color,vec3(0.)),vec3(2.2)),1.);
  }`}))
 water.userData.gpu=true;scene.add(water)
 // Render the valley once to colour and depth, then integrate the sun shafts
 // along the visible ray. All geometry, including rigging, occludes the light.
 const frame=new T.WebGLRenderTarget(2,2,{depthTexture:new T.DepthTexture(2,2),samples:Math.min(4,renderer.capabilities.maxSamples)})
 const gradeScene=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,2)
 ortho.position.z=1
 const projected=new T.Vector3(), raysToWorld=new T.Matrix4()
 // Repeatable wind field shared by all six samples along a sight line.
 let seed=1893
 const field=new T.DataTexture(Uint8Array.from({length:128*128},()=>(
   seed=Math.imul(seed,1664525)+1013904223>>>0)>>>24),128,128,T.RedFormat)
 field.wrapS=field.wrapT=T.RepeatWrapping
 field.magFilter=field.minFilter=T.LinearFilter
 field.needsUpdate=true
 // Match the aerial perspective and ray occlusion ranges to the lens.
 const {near,far}=camera
 const finish=new T.ShaderMaterial({
  defines:mobile?{MOBILE_VIEW:1}:{},
  uniforms:{dusk:{value:0},mist:{value:0},time:u.time,eye:{value:camera.position},raysToWorld:{value:raysToWorld},field:{value:field},
    nearZ:{value:near},focal:{value:1},
    colorImage:{value:frame.texture},depthImage:{value:frame.depthTexture},source:{value:projected},asp:{value:innerWidth/innerHeight}},
  vertexShader:vtx,
  fragmentShader:`
   varying vec3 wp;
   uniform sampler2D colorImage;
   uniform sampler2D depthImage;
   uniform vec3 source;
   uniform float asp,time,dusk,mist;
   uniform float nearZ,focal;
   uniform vec3 eye;
   uniform mat4 raysToWorld;
   uniform sampler2D field;
   // Integrate only as far as the visible surface. The shallow, uneven
   // marine layer thins above rooftops and moves with the funnel smoke.
   float riverFog(vec3 ray,float depth){
    float span=min(540.,length(ray)*depth);
    vec3 stepRay=normalize(ray)*span/6.;
    if(span<6.||min(eye.y,eye.y+6.*stepRay.y)>33.)return 0.;
    vec3 p=eye+stepRay*.5;
    float density=0.;
    for(int i=0;i<6;i++,p+=stepRay){
     vec2 q=p.xz-time*vec2(1.6,.48);
     float bank=texture2D(field,q/9216.).r;
     float wisp=texture2D(field,q/2816.+.37).r;
     float level=3.+15.*bank+5.*wisp;
     density+=(.25+bank*wisp*2.)*(1.-smoothstep(0.,level+10.,abs(p.y)));
    }
    return 1.-exp(-density*span*(.00033+.00065*mist));
   }
   void main(){
    vec2 uv=wp.xy*.5+.5;
    float farZ=${far.toFixed(6)};
    float z=texture2D(depthImage,uv).x;
    float distanceToEye=nearZ*farZ/(farZ-(farZ-nearZ)*z);
    vec3 color=texture2D(colorImage,uv).rgb;
    #ifdef MOBILE_VIEW
     // Four bilinear samples form a 3x3 tent in linear light. Fade it in
     // only where a pixel spans enough ground to alias fine masonry.
     float weight=smoothstep(.09,.36,distanceToEye/focal);
     if(weight>0.){
      vec2 offset=.5/vec2(textureSize(colorImage,0));
      vec3 filtered=texture2D(colorImage,uv+offset).rgb+texture2D(colorImage,uv-offset).rgb
                   +texture2D(colorImage,uv+vec2(offset.x,-offset.y)).rgb
                   +texture2D(colorImage,uv+vec2(-offset.x,offset.y)).rgb;
      color=mix(color,filtered*.25,.72*weight);
     }
    #endif
    vec3 col=pow(max(color,vec3(.00001)),vec3(.454545));
    if(distanceToEye<7.&&texture2D(depthImage,uv+vec2(-.0004,.0013)).x>1.-nearZ/12.){
      col+=max(0.,source.z)*vec3(.38,.26,.13);
    }
    float k=clamp((source.z-.32)*2.,0.,1.);
    vec2 delta=source.xy-uv,angular=delta*vec2(asp,1.);
    float r=dot(angular,angular);
    float scattering=0.;
    if(k>.001&&r<2.2){
      float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))));
      vec2 p=uv+delta*jitter/20.;
      for(int i=0;i<20;i++){
       p+=delta*.05;
       if(p.x>0.&&p.x<1.&&p.y>0.&&p.y<1.){
        scattering+=.05*smoothstep(1.-nearZ/857.,1.-nearZ/24000.,texture2D(depthImage,p).x);
       }
      }
    }
    float rays=(.06+.94*scattering)*(.56/(1.+8.*r)+.5/(1.+125.*r))*k;
    float haze=smoothstep(2.,345.,distanceToEye)*.28*(1.-smoothstep(800.,1600.,distanceToEye));
    vec3 ray=(raysToWorld*vec4(wp.xy,0.,1.)).xyz;
    float fog=riverFog(ray,distanceToEye);
    col=mix(col,mix(vec3(.75,.81,.84),vec3(1.,.91,.78),k/(1.+3.*r)),fog);
    float factor=clamp(rays*(.11+.83*smoothstep(3.,26.,distanceToEye))+haze*max(.2,source.z),0.,.88);
    col=mix(col,vec3(1.13,.968,.79),factor);
    col*=.997-.075*pow(dot(wp.xy,wp.xy)*.55,1.3);
    col*=mix(vec3(1.),vec3(.52,.54,.69),dusk);
    gl_FragColor=vec4(col,1.);
   }`})
 gradeScene.add(new T.Mesh(new T.PlaneGeometry(2,2),finish))
 const sunlight=new T.Vector3(.62,.29,1).normalize(),relative=new T.Vector3(),size=new T.Vector2()
 const adapt=flightScale()
 let scale=1, prev=0, tick=0, fullHeight
 function resize(){
  const ratio=sceneRatio(innerWidth,innerHeight,devicePixelRatio)
  fullHeight=innerHeight*ratio
  renderer.setPixelRatio(ratio*scale)
  renderer.setSize(innerWidth,innerHeight,false)
  renderer.getDrawingBufferSize(size)
  frame.setSize(size.x,size.y)
  finish.uniforms.asp.value=innerWidth/innerHeight
 }
 resize();window.addEventListener('resize',resize)
 return (t,flying)=>{
  const next=adapt(t-prev,flying)
  if(next!==scale){scale=next;resize()}
  if(detail){
   // Above the tallest pylons the space in front of the gull is clear.
   // Spend that depth precision separating roads from the terrain below.
   const {x,y,z}=camera.position
   const clearance=y-ground(x,z)
   const clip=clearance>80?2.5:clearance<70?near:camera.near
   if(camera.near!==clip){
    camera.near=clip
    camera.updateProjectionMatrix()
   }
   finish.uniforms.nearZ.value=clip
   finish.uniforms.focal.value=.5*size.y*camera.projectionMatrix.elements[5]
   detail(camera,fullHeight)
  }
  prev=t;u.time.value=t
  const {mist,dusk}=light(t)
  finish.uniforms.dusk.value=dusk
  finish.uniforms.mist.value=mist
  water.position.y=tide(t)
  clipWater[0].constant=.025-water.position.y
  if(foam){foam.position.y=water.position.y;foam.scale.x=1+wash(t)/6.5}
  // Scale would move the foam tens of metres at this distance from the bridge.
  if(spray){spray.position.y=water.position.y;spray.position.x=-2.18*wash(t)}
  recenterShadow()
  dome.position.copy(camera.position)
  // Reuse reflections between nearby frames only. A field-guide jump,
  // quick camera turn or resize invalidates the old view immediately.
  const moved=reflectedAt.distanceToSquared(camera.position)>1.44 ||
    Math.abs(reflectedRotation.dot(camera.quaternion))<.9994 || camera.aspect!==mirror.aspect || camera.zoom!==mirror.zoom
  if(moved || (!flying?tick%5===0:tick%2===0 || tick<4)){
   reflectedAt.copy(camera.position);reflectedRotation.copy(camera.quaternion)
   mirror.copy(camera);mirror.position.y=2*water.position.y-mirror.position.y;camera.getWorldDirection(dir);dir.y*=-1
   mirror.up.set(0,1,0).applyQuaternion(camera.quaternion);mirror.up.y*=-1
   mirror.lookAt(dir.add(mirror.position));mirror.updateMatrixWorld()
   // Leave a guard band at the borders for wave distortion and camera motion.
   mirror.projectionMatrix.elements[0]*=.91
   mirror.projectionMatrix.elements[5]*=.91
   mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
   mtx.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
   water.visible=false;renderer.setRenderTarget(rt)
   renderer.clippingPlanes=clipWater
   // Foam belongs to the surface itself. Its reflection would appear as
   // a second, moving fringe behind the transparent strip.
   const showFoam=foam?.visible,showSpray=spray?.visible
   if(spray)spray.visible=false
   if(foam)foam.visible=false
   renderer.render(scene,mirror)
   if(foam)foam.visible=showFoam
   if(spray)spray.visible=showSpray
   renderer.clippingPlanes=[]
   shadowTex.value=sun.shadow.map?.texture || null
   renderer.setRenderTarget(null);water.visible=true
  }
  tick++
  raysToWorld.extractRotation(camera.matrixWorld).multiply(camera.projectionMatrixInverse)
  relative.copy(sunlight).transformDirection(camera.matrixWorldInverse)
  projected.copy(sunlight).add(camera.position).project(camera)
  projected.set(.5+.5*projected.x,.5+.5*projected.y,-relative.z)
  renderer.setRenderTarget(frame);renderer.render(scene,camera)
  renderer.setRenderTarget(null);renderer.render(gradeScene,ortho)
 }
}
