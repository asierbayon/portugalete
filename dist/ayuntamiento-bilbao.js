import * as T from './three.js'
import {bankLine,pavement} from './bilbao-quays.js'
import {walkway} from './walkway.js'
import {movingParts} from './motion.js'
import {minutes} from './weather.js'

const {PI,sin,cos,atan2}=Math,half=PI/2,sides=[-1,1]
// Front corners (43.2642037,-2.9238776) and (43.2639816,-2.9232034)
// projected with tools/relief.py. The steps extend towards San Agustín.
// © OpenStreetMap contributors https://www.openstreetmap.org/way/28210378
const X=2539,Z=9687,A=-atan2(51,32),Y=pavement+.035
const at=(u,v)=>[X+u*cos(A)+v*sin(A),Z-u*sin(A)+v*cos(A)]
const [x,z]=at(0,8),[eyeX,eyeZ]=at(-23,74)
export const consistorialPoints=[
  ['Casa Consistorial de Bilbao',x,z,24,
    'En 1892 el Ayuntamiento dejó la ribera de San Antón y se instaló en el solar del convento de San Agustín. Sube entre la Ley y la Justicia. Sobre el balcón de Joaquín Rucoba, ocho columnas por parejas enmarcan tres arcos.',
    [eyeX,16,eyeZ,atan2(x-eyeX,eyeZ-z),-.036],
    'El Ayuntamiento hacia 1900 · Real Academia de Bellas Artes de San Fernando','https://www.academiacolecciones.com/fotografias/inventario.php?id=FOT-02163','ayuntamiento-bilbao']
]

