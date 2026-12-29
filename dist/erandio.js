import * as T from './three.js'
import {erandioBank as bank} from './estuary.js'
import {walkway} from './walkway.js'
import {walker,outfit} from './people.js'
import {tram,tramSpec} from './traffic.js'
import {planking,fittings} from './lanchas.js'
import {vessel} from './vessels.js'
import {onFrame,viewParts} from './motion.js'
import {tide} from './weather.js'

const {sin,cos,atan2,PI,hypot}=Math,half=PI/2,sides=[-1,1]
const cream=0xf0dfbc,brick=0xb76546,rust=0x9b4833,iron=0x393e3d,stone=0xbda381,
  oak=0x744731,slate=0x495760,green=0x27534b,ochre=0xd4a263,ink=0x2c3031
const route='https://turismoa.erandio.eus/ruta-4-goierri-de-erandio/'
const rail='https://www.ets-rfv.euskadi.eus/contenidos/noticia/nptv_presentacion_libro_linea3/es_def/adjuntos/3.-Linea-funtsezko-katebegia-_-Linea-3-eslabon-clave.pdf#page=19'
function stop(id,name,x,z,r,text,[u,y,v,p],source,url){
  return [name,x,z,r,text,[u,y,v,atan2(x-u,v-z),p],source,url,id]
}
export const erandioPoints=[
  stop('erandio','Erandio · La vega de Altzaga',1514,3747,21,
    'El 23 de septiembre de 1899 el ayuntamiento bajó de Erandiogoikoa al barrio del Desierto. La familia Jado cedió la plaza. Desde los balcones del edificio de Casto de Zabala, busca el camino que lleva a la ría. La fachada y las manzanas son aproximadas.',
    [1466,18,3736,-.16],'El traslado del ayuntamiento · Erandioko Udala','https://herrihezitzailea.erandio.eus/es/ebilbide-ca/'),
  stop('pasaje-erandio','El pasaje del Desierto',bank(3698)-15,3698,14,
    'En esta orilla se alojaban muchos de los obreros de las fábricas de enfrente. Baja al embarcadero y mira hacia Barakaldo. Las lanchas evocan el cruce diario de la ría. La posición del desembarcadero es orientativa.',
    [bank(3698)-42,10,3718,-.25],'El coste de la vida en Erandio · Eusko Ikaskuntza','https://www.eusko-ikaskuntza.eus/PDFAnlt/vasconia/vas22/22225238.pdf#page=3'),
  stop('via-erandio','El tren de Las Arenas',1636,3703,16,
    'En 1887 abrió la línea de Bilbao a Las Arenas. Sigue la vía de vapor hacia Lutxana y busca junto al agua a su competidor, el tranvía de Algorta. Desde 1897 los coches del tranvía se movían con electricidad.',
    [1608,13,3678,-.19],'El ferrocarril de Las Arenas · Euskal Trenbide Sarea (PDF)',rail),
  stop('san-agustin-altzaga','La ermita de San Agustín',1744,3705,14,
    'Busca los pórticos abiertos a ambos lados de la nave. Al convertirse la ermita en parroquia en 1923, esos espacios se cerraron y se incorporaron al templo. Aquí se propone su aspecto anterior.',
    [1713,11,3695,-.14],'Historia de la ermita · Parroquia de San Agustín','https://parroquiaerandioaltzaga.wordpress.com/parroquia/historia-2/'),
  stop('tartanga','El lavadero de Tartanga',1957,3330,11,
    'Tras las epidemias de cólera, el municipio encargó a Casto de Zabala este lavadero en 1893. Acércate por el lado abierto y mira el recorte de madera que protege el alero. Estas piezas se llaman guardamalletas.',
    [1941,7.4,3339,-.15],'La vega de Altzaga · Turismo de Erandio','https://turismoa.erandio.eus/ruta-1-la-vega-de-altzaga/'),
  stop('cables-erandio','Los cables de La Franco',1524,3360,28,
    'La Sociedad Franco Española de Trefilería, Cablería y Tranvías Aéreos se constituyó en 1900. Fabricaría cables de acero para minas y puentes. Las cerchas a medio cubrir evocan su instalación. Se desconoce el avance exacto de las obras aquel verano.',
    [1475,19,3394,-.17],'La ribera industrial · Turismo de Erandio',route),
  stop('cantera-axpe','La piedra de Axpe',1600,2878,24,
    'Desde finales del siglo XIX la piedra de Axpe se empleó para rellenar la vega de Altzaga y encauzar la ría. Entre el frente de roca y el río se recrean el acopio y la preparación de los bloques.',
    [1554,22,2924,-.19],'La cantera y la curva de Axpe · Turismo de Erandio',route)
]

