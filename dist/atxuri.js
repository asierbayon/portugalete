import * as T from './three.js'
import {walkway} from './walkway.js'
import {bankLine,pavement} from './bilbao-quays.js'
import {fixedParts} from './motion.js'
import {walker} from './people.js'
import {villager} from './market.js'

const {PI,sin,cos,hypot,atan2}=Math,half=PI/2
// The hospital (43.25493,-2.92152) projects to 2098,10620. Fit the
// station to the straight bank towards 43.25361,-2.92167 (2005,10734).
// Keep the hospital on its own street axis. u inland, v upstream.
// https://mapcarta.com/W421657146  https://es.wikipedia.org/wiki/Estación_de_Atxuri
const [[X,Z],[endX,endZ]]=bankLine(1).slice(-2)
const A=atan2(endX-X,endZ-Z),Y=pavement+.023
const point=(u,v)=>[X+u*cos(A)+v*sin(A),Z-u*sin(A)+v*cos(A)]
const wardYaw=1.05
const wardPoint=(u,v)=>[2098+(u-60)*cos(wardYaw)+(v-124)*sin(wardYaw),
  10620-(u-60)*sin(wardYaw)+(v-124)*cos(wardYaw)]
function stop(id,name,u,v,r,text,i,h,j,label,url){
  const at=id==='atxuri'?point:wardPoint
  const [x,z]=at(u,v),[a,b]=at(i,j)
  return [name,x,z,r,text,[a,h,b,atan2(x-a,b-z),atan2(12-h,hypot(x-a,z-b))],label,url,id]
}

export const atxuriPoints=[
  stop('atxuri','Estación de Atxuri',23,104,23,
    'El Central de Vizcaya abrió la línea de Bilbao a Durango en 1882. En 1895 se instaló la marquesina de hierro. Para ayudar a pagarla se subió el precio del billete de andén que compraban quienes venían a despedir a los viajeros.',
    -27,25,61,'La primera terminal · Juanjo Olaizola','https://historiastren.blogspot.com/2014/02/la-estacion-de-atxuri-cumple-su-primer.html'),
  stop('hospital-atxuri','Hospital Civil de Atxuri',56,94,19,
    'Pasa entre las cuatro columnas de la plazuela de los Santos Juanes y asómate al patio. Los tres pabellones se orientaron al mediodía para que entraran el sol y el aire. Aquí se atendía a los enfermos antes del traslado a Basurto en 1908.',
    47,15,54,'El antiguo Hospital Civil · Ayuntamiento de Bilbao (PDF)','https://www.bilbao.eus/bld/bitstream/handle/123456789/37041/52.pdf')
]