// The Academy's FOT-02163 shows the lamps, steps, figures and open loggia.
// https://www.euskadi.eus/contenidos/h_cultura_y_patrimonio/0000012121_h5_rec_turismo/es_12121/12121-ficha2.html
// https://www.bizkaikoa.bizkaia.eus/detalleContenido.asp?id=25&t=10
// Heights, the back roofs and the extent of the gravel apron are estimates.
export function buildConsistorial(kit){
  const {scene,obstacle,place,offset,add,b,wall,rock,cutStone,tree,cylinder,finish,inlay,glass,H,G}=kit
  const ash=0xc5ac8c,stone=0xe0c8a7,trim=0xf5dfbe,marble=0xffefd7,
    shade=0x9f846c,iron=0x354344,slate=0x4f6169,oak=0x65402d,gold=0xca9749
  const disc=new T.CylinderGeometry(.5,.5,1,24)
  const globe=new T.SphereGeometry(.5,10,7)
  const taper=new T.CylinderGeometry(.3,.5,1,8)
  const cone=new T.ConeGeometry(.5,1,8)
  const perches=scene.userData.perches??=[]
  function perch(u,y,v){const [x,z]=at(u,v);perches.push({x,y:Y+y,z})}
  function body(u,v,w,d,h,under=0){obstacle(...at(u,v),w,d,Y+h,A,under?Y+under:0)}
  function round(u,y,v,w,d,color){add(disc,u,y,v,w,d,w,color,0,0,half)}
  place(X,Y,Z,A)

  // Join the back of the existing 17 m quay. Leave the turning deck,
  // booth and arc lights clear, including the whole approach to the toll.
  const paving=walkway(scene,'Bilbao • Explanada de San Agustín',new T.MeshLambertMaterial({map:cutStone.map,color:0xdfc9a5}))
  const bank=bankLine(1,16)
  const p=([x,z])=>[x,Y,z,x/11,z/11]
  const edge=(i,t)=>bank[i].map((n,j)=>n+t*(bank[i+1][j]-n))
  paving.quad(p(bank[8]),p(edge(8,.42)),p(at(39,26)),p(at(-60,0)))
  paving.quad(p(at(-60,0)),p(at(39,26)),p(at(39,-3)),p(at(-36,-3)))
  paving.finish()
  // The promenade turns with the river below the square. Vary the crowns
  // but keep the space between the two files open along the bend.
  for(const back of [4,13]){
    const line=bankLine(1,back)
    for(let i=-12;i<=5;i++){
      const n=i<0?7:8,t=i<0?1+i/24:i/26
      const [x,z]=line[n].map((v,j)=>v+t*(line[n+1][j]-v))
      place(x,pavement,z,atan2(line[n+1][0]-line[n][0],line[n+1][1]-line[n][1]))
      tree(0,0,0,8.2+1.3*cos(4*i+back))
      obstacle(x,z,.29,.29,pavement+4.4)
      if(back===13&&i%3===0){
        b(-.95,.49,3.8,.56,.11,2.4,oak)
        b(-.68,.78,3.8,.08,.56,2.4,oak)
        for(const s of sides)b(-.95,.22,3.8+s*.91,.46,.45,.12,iron)
      }
    }
  }

  place(X,Y,Z,A)
  add(wall,0,9.3,-15,60,19.1,30,stone)
  add(rock(60,3,30),0,1.3,-15,60.34,3,30.34,ash)
  for(const [h,w,d] of [[.35,.73,.45],[2.67,.65,.3],[7.95,.56,.22],[8.46,1,.34],[14.93,.48,.21],[18.6,1,.3],[18.97,1.4,.33]]){
    b(0,h,-15,60+w,d,30+w,trim)
  }
  body(0,-15,60,30,19.16)
  // Low roof ranges enclosing the two light wells, set behind the parapet.
  for(const s of sides){
    add(H,0,19,s*10-15,11,2.95,61,slate,half)
    add(H,s*25,19,-15,11,2.8,29,slate)
    body(0,s*10-15,60,9,21.9)
    body(s*25,-15,10,30,21.8)
    for(const v of [-10.8,-19.2]){
      b(s*24,21.7,v,1.1,2.7,.98,ash)
      b(s*24,23.05,v,1.32,.22,1.18,trim)
    }
  }
  add(H,0,19,-15,16,3.7,30,slate)
  body(0,-15,16,30,22.7)

  function bay(u,v,rich){
    for(const [y,h,w] of [[1.52,1.34,1.68],[5.29,3.34,1.94],[11.52,4.27,2.04],[16.65,2.27,1.72]]){
      const face=v===0&&y<2?.171:v
      inlay(u,y,face+.037,w+.26,h+.25,shade)
      inlay(u,y,face+.055,w,h,glass)
      b(u,y-h/2-.12,face+.09,w+.49,.18,.33,trim)
      if(!rich||y<2)continue
      for(const s of sides)b(u+s*(w/2+.1),y,v+.07,.18,h+.25,.22,trim)
      b(u,y+h/2+.19,v+.12,w+.54,.25,.41,trim)
      if(y===11.52){
        for(const s of sides)b(u+s*.67,14.18,v+.19,1.47,.18,.44,trim,0,-s*.33)
      }
    }
  }
  for(const s of sides){
    b(s*24.6,9.46,.32,10.8,19.05,1.02,ash)
    b(s*24.6,19.11,.47,11.24,.49,1.62,trim)
    for(let i=0;i<3;i++){
      bay(s*(11.9+2.94*i),0,true)
      bay(s*(21.44+3.16*i),.83,true)
    }
    for(const j of sides){
      const u=s*24.6+j*4.86
      b(u,10.63,.88,.72,15.77,.44,stone)
      for(const h of [3.18,8.45,14.94,18.42])b(u,h,.95,.94,.46,.63,trim)
    }
    for(const h of [2.67,8.46,14.93,18.6])b(s*24.6,h,.88,10.95,.24,.63,trim)
  }
  for(const s of sides){
    offset(s*30,0,-15,s*half)
    for(let i=-3;i<=3;i++)bay(i*4,0,false)
  }
  offset(0,0,-30,PI)
  for(let i=-7;i<=7;i++)bay(i*3.94,0,false)
  offset(0,0,0)

  // Each arcade has an actual semicircular intrados above its piers.
  const shape=new T.Shape()
  shape.moveTo(-.5,0)
  shape.absarc(0,0,.5,PI,0,true)
  shape.lineTo(.5,.68);shape.lineTo(-.5,.68);shape.closePath()
  const spandrel=new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false,curveSegments:8})
  const arch=new T.TorusGeometry(.5,.033,5,20,PI)
  const centers=[-6,0,6]
  for(const [floor,spring,w,v] of [[2.56,5.46,4.18,3.64],[8.8,14.43,4.35,3.36]]){
    const upper=floor>8
    for(const u of centers){
      const height=spring-floor
      add(spandrel,u,spring,v-1,w,w,1,stone)
      add(arch,u,spring,v+.04,w,w,4,trim)
      for(const s of sides)b(u+s*(w/2+.08),floor+height/2,v,.18,height,.26,trim)
      b(u,spring+w/2,v+.16,.43,.58,.28,trim)
      b(u,(floor+spring)/2,.18,w,height,.18,upper?iron:oak)
      round(u,spring,.18,w,.18,iron)
      b(u,floor+height/2,.32,.11,height,.12,iron)
      b(u,spring,.29,w,.14,.12,trim)
      if(upper)inlay(u,floor+height/2,.295,w-.32,height-.21,glass)
      else for(const s of sides)b(u+s*.93,3.87,.31,1.52,2.16,.11,0x825534)
    }
    for(const u of [-9,-3,3,9]){
      const top=spring+.68*w
      b(u,(floor+top)/2,v-.5,6-w,top-floor,1,stone)
      if(!upper){
        body(u,v-.5,6-w,1,8.44)
        for(const h of [2.85,5.42,7.88])b(u,h,v-.35,6.18-w,.31,1.47,trim)
      }else for(const s of sides){
        const k=u+s*.55
        cylinder(k,13.43,3.97,.78,8.3,trim)
        for(const [y,d,h] of [[9.13,1.07,.72],[9.67,.94,.24],[17.04,.97,.56],[17.42,1.12,.24]])cylinder(k,y,3.97,d,h,stone)
      }
    }
  }
  for(const s of sides){
    b(9.62*s,10,1.39,.68,15,2.77,ash)
    body(9.62*s,1.39,.68,2.77,17.5)
  }
  b(0,8.52,2.49,20.54,.57,5.12,trim)
  body(0,2.49,20.54,5.12,19.56,8.23)
  for(const h of [8.98,9.84])b(0,h,4.87,20.32,.18,.34,trim)
  for(let i=-24;i<=24;i++)cylinder(i*.411,9.42,4.87,i%8?.147:.31,.83,stone)
  b(0,18.36,2,20.44,1.78,4.56,ash)
  for(const h of [17.67,19.24,19.62])b(0,h,2,21,.29,5.1,trim)
  for(let i=-2;i<=2;i++){
    round(4.14*i,18.47,4.32,1.37,.23,shade)
    round(4.14*i,18.47,4.49,1.17,.15,trim)
    add(globe,4.14*i,18.59,4.62,.49,.65,.39,stone)
    add(globe,4.14*i,18.22,4.6,.83,.37,.45,stone)
  }

  // Stone steps and the loggia landing use their own walking mesh so
  // the lower square cannot mask the treads in the contact lookup.
  const stairs=walkway(scene,'Bilbao • Escalinata consistorial',new T.MeshLambertMaterial({color:0xf2e5d1}))
  function tread(near,far,h,w){
    const p=(u,v)=>{const [x,z]=at(u,v);return [x,Y+h,z]}
    stairs.quad(p(-w,near),p(-w,far),p(w,far),p(w,near))
    b(0,h/2-.031,(near+far)/2,2*w,h+.058,far-near,stone)
  }
  tread(0,5.7,2.56,9.8)
  for(let i=0;i<16;i++)tread(5.7+i*.4,6.1+i*.4,2.56-.16*i,7.15)
  stairs.finish()
  function figure(u,y,v,s){
    cylinder(u,y+.08,v,1.03,.16,marble)
    add(taper,u,y+.78,v,1.04,1.29,.87,marble)
    add(globe,u,y+1.54,v,.79,1.14,.6,marble)
    add(globe,u+s*.05,y+2.25,v,.47,.59,.49,marble)
    for(const k of sides)add(globe,u+k*.38,y+1.57,v+.11,.29,.93,.34,marble,0,k*.29)
    b(u+s*.41,y+1.48,v+.34,.44,.69,.15,stone,0,-s*.19)
  }
  for(const s of sides){
    const u=s*7.84
    b(u,1.52,7.45,1.4,3.06,5.45,ash)
    b(u,3.12,7.45,1.55,.22,5.53,trim)
    b(u,1.72,10.93,1.57,3.49,1.68,stone)
    b(u,3.53,10.93,1.79,.24,1.92,trim)
    figure(u,3.65,10.93,s)
    body(u,8.23,1.53,7.51,3.22)
    body(u,10.93,1.71,1.8,6.2)
    for(const h of [3.34,3.77,5.84])cylinder(u,h,6.24,.44,.18,iron)
    cylinder(u,4.62,6.24,.17,2.63,iron)
    b(u,5.74,6.24,1.59,.099,.12,iron)
    for(let j=-1;j<=1;j++){
      const h=j?6.31:7.02
      cylinder(u+j*.72,(h+5.52)/2,6.24,.115,h-5.52,iron)
      add(globe,u+j*.72,h,6.24,.58,.65,.58,0xffefcb)
    }
    body(u,6.24,1.48,.46,7.35)
    for(const k of [20.1,29.28]){
      b(k*s,19.66,.48,1.22,.71,1.38,stone)
      figure(k*s,20.01,.48,s)
    }
    perch(s*3,9.93,4.87)
  }

  // The clock is in the stone pediment, below the open metal belfry.
  b(0,20.64,1.5,8,2.02,4.89,stone)
  for(const s of sides)b(s*5.36,20.57,3.67,6.58,.44,1.12,trim,0,-s*.25)
  round(0,21.22,3.86,5.27,1.49,stone)
  round(0,21.22,4.64,3.92,.28,trim)
  round(0,21.22,4.82,3.41,.2,iron)
  round(0,21.22,4.96,3.07,.12,marble)
  for(let i=0;i<12;i++){
    const a=PI*i/6
    b(1.31*sin(a),21.22+1.31*cos(a),5.04,.093,.26,.06,iron,0,-a)
  }
  movingParts(scene,'Bilbao • Reloj del Ayuntamiento',(t,{place,b})=>{
    place(X,Y+21.22,Z,A)
    for(const [period,length] of [[60,1.21],[720,.82]]){
      const a=minutes(t)*2*PI/period
      b(length*sin(a)/2,length*cos(a)/2,5.12+period/11000,.106,length,.078,iron,0,-a)
    }
  })
  b(0,21.4,-1.66,6.14,4.01,5.97,ash)
  for(const [h,d] of [[23.4,6.73],[23.81,6.27],[27.83,6.05],[28.21,6.6]])cylinder(0,h,-1.66,d,.41,slate)
  for(let i=0;i<8;i++){
    const a=(i+.5)*PI/4
    cylinder(2.42*cos(a),25.82,-1.66+2.42*sin(a),.33,4.03,iron)
  }
  add(taper,0,26.29,-1.66,2.05,1.93,2.05,0x916a3e)
  cylinder(0,25.32,-1.66,2.25,.25,gold)
  cylinder(0,27.47,-1.66,.32,.85,iron)
  add(taper,0,29.76,-1.66,6.31,2.93,6.31,slate)
  add(cone,0,32.88,-1.66,3.88,3.48,3.88,iron)
  add(globe,0,34.67,-1.66,.62,.65,.62,gold)
  cylinder(0,35.86,-1.66,.119,2.5,iron)
  body(0,-1.66,6.33,6.33,31.25,18.9)
  body(0,-1.66,2.28,2.28,34.7)
  body(0,-1.66,.13,.13,37.11)
  body(0,3.6,5.15,2.6,23.83,19.15)
  perch(0,37.11,-1.66)
  finish('Bilbao • Casa Consistorial y Campo Volantín')
}
