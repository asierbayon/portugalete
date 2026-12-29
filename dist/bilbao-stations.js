import * as T from './three.js'
import {walkway} from './walkway.js'
import {movingObstacle,shuttle,viewParts} from './motion.js'
import {minutes} from './weather.js'
import {walker} from './people.js'
import {villager} from './market.js'

const {PI,sin,cos,hypot,atan2,abs}=Math,half=PI/2,sides=[-1,1],Y=5.56
// The head of the old station was set back from Circular. The left bank
// approach to the Arenal bridge is at 2151,9912 in the fitted channel.
// Align the two river stations with the quay from there to La Merced.
const norte=[2040,9830,2.233],naja=[2134,9918,.617],concordia=[2067,9895,.617]
function at([x,z,a],u,v){return [x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]}
function stop(site,name,id,r,text,u,v,h,aim,label,url){
  const [x,z]=site,[X,Z]=at(site,u,v)
  return [name,x,z,r,text,[X,h,Z,atan2(x-X,Z-z),atan2(aim-h,hypot(u,v))],label,url,id]
}
export const stationPoints=[
  stop(norte,'Estación del Norte · Abando','abando-norte',37,
    'Busca el rótulo de salida en el ala que da a la ría. El primer tren de Bilbao a Orduña salió de aquí en 1863. Por detrás puedes entrar volando bajo las cerchas. La cubierta se ha recreado a partir de las primeras fotografías.',
    -36,73,30,17,'Abando en las fotografías de J. Laurent · Historias del tren','https://historiastren.blogspot.com/2013/03/siglo-y-medio-de-ferrocarril-en-vizcaya.html'),
  stop(naja,'Estación de La Naja','la-naja',18,
    'Fíjate en los rombos de la fachada y en el reloj sobre el tejado. Pablo de Alzola adornó con mayólica la cabecera del tren de Portugalete. La estación abrió junto al puente del Arenal en diciembre de 1889. Los colores son una interpretación.',
    -13,37,17,13,'La línea de Bilbao a Portugalete · Ayuntamiento de Barakaldo','https://ezagutubarakaldo.barakaldo.eus/articulos/patrimonio-ferroviario-de-barakaldo/'),
  stop(concordia,'La Concordia en obras','concordia',19,
    'El tren de Santander llega aquí desde 1898. Una escalera de madera comunicaba la calle con el andén. El arco de hierro y los andamios recrean un momento probable de las obras, que concluyeron poco antes de la inauguración de 1902.',
    9,41,17,13,'La estación provisional · Universidad del País Vasco (PDF)','https://addi.ehu.es/bitstream/handle/10810/60666/TFG_Martinez.pdf?sequence=1#page=22')
]

const cream=0xf5dfb9,sand=0xc4a47f,stone=0xa98c71,iron=0x304144,oak=0x744932,
  zinc=0x657582,light=0xb1cbd0,red=0x9d4530,teal=0x256a68,honey=0xdba658,ink=0x242f32