export function buildAtxuri(kit){
  const {scene,obstacle,place,offset,b,add,rock,wall,H,G,cylinder,inlay,glass,opening,finish,tree,cutStone}=kit
  const stone=0xb99f80,pale=0xe6cfaa,tile=0xa8583c,oak=0x6d402c,iron=0x344442,black=0x282e2d
  const perches=scene.userData.perches??=[]
  let at=point,angle=A
  const perch=(u,v,h)=>{const [x,z]=at(u,v);perches.push({x,y:Y+h,z})}
  const body=(u,v,w,d,h,under=0)=>obstacle(...at(u,v),w,d,Y+h,angle,under?Y+under:0)
  const ash=(u,y,v,w,h,d,c=stone)=>add(rock(w,h,d),u,y,v,w,h,d,c)
  place(X,Y,Z,A)
  const paving=walkway(scene,'Bilbao • Calle de Atxuri y plazuela de los Santos Juanes',
    new T.MeshLambertMaterial({map:cutStone.map,color:0xc9b499}))
  function p(u,v,h=0){
    const [x,z]=point(u,v)
    return [x,Y+h,z,u/10,v/10]
  }
  paving.quad(p(9,-3),p(5,47),p(46,47),p(22,-3))
  paving.quad(p(5,47),p(5,167),p(78,167),p(78,94))
  paving.quad(p(5,47),p(78,94),p(62,70),p(46,47))
  paving.quad(p(5,167),p(5,231),p(39,231),p(39,167))
  // Passenger platform with a low ramp at the turntable end.
  paving.quad(p(18,77),p(18,82,.31),p(23,82,.31),p(23,77))
  paving.quad(p(18,82,.31),p(18,161,.31),p(23,161,.31),p(23,82,.31))
  paving.quad(p(18,161,.31),p(18,166),p(23,166),p(23,161,.31))
  function street(u,v){
    const [x,z]=wardPoint(u,v)
    return [x,Y+.012,z,x/10,z/10]
  }
  paving.quad(street(40,50),street(40,161),street(82,161),street(82,50))
  paving.quad(street(40,50),street(25,84),street(34,90),street(52,50))
  paving.finish()
  ash(20.5,.15,121.5,5,.3,79,pale)
  for(const s of [-1,1])b(20.5,.12,121.5+s*42,5,.05,5.01,pale,0,0,s*.062)

  // Goicoechea's original gabled centre and low wings, as in the
  // Museo Vasco del Ferrocarril drawings and Errazquín's c.1885 photo.
  // No corner tower. The new terminal opened only on 23 February 1914.
  // https://www.euskadi.eus/web01-a2etxebi/es/contenidos/noticia/nptv_expo_atxuri/es_nota/inauguracion_expo_atxuri.html
  const disc=new T.CylinderGeometry(.5,.5,1,24)
  for(const s of [-1,1]){
    const v=104+s*15
    add(wall,28,2.52,v,10,5.1,14,pale)
    add(H,28,5.07,v,10.66,1.98,14.61,tile)
    body(28,v,10,14,7)
  }
  add(wall,28,5.62,104,10,11.3,16,0xe7be91)
  add(G,28,11.27,104,16.87,2.65,10.82,tile,half)
  body(28,104,10,16,13.92);perch(28,104,13.92)
  for(const s of [-1,1]){
    offset(28,0,104,s*half)
    for(const i of [-3,-2,2,3]){
      inlay(i*5.7,2.53,5.04,2.22,3.54,glass)
      b(i*5.7,4.4,5.11,2.61,.22,.33,stone)
    }
    for(const i of [-1,0,1]){
      const x=5*i
      opening(x,.34,5.09,2.18,4.12,oak)
      inlay(x,7.44,5.06,1.57,2.79,glass)
      b(x,8.94,5.14,1.91,.24,.31,pale)
      inlay(x,10.64,5.08,.97,.72,glass)
    }
    for(const h of [5,9.78,11.3])b(0,h,5.04,16.34,.27,.54,pale)
    b(0,6.03,5.49,5.9,.26,1.12,stone)
    b(0,7.02,6.01,5.85,.09,.08,iron)
    for(let i=-9;i<=9;i++)b(i*.32,6.56,6.01,.055,.92,.05,iron)
  }
  offset(0,0,0)
  // Metre-gauge track, headshunt turntable, water crane and iron shed.
  add(disc,10,.095,60,8.3,.19,8.3,black)
  add(disc,10,.19,60,7.74,.06,7.74,oak)
  b(10,.25,60,1.85,.12,7.78,iron)
  for(const u of [10,16]){
    const start=u===10?64:77
    for(let v=start+.6;v<231;v+=1.2)b(u,.084,v,1.94,.17,.22,oak)
    for(const s of [-1,1]){
      const lo=u===10?56.2:start
      b(u+s*.5,.237,(lo+231)/2,.086,.14,231-lo,iron)
    }
  }
  b(16,.88,77,2.2,.31,.31,oak)
  for(const s of [-1,1])b(16+s*.59,.57,77,.21,.94,.24,iron)
  body(16,77,2.2,.36,1.04)
  cylinder(6.7,2.2,76,.32,4.4,iron)
  cylinder(6.7,.58,76,.57,1.16,black)
  b(8.27,4.26,76,3.46,.25,.25,iron)
  cylinder(9.91,3.91,76,.21,.82,black)
  body(6.7,76,.47,.47,4.45)
  body(8.39,76,3.33,.27,4.41,3.53)
  for(const s of [-1,1]){
    b(13+s*4.5,7.61,132,9.56,.19,66,0x596566,0,-s*.302)
    b(13+s*8.94,6.19,132,.21,.34,66,iron)
  }
  b(13,9.06,132,.3,.25,66.4,iron)
  body(13,132,18,66,9.19,5.91)
  for(const v of [102,132,162])perch(13,v,9.19)
  for(let v=100;v<=164;v+=8){
    b(13,6.08,v,18,.24,.23,iron)
    b(13,7.5,v,.14,2.87,.14,iron)
    for(const s of [-1,1]){
      const x=13+s*8.94
      cylinder(x,3.08,v,.24,6.16,iron)
      cylinder(x,.49,v,.44,.98,stone)
      b(13+s*4.5,7.39,v,9.52,.17,.24,iron,0,-s*.302)
      b(13+s*2.67,7.3,v,5.89,.13,.14,iron,0,s*.42)
      body(x,v,.32,.32,6.16)
    }
  }
  // Two parked wooden coaches leave the landward platform clear.
  for(const v of [123,133]){
    b(10,.97,v,2.27,.33,9.77,black)
    b(10,2.28,v,2.44,2.33,8.9,0x754533)
    b(10,3.53,v,2.72,.23,9.54,0x414341)
    body(10,v,2.5,9.58,3.65)
    for(const s of [-1,1]){
      for(const q of [-1,1])add(disc,10+s*.54,.64,v+q*3,.74,.15,.74,black,0,half)
      offset(10,0,v,s*half)
      for(let i=-3;i<=3;i++)inlay(i*1.21,2.67,1.234,.91,1.06,glass)
      b(0,2.07,1.23,8.9,.09,.08,0xc7994e)
      offset(0,0,0)
    }
  }
  for(const v of [106.5,107.8,130]){
    b(18.86,.58,v,.58,.54,1.04,oak)
    b(18.86,.86,v,.61,.09,1.06,0x966240)
    for(const s of [-1,1])b(18.86,.62,v+s*.33,.63,.61,.068,black)
    b(18.86,.94,v,.09,.11,.22,0xc7994e)
    body(18.86,v,.62,1.06,.99)
  }
  finish('Bilbao • Central de Vizcaya y marquesina de Atxuri')

  // Three south-facing wards and their open courts. The portico faces
  // the town. The proportions, access passage and planting are inferred.
  // https://www.visitbiscay.eus/documents/1369190/1467635/Ruta1_bilbao_ES.pdf#page=7
  // https://www.bizkaia.eus/home2/Archivos/DPTO8/Noticias/PDF/678305201_201811091329426100122_19035.pdf#page=13
  at=wardPoint;angle=wardYaw
  const [wx,wz]=at(0,0)
  place(wx,Y,wz,angle)
  ash(70,7.2,124,10,14.5,60)
  add(H,70,14.45,124,10.87,2.58,61,tile)
  body(70,124,10,60,17.03)
  for(const v of [99,124,149]){
    const entry=v===99
    if(entry){
      for(const u of [48,61]){
        ash(u,2.36,v,8,4.76,10)
        body(u,v,8,10,4.74)
      }
      ash(54.5,9.54,v,21,9.6,10)
    }else ash(54.5,7.15,v,21,14.38,10)
    body(54.5,v,21,10,16.96,entry?4.74:0)
    add(H,54.5,14.34,v,10.91,2.62,21.95,tile,half)
    perch(54.5,v,16.96)
    for(const s of [-1,1]){
      offset(54.5,0,v,s===1?0:PI)
      for(const h of [4.67,9.33,14.27])b(0,h,5.06,21.14,.28,.49,pale)
      for(let i=-2;i<=2;i++)for(const h of [2.51,7.03,11.78]){
        if(entry&&!i&&h<4)continue
        inlay(i*4.04,h,5.055,1.65,2.67,glass)
        b(i*4.04,h-1.38,5.13,2.01,.21,.34,pale)
      }
    }
    offset(44,0,v,-half)
    for(const i of [-1,0,1])for(const h of [2.51,7.03,11.78])inlay(3*i,h,.06,1.45,2.56,glass)
    for(const h of [4.67,9.33,14.27])b(0,h,.04,10.71,.29,.45,pale)
    offset(0,0,0)
  }
  for(const s of [-1,1]){
    offset(70,0,124+s*30,s>0?0:PI)
    for(const h of [4.67,9.33,14.27])b(0,h,.04,10.64,.25,.43,pale)
    for(const x of [-2.7,0,2.7])for(const h of [2.51,7.03,11.78]){
      inlay(x,h,.06,1.51,2.61,glass)
      b(x,h-1.38,.12,1.94,.18,.28,pale)
    }
  }
  offset(70,0,124,half)
  for(let i=-7;i<=7;i++)for(const h of [2.51,7.03,11.78])inlay(i*3.93,h,5.06,1.7,2.69,glass)
  offset(0,0,0)
  for(const i of [-1.5,-.5,.5,1.5]){
    const u=54.5+i*4.91
    cylinder(u,5.16,90.34,1.37,10.42,pale)
    for(const y of [.34,9.98]){
      cylinder(u,y,90.34,1.74,.55,stone)
      b(u,y+.19,90.34,1.8,.29,1.8,pale)
    }
    body(u,90.34,1.48,1.48,10.4)
  }
  ash(54.5,11.28,91.46,17.16,2.02,5.67,pale)
  for(const y of [10.33,12.41])b(54.5,y,91.46,17.86,.34,6.13,stone)
  body(54.5,91.46,17.86,6.13,12.58,10.16)
  perch(54.5,89.04,12.58)
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas')
    canvas.width=1024;canvas.height=128
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='#dbc39e';ctx.fillRect(0,0,1024,128)
    ctx.fillStyle='#4a382c';ctx.font='bold 43px Georgia, serif';ctx.textAlign='center'
    ctx.fillText('ENFERMOS QUE GEMÍS EN LA INDIGENCIA',512,53,986)
    ctx.fillText('AQUÍ HALLARÉIS SOLÍCITA ASISTENCIA',512,108,986)
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
    const tablet=kit.coat(new T.PlaneGeometry(),new T.MeshLambertMaterial({map}))
    add(tablet,54.5,11.37,88.59,12.6,1.58,1,0xffffff,PI)
  }
  for(const v of [111.5,136.5]){
    add(kit.lawnBox,60,.072,v,6,.14,10,0x758047)
    tree(60,.12,v,6.2)
    body(60,v,.43,.43,3.11)
  }
  finish('Bilbao • Pórtico y pabellones del Hospital Civil')
  fixedParts(scene,'Bilbao • Despedidas en el andén de Atxuri',parts=>{
    for(const [i,[u,v,a]] of [[19.2,105,1.4],[20.45,105.5,-1.92],[19.1,126,-1.45],[20.4,128,-1.1]].entries()){
      const [x,z]=point(u,v)
      parts.place(x,Y+.31,z,A+a)
      walker(parts,villager(i,i%2===0),0,.05,0,.2,0)
    }
  })
}