// Keep the Lutxana end inland as the modelled river is aligned to the
// Orconera survey on the opposite bank. The exact sidings are approximate.
export function erandioRail(){
  const path=new T.CatmullRomCurve3([[1498,2680],[1593,2880],[1664,3025],
    [1690,3190],[1693,3400],[1662,3635],[1636,3703],[1598,3798],
    [1495,3918],[1339,4000],...[4130,4450,4800,5100,5376].map(z=>[bank(z)+98,z])].map(([x,z])=>new T.Vector3(x,0,z)))
  path.arcLengthDivisions=1200
  return path
}

// Bridge-axis registration of today's sites, without their later structures:
// town hall 43.30294,-2.97540; station 43.30388,-2.97447; chapel
// 43.30442,-2.97336; washhouse 43.30829,-2.97381. Streets and industrial
// plots are inferred, fitted to the right bank and the surviving low ground.
export function buildErandio(kit){
  const {scene,ground,place,offset,b,add,rock,wall,H,G,cylinder,inlay,glass,
    opening,finish,tree,obstacle}=kit
  const road=walkway(scene,'Erandio • Ribera, caminos y plaza',kit.paint(128,(r,g,shade,patch)=>{
    r(0,0,128,128,'#bfaa89')
    for(let i=0;i<80;i++)patch(64+64*sin(i*1.7),64+64*cos(i*2.7),9+i%9,'#674b302d')
  },39))
  const disk=new T.CylinderGeometry(.5,.5,1,12),parts={b,add,disk}
  const grade=(x,z)=>ground(x,z)+.092
  const point=(x,z,h=.092)=>[x,ground(x,z)+h,z,x/15,z/15]
  const stonework=(x,y,z,w,h,d,c=stone)=>add(rock(w,h,d),x,y,z,w,h,d,c)
  function perch(x,y,z){scene.userData.perches.push({x,y,z})}
  function person(x,z,a,i,dress=false,y=grade(x,z)){
    place(x,y,z,a)
    walker(parts,{...outfit(i),skin:0xc58a65,dress,hat:ink,headscarf:cream,frock:i%2?rust:green,
      coat:[0x657876,0xc0a37c,0x535e6e,cream][i%4],workshirt:!dress,blouse:dress},0,.09*sin(i),0,.23*cos(i),0)
  }
  function paving(x,z,w,d,h=.092){
    for(let a=x-w/2;a<x+w/2;a+=4)for(let p=z-d/2;p<z+d/2;p+=4){
      const u=Math.min(a+4,x+w/2),q=Math.min(p+4,z+d/2)
      road.quad(point(a,p,h),point(a,q,h),point(u,q,h),point(u,p,h))
    }
  }
  function lane(via,width,h=.086){
    const curve=new T.CatmullRomCurve3(via.map(([x,z])=>new T.Vector3(x,0,z)))
    const count=Math.ceil(curve.getLength()/3)
    let prev
    for(let i=0;i<=count;i++){
      const {x,z}=curve.getPointAt(i/count),v=curve.getTangentAt(i/count)
      const row=sides.map(s=>point(x+s*v.z*width/2,z-s*v.x*width/2,h))
      if(prev)road.quad(prev[0],row[0],row[1],prev[1])
      prev=row
    }
  }
  function house(x,z,a,n,small=false){
    const y=grade(x,z),w=small?10:12.9,d=small?9:11.5,h=small?5.8:6.91+3.1*(n%3)
    place(x,y,z,a)
    stonework(0,-.8,0,w+.25,2.88,d+.23)
    add(wall,0,h*.5,0,w,h,d,[0xdeac7c,0xabc0b3,0xe3cc9d,0xc17a56,0xf2e3bf][n%5])
    b(0,h,0,w+.73,.23,d+.68,oak)
    add(H,0,h+.1,0,d+1,2.18,w+1,n%3?rust:brick,half)
    b(w*.19,h+2,-1,.84,2.41,.84,cream)
    b(w*.19,h+3.25,-1,1,.22,1,brick)
    for(let i=0;i<4;i++){
      offset(0,0,0,i*half)
      const v=(i%2?w:d)/2
      for(let j=-1;j<=1;j++){
        const u=(i%2?d:w)*j*.296
        if(!i&&!j)b(0,1.37,v,1.87,2.79,.22,n%2?green:oak)
        else inlay(u,1.65,v+.05,1.36,1.58,glass)
        for(let l=4.62;l<h-.86;l+=3.1){
          if(!i)inlay(u,l,v+.057,1.78,2.35,cream)
          inlay(u,l,v+.078,1.43,2.05,glass)
        }
      }
      if(!i&&!small){
        const span=n%2?10:3.24
        b(0,3.54,v+.38,span,.17,1.1,cream)
        b(0,4.52,v+.88,span,.09,.09,iron)
        for(let j=0;j<=Math.ceil(span/.4);j++)
          b(j*span/Math.ceil(span/.4)-span/2,4.04,v+.88,.07,.94,.07,iron)
      }
    }
    obstacle(x,z,w,d,y+h+2.28,a)
    perch(x,y+h+2.28,z)
  }

  // The waterfront tramway follows the old towpath. Keep the stone quay
  // over the entire interpolated eight-metre terrain edge, even at bends.
  const quay=4.875,track=[],centre=z=>bank(z)+15
  const knots=[2680,3000,3450,3750,4096,4800,5376]
  for(let i=1;i<knots.length;i++){
    const start=knots[i-1],len=knots[i]-start,n=Math.ceil(len/19)
    for(let j=0;j<n;j++){
      const v=start+len*j/n,z=start+len*(j+1)/n,x=bank(v),u=bank(z)
      const a=atan2(u-x,z-v),d=hypot(u-x,z-v)
      place((x+u)/2+4,0,(z+v)/2,a)
      stonework(0,1.69,0,9.3,6.26,d+3.4,0xa48d76)
      b(0,4.69,0,9.6,.33,d+3.7,stone)
      b(-4.22,4.805,0,.98,.18,d+.3,cream)
      if(j%2)cylinder(-3.54,5.08,0,.37,.45,iron)
      road.quad([x-.38,quay,v],[u-.38,quay,z],[u+23,quay,z],[x+23,quay,v])
    }
  }
  let distance=0,next=0
  // Ease the bank's sharp corners before running a tram over them.
  const line=z=>(centre(z-18)+centre(z)*2+centre(z+18))*.25
  for(let z=2680;z<=5376;z+=4){
    const x=line(z),prev=track.at(-1),a=atan2(line(z+1)-line(z-1),2)
    if(prev){
      const d=hypot(x-prev.x,z-prev.z)
      distance+=d
      place((x+prev.x)/2,quay,(z+prev.z)/2,atan2(x-prev.x,z-prev.z))
      for(const s of sides)b(s*tramSpec.gauge/2,.035,0,.134,.075,d+.08,iron)
      b(0,tramSpec.wireHeight+.072,0,.055,.055,d+.05,iron)
    }
    track.push({x,y:quay+.072,z,d:distance})
    if(distance>=next){
      place(x,quay,z,a)
      cylinder(3.1,3.42,0,.16,6.84,iron)
      b(1.47,6.44,0,3.61,.12,.12,iron)
      b(2.12,5.95,0,2.14,.085,.09,iron,0,-.49)
      next+=31
    }
  }
  const first=scene.children.length
  tram(scene,obstacle,track,192,0)
  for(const mesh of scene.children.slice(first))mesh.name='Erandio • Tranvía eléctrico de Algorta'
  finish('Erandio • Camino de sirga y muelles')

  // Open boats at the Desierto passage. A sloping gangway and the
  // landing share their contact mesh, with a clear strip for pedestrians.
  const fx=bank(3698),fz=3698
  const dock=(u,y,v)=>[fx+u,y,fz+v]
  const length=hypot(17,quay-1.08)
  place(fx,0,fz)
  b(-8.5,(quay+1.08)/2-.13,0,length,.25,3,oak,0,atan2(quay-1.08,17))
  b(-19,.949,0,4,.26,11,oak)
  road.quad(dock(-17,1.08,-1.5),dock(-17,1.08,1.5),dock(0,quay,1.5),dock(0,quay,-1.5))
  road.quad(dock(-21,1.08,-5.5),dock(-21,1.08,5.5),dock(-17,1.08,5.5),dock(-17,1.08,-5.5))
  for(const s of sides){
    for(let i=0;i<=4;i++)b(-4.25*i,(quay-i*.95)/2,1.38*s,.18,quay-i*.95+2,.18,oak)
    b(-8.5,(quay+1.08)/2+.94,1.38*s,length,.11,.11,oak,0,atan2(quay-1.08,17))
    for(const u of [-20.72,-17.29])cylinder(u,.13,s*5.19,.25,3.24,oak)
  }
  for(let i=0;i<7;i++)person(fx+3+i%2,fz-2+i*.69,-half,i,i===4,quay)
  person(fx-18.7,fz+2.1,-half,3,false,1.08)
  const hullMaterial=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
  const boats=[[-22.3,0,.01,green],[-12,-11,-.49,rust],[-20,18,-.56,ochre]].map(([u,v,a,c])=>{
    const mesh=new T.Mesh(planking(c),hullMaterial)
    mesh.name='Erandio • Lanchas de pasaje'
    scene.add(mesh)
    const ship=vessel(mesh,obstacle,2.24,8.91,1.37)
    onFrame(scene,t=>{
      mesh.position.set(fx+u,tide(t)+.037*sin(t*1.4+v),fz+v)
      mesh.rotation.set(.012*sin(t+u),a,.012*cos(t*1.2+v),'YXZ')
      ship.sync()
    })
    return mesh
  })
  const afloat=viewParts(scene,'Erandio • Bancos y remos',(_,parts)=>{
    for(const boat of boats)fittings(parts,boat)
  })
  finish('Erandio • El pasaje del Desierto')

  // Keep the steam line separate from the riverside electric tram.
  // Its gentle grade follows the vega, with an at-grade street crossing.
  const path=erandioRail()
  const count=Math.ceil(path.getLength()/3)
  for(let i=1;i<=count;i++){
    const p=path.getPointAt((i-1)/count),q=path.getPointAt(i/count)
    const x=(p.x+q.x)/2,z=(p.z+q.z)/2,a=atan2(q.x-p.x,q.z-p.z)
    const y=grade(p.x,p.z),h=grade(q.x,q.z),d=p.distanceTo(q),slope=atan2(y-h,d)
    place(x,(y+h)/2,z,a)
    b(0,-.074,0,3.54,.21,d+.13,0x897c70,0,0,slope)
    for(const s of sides)b(s*.5,.162,0,.104,.121,d+.056,iron,0,0,slope)
    for(const j of [-1,0,1])b(0,.069+(h-y)*j/3,d*j/3,1.97,.086,.221,oak)
  }
  const stationYaw=-.375,along=(u,v)=>[1636+u*cos(stationYaw)+v*sin(stationYaw),
    3703-u*sin(stationYaw)+v*cos(stationYaw)]
  const [sx,sz]=along(9,0),sy=grade(sx,sz)+.3
  place(sx,sy,sz,stationYaw-half)
  add(wall,0,3.33,0,20,6.7,7.7,0xe2c699)
  stonework(0,-.47,0,20.36,2.1,8.06)
  add(G,0,6.68,0,8.89,2.11,21.28,rust,half)
  for(const s of sides){
    offset(0,0,s*3.86,s===1?0:PI)
    for(let i=-2;i<=2;i++){
      opening(i*3.9,.04,.05,1.52,2.98,i%2?glass:green)
      inlay(i*3.9,5.09,.075,1.46,1.81,glass)
    }
    b(0,6.38,0,20.24,.32,.49,cream)
  }
  offset(0,0,0)
  b(0,3.81,5.59,21,.19,3.71,slate,0,0,.12)
  for(let i=-2;i<=2;i++){
    b(i*4.44,1.91,7,.13,3.83,.13,iron)
    for(const s of sides)b(i*4.44+s*.51,3.28,7,.106,1.43,.106,iron,0,-s*.81)
  }
  obstacle(sx,sz,20,7.7,sy+8.8,stationYaw-half)
  const [cx,cz]=along(3.43,0)
  obstacle(cx,cz,3.71,21,sy+4.08,stationYaw,sy+3.46)
  perch(sx,sy+8.8,sz)
  for(let i=-10;i<10;i++){
    const row=(u,v)=>{const [x,z]=along(u,v);return [x,sy,z]}
    road.quad(row(1.48,i*3),row(1.48,i*3+3),row(13.45,i*3+3),row(13.45,i*3))
  }
  place(sx,sy-.81,sz,stationYaw)
  stonework(-1.54,0,0,11.97,1.59,60)
  for(let i=0;i<6;i++){
    const [x,z]=along(3.24,2.9*i-7.5)
    person(x,z,stationYaw-half,i,i%3===0,sy)
  }
  finish('Erandio • Vía y estación en superficie')

  // The new civic centre in 1899. No twentieth-century bandstand.
  const y=grade(1514,3747)
  paving(1473,3747,79,67,.11)
  place(1514,y,3747,-half)
  add(wall,0,6.2,0,34,12.4,15,0xd18c66)
  stonework(0,-.49,0,34.41,2.35,15.41)
  add(H,0,12.42,0,16.3,3.48,35.63,rust,half)
  for(const s of sides){
    offset(0,0,7.51*s,s===1?0:PI)
    for(let j=-4;j<=4;j++){
      const u=j*3.67
      if(s>0&&Math.abs(j)<2)opening(u,.08,.08,2.57,3.93,oak)
      else inlay(u,2.21,.09,1.53,2.26,glass)
      for(const h of [6.36,10.22]){
        inlay(u,h,.075,1.95,2.93,cream)
        inlay(u,h,.11,1.57,2.56,glass)
      }
    }
    for(const h of [4.51,8.44,12.29])b(0,h,0,34.84,.39,.61,cream)
    for(const i of [-16.55,-5.51,5.51,16.55])stonework(i,6.22,.16,.98,12.41,.63)
  }
  offset(0,0,0)
  b(0,4.57,8.32,12.54,.34,2.06,cream)
  b(0,5.79,9.23,12.51,.13,.12,iron)
  for(let n=-24;n<=24;n++)b(.256*n,5.18,9.23,.079,1.16,.071,iron)
  stonework(0,13.07,7.39,11.8,1.44,.95,cream)
  add(G,0,13.79,7.44,12.52,2.46,1.35,stone)
  for(const s of sides){
    b(3.03*s,15.04,7.48,6.69,.27,1.62,cream,0,-.38*s)
    offset(s*17.01,0,0,s*half)
    for(const u of [-4,0,4])for(const h of [2.26,6.36,10.22])inlay(u,h,.083,1.55,2.34,glass)
  }
  obstacle(1514,3747,15,34,y+15.9)
  perch(1514,y+15.9,3747)
  for(const s of sides){
    for(let n=0;n<6;n++){
      const x=1439+n*11,z=3747+s*28
      place(x,grade(x,z),z)
      tree(0,0,0,6.28+n%3)
      b(0,.5,-2*s,2.91,.15,.65,oak)
      for(const a of sides)b(1.26*a,.25,-2*s,.16,.5,.49,iron)
    }
    for(let n=0;n<8;n++)house(1426+n*16,3747+s*43,s===1?PI:0,n+2+(s+1)/2)
  }
  for(let j=0;j<11;j++)person(1471+22*cos(3.67*j),3742+17*sin(2.17*j),j,j+2,j%3===0)
  lane([[fx+16,3698],[1355,3707],[1424,3716],[1504,3719],[1580,3708],
    [1649,3665],[1695,3692],[1732,3705]],7)
  lane([[1301,3775],[1369,3754],[1440,3748]],6)
  lane([[1371,3620],[1455,3660],[1535,3654],[1618,3647],[1691,3640],[1750,3644]],6)
  lane([[1540,3580],[1559,3644],[1563,3727],[1555,3793],[1543,3856]],6,.105)
  lane([[1378,3633],[1406,3711],[1400,3780],[1397,3869]],5,.105)
  for(let i=0;i<9;i++){
    house(1431+i*16,3638-i*.8,0,i)
    if(i<7)house(1440+i*16,3671-i*.28,PI,i+2)
    house(1415+i*16,3821,PI,i+4)
  }
  for(let j=0;j<6;j++){
    house(1583,3683+j*17,-half,j)
    if(j!==3)house(1382,3692+j*16,half,j+2)
  }
  for(const [a,v,n] of [[3497,6,0],[3796,9,1],[4340,4,0],[4700,7,0],[4950,4,0]]){
    for(let j=0;j<v;j++){
      const z=a+19*j
      house(bank(z)+37,z,atan2(bank(z+2)-bank(z-2),4)-half,j+n+2,n===0)
    }
  }
  finish('Erandio • Ayuntamiento y casas de la vega')

  // The parish account explicitly dates the enclosure of both porticoes
  // to 1923. In 1900 there is just one nave and two open shelters.
  const ey=grade(1744,3705)
  place(1744,ey,3705,-half)
  stonework(0,-.65,0,10.88,2.76,21.17)
  add(wall,0,3.82,0,10.48,7.68,20.88,0xe5d1a6)
  add(G,0,7.65,0,11.53,3.44,21.9,rust)
  opening(0,.05,10.54,2.88,4.24,oak)
  add(disk,0,6.35,10.56,2.31,.27,2.31,stone,0,0,half)
  add(disk,0,6.35,10.74,1.78,.16,1.78,slate,0,0,half)
  for(const s of sides){
    stonework(s*1.12,10.72,10.33,.68,3.7,1.08)
    b(6.65*s,3.92,0,3.57,.29,21.86,brick,0,-s*.3)
    b(8.08*s,3.31,0,.29,.26,21.79,oak)
    for(let j=-3;j<=3;j++)b(8.08*s,1.52,j*3.51,.29,3.55,.29,oak)
    offset(5.28*s,0,0,s*half)
    for(let j=-2;j<=2;j++)opening(j*3.92,4.73,.02,1.05,2.13,slate,true)
    offset(0,0,0)
    obstacle(1744,3705+6.65*s,21.86,3.57,ey+4.54,0,ey+3.02)
  }
  stonework(0,12.62,10.33,3.21,.59,1.31)
  add(G,0,12.87,10.33,3.67,1.22,1.65,rust)
  add(new T.CylinderGeometry(.31,.67,1,12),0,11.56,10.33,1,1.16,1,0xbc8e48)
  b(0,12.15,10.33,.18,.55,.18,iron)
  b(0,14.55,10.33,.15,1.77,.16,iron)
  b(0,14.87,10.33,1.06,.14,.15,iron)
  obstacle(1744,3705,20.88,10.48,ey+11.09)
  obstacle(1733.67,3705,1.65,3.67,ey+15.43)
  perch(1744,ey+11.09,3705)
  paving(1723,3705,21,36)
  lane([[1723,3705],[1753,3614],[1817,3517],[1901,3421],[1922,3355],[1931,3334],[1942,3334]],4.5)
  for(let i=0;i<6;i++){
    house(1689+i*16,3735,PI,i+2,true)
    if(i<4)house(1757+13*i,3662-22*i,-half,i+3,true)
  }
  for(let i=0;i<19;i++){
    const x=1762+8.85*i,z=3591-i*12.72
    place(x,ground(x,z),z)
    tree(0,0,0,5.74+i%4)
  }
  finish('Erandio • Ermita de San Agustín y camino de Tartanga')

  // The carved wooden fascia is a surviving feature of the 1893 washhouse.
  // https://www.lavaderospublicos.net/2024/12/lavadero-tartanga.html
  // The hillside rises more than a metre across this small building.
  // Retain a level floor and grade the apron back to the lane.
  const ly=5.86
  for(let i=0;i<5;i++){
    const z=3320+i*4
    road.quad([1952.6,ly,z],[1952.6,ly,z+4],[1961.4,ly,z+4],[1961.4,ly,z])
    road.quad(point(1942,z,.138),point(1942,z+4,.138),[1952.6,ly,z+4],[1952.6,ly,z])
    const low=Math.min(ground(1942,z),ground(1942,z+4))+.09
    place(1947.3,(low+ly)/2-.65,z+2)
    b(0,0,0,hypot(10.6,ly-low),1.2,4,stone,0,atan2(ly-low,10.6))
  }
  place(1957,ly,3330,-half)
  stonework(0,-1.01,0,20,2,8.8)
  stonework(0,.29,-.58,15.78,.79,3.16,0x8e897b)
  b(0,.7,-.58,15.53,.036,2.71,0x789592)
  for(const s of sides){
    b(0,.79,-.58+s*1.57,15.86,.24,.63,stone,0,0,s*.26)
    stonework(7.85*s,.47,-.58,.33,1.06,3.48)
    b(0,3.23,s*3.13,18.75,.28,.29,oak)
    for(let j=-3;j<=3;j++){
      b(j*3,1.56,s*3.13,.22,3.31,.24,oak)
      obstacle(1957-s*3.13,3330+j*3,.24,.22,ly+3.31)
    }
    for(let i=0;i<69;i++){
      b(-9.18+i*.27,3.14,s*3.39,.225,.46+.11*(i%2),.08,cream)
    }
  }
  stonework(0,.43,-.58,.32,.95,3.51)
  add(G,0,3.36,0,7.57,1.95,19.65,rust,half)
  obstacle(1957.58,3330,3.61,15.97,ly+1.04)
  obstacle(1957,3330,7.57,19.65,ly+5.31,0,ly+2.99)
  perch(1957,ly+5.31,3330)
  for(let j=0;j<4;j++){
    const z=3325+j*3.39
    person(1955.42,z,half,j+1,true,ly)
    place(1955.25,ly,z+.71)
    cylinder(0,.23,0,.64,.44,ochre)
    cylinder(0,.45,0,.71,.095,oak)
    cylinder(0,.52,0,.57,.15,cream)
  }
  finish('Erandio • Lavadero de Tartanga')

  // Early installation only. The dedicated wharf and crane concession
  // is dated 1908: https://www.boe.es/gazeta/dias/1908/11/08/pdfs/GMD-1908-313.pdf#page=6
  const ca=-.2
  place(1524,quay,3360,ca)
  for(const s of sides){
    const u=s*10.47
    stonework(u,.46,0,20.47,1.77,70.54)
    for(const f of sides){
      const x=u+f*9.85
      b(x,2.38,0,.49,4.76,70.17,brick)
      for(let j=0;j<=10;j++){
        const z=7*j-35
        b(x,4.41,z,.76,8.82,.81,brick)
        b(u+f*4.96,10.06,z,10.59,.29,.26,iron,0,-f*.282)
        b(u+f*2.7,9.43,z,.19,1.69,.2,iron,0,f*.74)
      }
      b(x,8.64,0,.43,.43,70.6,iron)
      b(u+f*4.96,10.11,0,.25,.24,70.5,iron)
    }
    for(let j=0;j<=10;j++)b(u,8.76,j*7-35,20.12,.22,.21,iron)
    b(u,11.44,0,.24,.31,70.67,iron)
    if(s===1){
      add(G,u,8.81,-7,21.13,3.04,57.4,slate)
      for(const f of sides)b(u+9.84*f,6.59,-7,.35,3.79,56,0x59707a)
    }
    const bx=1524+u*cos(ca),bz=3360-u*sin(ca)
    obstacle(bx,bz,20.5,70.54,quay+11.85,ca)
    if(s===1)perch(bx,quay+11.85,bz-7)
  }
  for(let i=0;i<6;i++){
    const u=i%3*3.88-21,v=42+Math.floor(i/3)*3.47
    for(const s of sides)add(disk,u,1.24,v+1.12*s,2.51,.19,2.51,ochre,0,0,half)
    add(disk,u,1.24,v,1.79,2.19,1.79,iron,0,0,half)
    for(let j=-4;j<=4;j++)add(disk,u,1.24,v+j*.219,1.84,.086,1.84,slate,0,0,half)
    obstacle(1524+u*cos(ca)+v*sin(ca),3360-u*sin(ca)+v*cos(ca),2.52,2.47,quay+2.52,ca)
  }
  paving(1524,3360,71,104)
  for(let j=0;j<4;j++)person(1516+j*2.57,3403+sin(j)*2,j,j)
  finish('Erandio • Cerchas y carretes de La Franco')

  // Broken stone and squared blocks below Axpe. Leave the far bank and
  // the navigable channel clear; this is a stockyard, not a mineral pier.
  const rubble=new T.DodecahedronGeometry(.5)
  for(let i=0;i<73;i++){
    const x=1602+10*sin(i*.78)+i*.75,z=2840+56*cos(i*4.12)
    const w=2.2+i%4,y=ground(x,z)
    place(x,y,z,i*2.37)
    add(rubble,0,.48,0,w,w*.88,w*1.12,[0x948775,0xb7af98,0x88857a,0xd1b995][i%4])
    obstacle(x,z,w*.78,w*.88,y+.48+.42*w,i*2.37)
  }
  for(let i=0;i<35;i++){
    const x=1742+23*sin(i*1.63),z=2819+i*3.21
    place(x,ground(x,z),z,-.3)
    add(rubble,0,-3,0,22+i%7,20+i%10,23,0xa69b85,i,.3)
    obstacle(x,z,17,18,ground(x,z)+6+i%10*.46,i-.3)
  }
  const qx=1610,qz=2918
  place(qx,grade(qx,qz),qz)
  for(let j=0;j<4;j++)for(let n=0;n<7;n++){
    const h=(j+n)%3+1
    for(let i=0;i<h;i++)stonework(n*2.69,.56+i*1.14,j*2.41,2.46,1.12,1.89,0xb1a28c)
  }
  obstacle(qx+8,qz+3.62,19,9.3,8.2)
  for(const s of sides){
    b(-4.4,4.23,3.8+s*1.91,.54,9.49,.54,oak,0,0,-s*.44)
    b(-12.2,4.23,3.8+s*1.91,.54,9.49,.54,oak,0,0,-s*.44)
  }
  b(-8.3,8.49,3.8,12.41,.63,.61,oak)
  cylinder(-8.3,5.43,3.8,.084,6.05,iron)
  b(-8.3,2.34,3.8,1.06,.21,.23,iron)
  for(const s of sides)b(-8.3+s*.48,1.47,3.8,.107,1.82,.13,iron)
  stonework(-8.3,.77,3.8,2.2,1.26,1.66)
  obstacle(qx-8.3,qz+3.8,9.01,4.44,13.69)
  for(let i=0;i<4;i++)person(1598+4.25*i,2915+sin(i)*1.59,i,i+4)
  lane([[1539,2934],[1588,2941],[1635,2935],[1667,2882]],5.2)
  finish('Erandio • Las piedras de Axpe')
  road.finish()
  return (time,camera)=>{
    const p=camera?.position??camera
    afloat(time,!p||hypot(p.x-fx,p.z-fz)<650)
  }
}