export function buildStations(kit){
  const {scene,obstacle,place,offset,b,add,rock,cutStone,opening,inlay,glass,finish,cylinder,coat}=kit
  const disk=new T.CylinderGeometry(.5,.5,1,16),spire=new T.ConeGeometry(.5,1,4)
  const floor=new T.MeshLambertMaterial({map:cutStone.map,color:0xc9b698,side:T.DoubleSide})
  const paving=walkway(scene,'Bilbao • Andenes y accesos',floor)
  const upper=walkway(scene,'Bilbao • Andén sobre el viaducto',floor)
  const seats=scene.userData.perches??=[]
  let site
  function start(s){site=s;place(s[0],Y,s[1],s[2])}
  function body(x,z,w,d,h,under=0){obstacle(...at(site,x,z),w,d,Y+h,site[2],under?Y+under:0)}
  function seat(u,v,h){const [x,z]=at(site,u,v);seats.push({x,y:Y+h,z})}
  function block(x,y,z,w,h,d,c=stone){add(rock(w,h,d),x,y,z,w,h,d,c)}
  function pavingPoint(u,v,h){
    const [x,z]=at(site,u,v)
    return [x,Y+h,z,u/6,v/6]
  }
  function slab(x,v,w,d,h,surface=paving){
    const p=(s,t)=>pavingPoint(x+s*w/2,v+t*d/2,h)
    surface.quad(p(-1,-1),p(-1,1),p(1,1),p(1,-1))
  }
  function stairs(x,z,len,d,h,n,stonework=true){
    const step=h/n
    for(let i=0;i<n;i++){
      const u=x+len*(i+.5)/n,y=(i+1)*step
      if(stonework)block(u,y/2-.057,z,len/n+.002,y+.092,d,sand)
      else b(u,y-.08,z,len/n+.012,.15,d,oak)
      slab(u,z,len/n+.002,d,y)
      if(i%3===0)for(const s of sides)b(u,y+.51,z+s*d/2,.095,1.05,.095,iron)
    }
    for(const s of sides){
      const v=z+s*d/2
      b(x+len/2,h/2+1.11,v,hypot(len,h),.1,.1,iron,0,atan2(h,len))
      if(!stonework)b(x+len/2,h/2-.22,v,hypot(len,h),.4,.15,oak,0,atan2(h,len))
    }
  }
  // Facing the platform end. Rail head at y+.26. Repeat a fixed sleeper
  // pitch on the approach and tilt all components with the grade.
  const bed=coat(new T.BoxGeometry(),kit.paint(64,(r,g)=>{
    r(0,0,64,64,'#98897c')
    for(let i=0;i<8;i++)r(5,8*i,54,2.2,'#543f32')
  },49),1,1)
  function track(x,from,to,y,gauge=.824,grade=0){
    const n=Math.ceil((to-from)/7),l=(to-from)/n,mid=(from+to)/2
    const pitch=-Math.atan(grade),k=hypot(1,grade)
    for(let j=0;j<n;j++){
      const z=from+(j+.5)*l
      add(bed,x,y+.069+(z-mid)*grade,z,3.16,.135,l*k,0xffffff,0,0,pitch)
    }
    for(const s of sides)b(x+s*gauge,y+.19,mid,.118,.14,(to-from)*k,iron,0,0,pitch)
  }
  function buffer(x,z,y){
    for(const s of sides){
      b(x+s*.824,y+.68,z,.19,1.15,.22,iron)
      b(x+s*.824,y+.66,z+.57,.16,.17,1.63,iron,0,0,.72)
    }
    b(x,y+1.24,z,2.94,.37,.31,red)
  }
  function passenger(x,y,z,a,i){
    offset(x,y,z,a)
    walker({b,add,disk},villager(i,i%3===0),0,.06,0,.22*cos(i),0)
    offset(0,0,0)
  }
  function gable(x,y,z,w,h,d,color){
    for(const s of sides)b(x+s*w/4,y+h/2,z,hypot(w/2,h)+.14,.18,d,color,0,-s*atan2(h,w/2))
  }

  // J. Laurent, 1863: raised arcade, 8 end windows, side exits,
  // transverse trusses and a ridge monitor. The replacement roof after
  // the 1864 collapse is approximate. Dimensions from Delmas (118 x 72 m).
  // https://treneando.com/tag/abando/
  // https://asihf.org/wp-content/uploads/2024/03/TST46_2.pdf#page=10
  start(norte)
  slab(0,22,82,44,.022)
  slab(0,50,21,12,.022)
  for(const s of sides){
    for(let j=0;j<7;j++){
      const u=s*(13+j*4.32),z=5+.87*sin(j)
      cylinder(u,.43,z,1.08,.88,stone)
      cylinder(u,.88,z,1.21,.17,sand)
      cylinder(u,1.66,z,.11,1.69,oak)
      add(kit.S,u,2.77,z,1.57,1.68,1.57,j%2?0x71894c:0x5c773f)
    }
    for(let j=0;j<4;j++)passenger(s*(15+j*2.35),.022,11+j*.77,s*half,j+4)
  }
  block(0,2.28,-59,72,4.69,118)
  // Merge the rails into the terrain beyond the play area of the yard.
  for(let i=0;i<29;i++){
    const h=4.65-(i+.5)*.18,w=26+Math.max(0,46-i*4),v=-122-i*8
    if(h>0){
      add(rock(w,h,8),0,h/2-.121,v,w,h+.206,8.01,stone,0,0,-.02249)
      const p=(s,t)=>pavingPoint(s*w/2,v+t*4,h+t*.09)
      paving.quad(p(-1,-1),p(-1,1),p(1,1),p(1,-1))
    }
    offset(0,0,v)
    for(const x of [-7,7])track(x,-4,4,h,.824,.0225)
  }
  offset(0,0,0)
  for(const x of [-17,-7,7,17]){
    track(x,-118,-8,4.65)
    buffer(x,-9,4.65);body(x,-9,3,1.5,6.1)
    if(abs(x)>8){buffer(x,-117,4.65);body(x,-117,3,1.5,6.1)}
  }
  block(0,8.74,-2.62,50,8.22,5.25,sand)
  body(0,-2.62,50,5.25,13.2)
  for(let i=0;i<8;i++){
    const u=(i-3.5)*5.97
    for(const s of sides){
      offset(0,0,s===1?0:-5.25,s===1?0:PI)
      opening(u,6.15,.04,3.77,5.1,iron)
      inlay(u,7.83,.12,3.36,3.15,glass)
      b(u,8.22,.16,.13,4.3,.105,ink)
      b(u,9.23,.16,3.77,.13,.105,ink)
    }
  }
  offset(0,0,0)
  for(const y of [4.57,12.42,13.2])b(0,y,-.08,51,.38,.84,cream)
  for(const s of sides){
    const x=s*30.5
    block(x,8.35,-61,11,7.49,114,0xe6caa4)
    gable(x,12.11,-61,11.78,1.98,115,zinc)
    body(x,-61,11,114,14.2)
    seat(x,-40,14.19)
    for(const t of sides){
      offset(x+s*t*5.5,0,-61,s*t*half)
      for(let j=-12;j<=12;j++){
        const u=j*4.48
        if(abs(j)===5)continue
        opening(u,5.69,.041,2.26,4.86,iron)
        inlay(u,7.42,.123,2.08,3.3,glass)
      }
      for(const y of [5.06,11.53,12.02])b(0,y,0,114.3,.28,.59,cream)
    }
    offset(0,0,0)
    for(const z of [-38.6,-83.4])for(const x of [25,36]){
      b(s*x,7.62,z,.27,5.57,3.05,oak)
      b(s*x,10.43,z,.73,.32,3.68,cream)
    }
    block(s*22,4.89,-63,6,.49,110,stone)
    slab(s*22,-63,6,110,5.15)
    for(let j=0;j<5;j++)passenger(s*(21+.7*sin(j)),5.15,-29-12.31*j,-s*half,j+(s+1)*6)
    for(let j=0;j<4;j++){
      const z=-18-26*j
      b(x,14.36,z,1.07,1.85,1.34,stone)
      b(x,15.29,z,1.34,.26,1.63,cream)
    }
    // Exterior inclined footway on each flank.
    for(let i=0;i<28;i++){
      const v=-4-2*i,h=5.15*(i+1)/28
      block(s*38,h/2-.072,v,4,h+.1,2.01)
      slab(s*38,v,4,2,h)
      if(i%2===1)b(s*39.96,h+.46,v,.108,.97,.11,iron)
    }
    b(s*39.96,3.61,-31,.117,.11,56.22,iron,0,0,.0917)
    for(let j=0;j<3;j++){
      const w=[7,10,8.6][j],u=[3.5,12,21.3][j]
      b(s*u,22.64-u*.36,-59,w*1.063,.18,119,j===1?light:zinc,0,-s*.34556)
      body(s*u,-59,w,119,22.75-(u-w/2)*.36,22.3-(u+w/2)*.36)
    }
    b(s*3.1,22.47,-59,.16,2.22,109,light)
    for(let j=0;j<26;j++)b(s*3.1,22.47,-6-j*4.25,.25,2.22,.125,iron)
  }
  gable(0,23.54,-59,7.2,.96,109.5,zinc)
  body(0,-59,7.2,109,24.58,21.1);seat(0,-59,24.61)
  for(let j=-12;j<=12;j++){
    const u=2*j,h=9.18-abs(u)*.36
    b(u,13.25+h/2,-.12,2,h,.21,light)
    b(u,13.25+h/2,.05,.16,h,.18,iron)
    b(u,13.07,.2,.26,1.26,.54,cream)
  }
  for(let j=1;j<=4;j++)b(0,13.25+j*1.78,.05,(9.2-j*1.78)/.18,.16,.21,iron)
  for(let i=0;i<=19;i++){
    const v=-118*i/19
    b(0,13.42,v,50.4,.24,.22,iron)
    for(const s of sides){
      b(s*12.5,17.92,v,26.67,.24,.28,iron,0,-s*.34556)
      b(s*12.5,18.19,v,26.67,.11,.13,iron,0,-s*.34556)
      for(const u of [3,9,15,21]){
        const h=8.91-u*.36
        b(s*u,13.41+h/2,v,.13,h,.15,iron)
        b(s*(u-3),13.41+h/2,v,hypot(6,h),.14,.13,iron,0,s*atan2(h,6))
      }
    }
  }
  cylinder(0,23.23,0,.146,1.76,iron)
  seat(0,0,24.11)
  slab(0,-59,72,118,4.65)
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas')
    canvas.width=512;canvas.height=192
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='#beac97';ctx.fillRect(0,0,512,192)
    ctx.fillStyle='#2e3031';ctx.textAlign='center';ctx.font='bold 61px Georgia, serif'
    ctx.fillText('S A L I D A',256,69);ctx.fillText('E N T R A D A',256,166)
    const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
    const material=new T.MeshLambertMaterial({map})
    for(const s of sides){
      const g=new T.PlaneGeometry(),uv=g.attributes.uv
      for(let i=0;i<uv.count;i++)uv.setY(i,uv.getY(i)*.5+(s<0?.5:0))
      add(coat(g,material),s*30.5,8.8,-3.96,8.4,1.69,1,0xffffff)
    }
  }
  finish('Bilbao • Estación del Norte y playa de vías')

  // Alzola's terminal: nine alternating bays and a steep clock turret.
  // https://historiastren.blogspot.com/2013/09/el-ferrocarril-de-bilbao-portugalete.html
  // The line disappears under the hall on the bridge side. Only the local
  // approach is shown; the game's raised quays preclude the cut under Ripa.
  start(naja)
  for(const s of sides){
    offset(0,0,s*2,-half)
    track(0,-8,104,.04);buffer(0,102,.04)
    offset(0,0,0)
    body(-102,s*2,3,3,1.35)
    block(-53,.61,s*5.79,90,1.29,3.8,stone)
    slab(-53,s*5.79,90,3.8,1.27)
    for(let i=0;i<4;i++)passenger(-27-i*10,1.27,s*5.18,s*PI/2+1.57,12+i+(s+1)*3)
    for(let i=0;i<=14;i++){
      const u=-9-i*6
      b(u,3.03,s*7.31,.2,6.12,.2,oak)
      b(u,5.51,s*6.6,.15,1.97,.14,oak,0,0,-s*.79)
      b(u,6.04,s*3.68,.17,.22,7.53,oak)
      if(i%2===0)body(u,s*7.31,.21,.21,6.16)
    }
    b(-51,6.96,s*3.89,85,.17,8.05,0x76513f,0,0,s*.232)
    b(-51,5.91,s*7.47,85,.43,.22,teal)
    b(-51,7.98,s*.56,85,.49,.15,iron)
    b(-51,8.34,s*.46,85,.13,1.08,zinc,0,0,s*.23)
    b(0,2.38,s*6.19,18,4.78,3.53,sand)
    body(0,s*6.19,18,3.53,5)
  }
  body(-51,0,85,15.6,8.54,5.82);seat(-43,0,8.53)
  block(0,4.94,0,18,1,16,cream)
  block(8.43,2.31,0,1.14,4.81,10,stone)
  body(8.43,0,1.14,10,5)
  b(0,8.01,0,17.92,5.28,15.9,cream)
  gable(0,10.69,0,19.36,4.01,16.98,red)
  body(0,0,18,16,14.74,4.39)
  for(const s of sides){
    offset(0,0,0,s===1?0:PI)
    for(let i=-4;i<=4;i++){
      const u=1.96*i
      b(u,8.14,8,1.84,4.89,.16,teal)
      b(u,8,8.1,1.65,3.52,.126,cream)
      if(i%2){
        inlay(u,8,8.18,1.43,3.33,glass)
        b(u,8,8.2,.087,3.4,.09,oak)
      }else{
        for(const l of sides)for(const t of sides){
          b(u+l*.35,8+t*.76,8.19,.111,1.76,.076,teal,0,l*t*.432)
          b(u+l*.281,8+t*.61,8.19,.086,1.38,.074,honey,0,l*t*.432)
        }
        b(u,8,8.19,.42,.42,.11,red,0,PI/4)
      }
      for(const h of [5.92,10.15])for(let j=-1;j<=1;j++)
        b(u+j*.44,h,8.113,.26,.26,.07,honey,0,PI/4)
      const h=3.83-abs(u)*.414
      b(u,10.65+h/2,7.9,1.97,h,.28,teal)
      b(u,10.65+h/2,8.15,.095,h,.16,cream)
    }
    for(const t of sides){
      b(t*4.82,12.71,8.45,10.62,.24,.21,cream,0,-t*.393)
      b(t*1.75,12.57,8.24,3.78,.13,.19,honey,0,-t*.397)
    }
    for(const h of [5.37,6.21,9.79,10.71])b(0,h,8.14,18.27,.14,.29,cream)
    b(0,11.86,8.31,13.43,.19,.3,cream)
    offset(0,0,0,s*half)
    for(let i=-3;i<=3;i++){
      b(i*2.15,8.01,9.01,2,4.96,.14,teal)
      inlay(i*2.15,8.05,9.12,1.47,3.4,glass)
    }
  }
  offset(0,0,0)
  stairs(-10,9.6,18,2.63,5.4,30)
  slab(-49,-6,121,32,.026)
  slab(0,8.02,17.9,.62,5.41)
  b(0,15.19,6.52,2.59,3.74,2.64,oak)
  add(spire,0,18.71,6.52,4.72,3.69,4.72,red,PI/4)
  gable(0,16.64,7.93,3.73,2.34,1.25,teal)
  cylinder(0,20.82,6.52,.105,1.63,iron)
  body(0,6.52,3.26,3.43,20.56,13.56);seat(0,6.52,21.64)
  for(const [v,r,c] of [[7.93,2.29,honey],[8.02,1.94,cream]])
    add(disk,0,15.65,v,r,.133,r,c,0,0,half)
  for(let i=0;i<12;i++){
    const a=PI*i/6
    b(.82*sin(a),15.65+.82*cos(a),8.111,.057,.154,.03,iron,0,-a)
  }
  finish('Bilbao • La Naja y su marquesina de madera')

  // UPV/EHU, Martínez, pp. 21–24: iron viaduct and arrivals already in
  // service in 1898. The 1899 view suggests a partly erected central arch.
  // Leave the loggia scaffolded and omit the 1901 mural and 1910 addition.
  start(concordia)
  slab(-2,0,72,23,.031)
  block(-103,2.95,0,130,6.02,23,stone)
  b(-2,5.69,0,72,.72,23,iron)
  body(-2,0,72,23,6.05,5.31)
  slab(-103,0,130,23,6.07)
  for(let i=0;i<=9;i++){
    const x=-38+8*i
    for(const v of [-10.2,0,10.2]){
      cylinder(x,2.7,v,.42,5.4,iron)
      cylinder(x,.46,v,.81,.94,iron)
      cylinder(x,5.14,v,.83,.41,iron)
      body(x,v,.47,.47,5.43)
    }
    b(x,5.24,0,.39,.45,22.35,iron)
  }
  for(const v of [-3.6,.1,3.8]){
    offset(0,0,v,-half);track(0,-29,165,6.07,.5)
    offset(0,0,0)
    b(29,6.72,v,.32,.78,2.17,red)
  }
  block(-55,6.32,-8.56,172,.52,5.87,sand)
  slab(-55,-8.56,172,5.87,6.59,upper)
  slab(-2,0,72,23,6.07,upper)
  for(let i=0;i<8;i++)passenger(8-9*i,6.59,-8.2,.37*i,i+14)
  for(let i=0;i<12;i++){
    const x=26-7*i
    b(x,8.67,-10.59,.18,4.23,.18,iron)
    b(x,10.58,-8.45,.19,.19,6.47,iron)
    b(x,9.82,-9.41,.13,.16,2.85,iron,0,0,-.54)
  }
  b(-12.5,10.87,-8.44,82,.19,6.73,zinc,0,0,.073)
  body(-12.5,-8.44,82,6.73,11.23,10.19);seat(-12,-10.67,11.13)
  stairs(-17,15.6,13.4,2.56,6.09,33,false)
  b(-2.01,5.93,14.18,3.22,.29,5.58,oak)
  slab(-2.01,14.18,3.22,5.58,6.09)
  for(const x of [-3.34,-.68])b(x,2.92,16.57,.21,5.84,.21,oak)
  slab(-43,21,164,18,.036)
  block(19,5.48,10.54,19.2,11.04,3.61,sand)
  body(19,10.54,19.2,3.61,11.36)
  b(19,11.16,10.51,20,.46,4.17,cream)
  for(let j=0;j<4;j++){
    const u=12.4+j*4.39
    opening(u,.19,12.4,2.49,4.85,oak)
    inlay(u,8.13,12.38,2.28,4.13,glass)
    b(u-1.89,8.25,12.42,.51,5.16,.52,cream)
  }
  for(const s of sides){
    block(s*8.6,5.38,11.93,1.54,10.84,2.16,sand)
    body(s*8.6,11.93,1.54,2.16,11.31)
    b(s*8.6,10.91,11.91,2.08,.46,2.71,cream)
    b(s*7.69,3.41,12.66,.35,6.82,.38,teal)
  }
  b(0,6.51,12.63,15.44,.59,.63,teal)
  for(let i=0;i<20;i++){
    const a=(i+.5)*PI/20
    b(7.6*cos(a),6.56+7.6*sin(a),12.65,.42,1.29,.43,teal,0,a)
    if(i>4&&i<16){
      b(6.11*cos(a),6.56+6.11*sin(a),12.64,.18,1.01,.26,iron,0,a)
      b(6.87*cos(a),6.56+6.87*sin(a),12.64,1.54,.12,.19,honey,0,a)
    }
  }
  body(0,12.65,15.5,.57,14.46,6.16);seat(0,12.65,14.39)
  for(let j=0;j<7;j++){
    const x=-10-4.9*j
    for(const v of [10.96,12.99])b(x,5.73,v,.14,11.46,.14,oak)
    if(j===6)break
    for(let k=0;k<3;k++){
      b(x-2.45,3.51+3.46*k,12,5.02,.16,2.29,0xbc8e58)
      b(x-2.45,1.78+k*3.46,13,6.06,.13,.14,oak,0,(j%2?1:-1)*.612)
    }
  }
  body(-24.7,12,29.52,2.29,11.47)
  finish('Bilbao • La Concordia en obras')
  paving.finish()
  upper.finish().userData.underside=Y+5.31

  // A tank engine shunts back and forth. Link the crank pins to signed
  // rail distance so reversal and braking do not make the rods slip.
  const engine=movingObstacle(obstacle,3,9.1),[cx,cz]=at(naja,0,8.16)
  const pose=viewParts(scene,'Bilbao • Maniobras de Norte y reloj de La Naja',(t,{place,b,add,disk})=>{
    place(cx,Y+15.65,cz,naja[2])
    for(const [period,length] of [[60,.82],[720,.57]]){
      const a=minutes(t)*2*PI/period
      b(length*sin(a)/2,length*cos(a)/2,period/18000,.083,length,.041,ink,0,-a)
    }
    const {distance}=shuttle(t+18,158,4.7,7,3.8)
    const z=-60-distance,[x,v]=at(norte,-7,z)
    const y=Y+4.91-Math.max(0,-118-z)*.0225
    place(x,y,v,norte[2],z< -118?-.02249:0)
    engine(x,v,y+4.13,norte[2])
    b(0,1.22,0,2.77,.32,8.64,ink)
    b(0,2.14,-2.83,2.54,1.67,2.57,teal)
    b(0,3.1,-2.83,2.62,1.13,2.62,iron)
    b(0,3.79,-2.83,2.94,.21,2.8,ink)
    add(disk,0,2.29,1.03,1.75,5.67,1.75,iron,0,0,half)
    for(const u of [-1,.6,2.2,3.6])add(disk,0,2.29,u,1.81,.062,1.81,honey,0,0,half)
    add(disk,0,3.27,.05,.79,.78,.79,0xb48440)
    add(disk,0,3.42,3.01,.57,1.32,.57,ink)
    add(disk,0,4.02,3.01,.83,.21,.83,iron)
    for(const s of sides){
      b(0,1.14,s*4.26,2.92,.45,.22,red)
      b(s*1.03,1.86,.45,.62,1.05,3.99,teal)
      b(s*1.325,3.09,-2.81,.05,.74,1.79,light)
      for(const u of [-1.89,-1.03,1.03,1.89])b(s*1.37,3.09,-2.81+.47*u,.071,.86,.06,teal)
      for(const u of [-2.7,-.91,1.87,3.25]){
        const r=u<0?.747:.467,a=z/r
        add(disk,s*.84,r,u,2*r,.19,2*r,iron,0,half)
        add(disk,s*.96,r,u,1.69*r,.07,1.69*r,red,0,half)
        for(let i=0;i<4;i++)b(s*1.01,r,u,.063,.078,r*1.58,ink,0,0,a+i*PI/4)
      }
      const a=z/.747
      b(s*1.081,.747+.41*cos(a),-1.805+.41*sin(a),.106,.124,1.95,cream)
    }
  })
  return (time,camera)=>pose(time,hypot(camera.position.x-2010,camera.position.z-9910)<950)
}
