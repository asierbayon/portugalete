import {minutes,wind} from './weather.js'

// Spatial stereo mix. All cues follow simulation time, even after a pause.
export function soundscape(trains,trams=[]){
 const ac=new AudioContext(),output=ac.createGain()
 output.gain.value=0;output.connect(ac.destination)
 const noise=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate),samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 function source(range,frequency){
   const pan=ac.createStereoPanner(),gain=ac.createGain()
   gain.gain.value=0;gain.connect(pan).connect(output)
   const filter=ac.createBiquadFilter()
   if(frequency){
     const hiss=ac.createBufferSource()
     hiss.buffer=noise;hiss.loop=true;filter.frequency.value=frequency
     hiss.connect(filter).connect(gain);hiss.start(0,Math.random()*3)
   }
   return {gain,filter,at(dx,dz,yaw,volume){
     const d=Math.hypot(dx,dz)
     pan.pan.setTargetAtTime((dx*Math.cos(yaw)+dz*Math.sin(yaw))/(1+d),ac.currentTime,.08)
     gain.gain.setTargetAtTime(volume/(1+(d/range)**2),ac.currentTime,.09)
   }}
 }
 const air=source(1,450),surf=source(26,940),train=source(64),bell=source(175)
 const trolleys=trams.map(()=>source(23))
 const docks=source(24),market=source(20),voices=source(18,475)
 function note(dest,f,h,v,delay=0,end=f,type='sine'){
   const start=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain()
   o.type=type;o.frequency.setValueAtTime(f,start);o.frequency.linearRampToValueAtTime(end,start+h)
   g.gain.setValueAtTime(.00001,start);g.gain.linearRampToValueAtTime(v,start+Math.min(.048,h*.14))
   g.gain.exponentialRampToValueAtTime(.00001,start+h)
   o.connect(g).connect(dest);o.start(start);o.stop(start+h+.01)
 }
 let last=-1,previousZ
 return {enabled:false,
   level(v){
     const active=this.enabled&&v!==null
     output.gain.setTargetAtTime(active?.7:0,ac.currentTime,.042)
     if(active&&ac.state==='suspended')ac.resume()
     if(!active)last=-1
     air.filter.frequency.setTargetAtTime(320+v*26,ac.currentTime,.22)
   },
   update(t,pos,yaw,v,bank){
     if(!this.enabled)return
     const {x,z}=pos
     air.at(0,0,yaw,.055+.005*v+.035*wind(t))
     surf.at(bank-x,0,yaw,.19+.08*Math.sin(t*1.72))
     const santurce=x< -250&&z< -660
     const mx=(santurce?-639:-115)-x,mz=(santurce?-1226:118)-z
     docks.at((santurce?-574:-72)-x,(santurce?-1237:75)-z,yaw,.7)
     market.at(mx,mz,yaw,.33)
     voices.at(mx,mz,yaw,.23+.073*Math.sin(t*4))
     bell.at((santurce?-671:-184)-x,(santurce?-1303:306)-z,yaw,1)
     const engine=trains.find(p=>p.strength>.5)??trains[0]
     const tick=period=>last>=0&&Math.floor(t/period)!==Math.floor(last/period)
     if(engine){
       train.at(engine.x-x,engine.z-z,yaw,.75)
       if(tick(.27)&&Math.abs(previousZ-engine.z)>.04){
         note(train.gain,119,.1,.13,0,61,'triangle')
         note(train.gain,164,.072,.083,.089,89,'triangle')
       }
       if(tick(32))for(const f of [458,596,917])note(train.gain,f,2.1,.049,0,f*.96)
       previousZ=engine.z
     }
     for(const [i,car] of trams.entries()){
       const motor=trolleys[i],dx=car.x-x,dz=car.z-z
       motor.at(dx,dz,yaw,.63)
       if(dx*dx+dz*dz>180**2)continue
       if(car.pace>.21&&tick(.49+i*.015)){
         note(motor.gain,136,.12,.071*car.pace,0,81,'triangle')
         note(motor.gain,114,.13,.054*car.pace,.18,62,'triangle')
       }
       if(car.pace>.2&&tick(17+i*4))for(const delay of [0,.19])
         for(const f of [892,1257,2034])note(motor.gain,f-i*48,.61,.038,delay)
     }
     if(last>=0&&Math.floor(minutes(t)/60)!==Math.floor(minutes(last)/60)){
       const count=Math.floor(minutes(t)/60)%12||12
       for(let i=0;i<count;i++)for(const [f,v] of [[264,.078],[528,.055],[633,.022],[1070,.016]])
         note(bell.gain,santurce?f*1.125:f,2.8,v,i*.89)
     }
     if(tick(4.6))note(docks.gain,175,.72,.063,0,410,'triangle')
     if(tick(.37)){
       const f=126+51*Math.sin(t*3)
       for(const k of [1,2,3,5])note(market.gain,k*f,.32,.04/k,0,k*f*(1+.26*Math.sin(t*19)),'triangle')
     }
     last=t
   },
   chime(){if(this.enabled)[523,659,784].forEach((f,i)=>note(output,f,.68,.064,i*.14))}
 }
}
