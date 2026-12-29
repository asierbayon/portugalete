import * as T from './three.js'
import {walkway} from './walkway.js'
import {walker} from './people.js'
import {villager} from './market.js'
import {movingParts} from './motion.js'
import {minutes} from './weather.js'

// Align the district with the line from Elíptica to Circular. The old
// Estación del Norte and the industrial quay have independent orientations.
const {sin,cos,hypot,atan2,PI}=Math
// Geodetic references projected with tools/relief.py, rounded to metres.
// Elíptica 43.26303 -2.93496, Circular 43.26129 -2.92736
// https://mapcarta.com/33032498 · https://mapcarta.com/W1111159511
// Albia 43.26292 -2.92826 and San Vicente 43.26362 -2.92784
// https://mapcarta.com/W28225493 · https://mapcarta.com/W28757167
// Foral 43.26218 -2.93207 marks the entrance. The centre of the model
// is set behind the pavement, as is the chamfer of Palacio Chávarri.
const via=-atan2(509,399),half=PI/2,sides=[-1,1],base=5.5
export const abandoPoint=(u,v)=>[1708+u*cos(via)+v*sin(via),9260-u*sin(via)+v*cos(via)]
const plaza='https://www.bilbao.eus/cs/Satellite?cid=1279141679036&language=es&pagename=Bilbaonet%2FPage%2FBIO_contenidoFinal'
function stop(id,name,u,v,r,text,a,b,height,tilt,label,url){
  const [x,z]=abandoPoint(u,v),[X,Z]=abandoPoint(a,b)
  return [name,x,z,r,text,[X,base+height,Z,atan2(x-X,Z-z),tilt],label,url,id]
}
export const bilbaoWestPoints=[
  stop('gran-via','La Gran Vía de Bilbao',337,0,49,
    'Sigue la doble hilera de árboles hacia la plaza Elíptica. A la izquierda está la nueva Diputación. Achúcarro, Alzola y Hoffmeyer presentaron en 1876 el plan del Ensanche, con esta avenida como eje.',
    499,-4,34,-.19,'El trazado de la Gran Vía · Ayuntamiento de Bilbao',plaza),
  stop('diputacion','Palacio de la Diputación',252,36,22,
    'Sobre el porche sobresale el balcón de piedra. Busca el escudo en la cornisa. El palacio de Luis Aladrén abrió sus puertas el 31 de julio de 1900.',
    276,-14,14,-.066,'Recorrido por el Palacio Foral · Diputación de Bizkaia','https://www.bizkaia.eus/es/web/comunicacion/noticias/-/news/detailView/aldundiak-foru-jauregia-ezagutzeko-ibilbide-birtuala-eskaintzen-du'),
  stop('chavarri','Palacio Chávarri',-66,-31,20,
    'Víctor Chávarri quiso que su residencia recordara la arquitectura flamenca. Mira las distintas formas de las ventanas y los remates de pizarra en el chaflán que da a la plaza.',
    -27,-14,16,-.079,'La casa de Víctor Chávarri · Bilbao Turismo','https://www.bilbaoturismo.net/BilbaoTurismo/es/edificios-emblematicos/palacio-chavarri'),
  stop('eliptica','Plaza Elíptica',0,0,39,
    'Aquí se cruzan los ejes del Ensanche. Desde arriba se distingue la elipse entre los caminos. Hacia San Mamés todavía quedaban huertas y parcelas libres. La vegetación y las fincas se han recreado libremente.',
    94,64,69,-.51,'El proyecto del Ensanche · Gobierno Vasco','https://www.euskadi.eus/gobierno-vasco/-/ensanche-de-bilbao/bilbao/camino-de-santiago/'),
  stop('albia','Jardines de Albia',523,-152,39,
    'Entra por los senderos curvos entre los árboles. En la antigua anteiglesia de Abando, la traza del Ensanche dejó un jardín junto a la iglesia de San Vicente.',
    589,-103,29,-.29,'Un jardín romántico · Open House Bilbao','https://www.openhousebilbao.org/jardines-de-albia/'),
  stop('san-vicente','San Vicente de Abando',532,-236,25,
    'Sigue los contrafuertes de la iglesia hasta la portada renacentista. Sobre ella se alza la espadaña de José María Basterra, terminada en 1894.',
    556,-190,16,-.098,'La iglesia y su espadaña · Ayuntamiento de Bilbao','https://www.bilbao.eus/cs/Satellite?c=BIO_Generico_FA&cid=3001189404&language=es&pageid=3000037886&pagename=Bilbaonet%2FBIO_Generico_FA%2FBIO_Generico'),
  stop('trueba','Antonio de Trueba',523,-152,7,
    'Fíjate en el pie izquierdo, que asoma por delante del pedestal. Mariano Benlliure representó al escritor con lápiz y cuartillas en un banco del parque. La estatua se inauguró en 1895 y Severino de Achúcarro diseñó la verja en 1897.',
    526,-139,5.1,-.169,'El monumento al poeta Antonio Trueba · Eusko Ikaskuntza (PDF)','https://www.eusko-ikaskuntza.eus/PDFAnlt/arte/23/23437453.pdf#page=7'),
  stop('circular','Plaza Circular',647,0,31,
    'La Gran Vía empieza delante de la estación. Mira hacia los andenes y sigue el camino que baja al puente del Arenal. Aquí todavía no está la estatua de don Diego.',
    582,6,23,-.264,'La estatua viajera · Periódico Bilbao (PDF)','https://www.bilbao.eus/bld/bitstream/handle/123456789/10691/pag08.pdf?sequence=1#page=1')
]
const pale=0xffe6be,stone=0xc6aa88,bronze=0x456152,oak=0x62402c,slate=0x445363,
  cream=0xf3d9b2,iron=0x303a3e,red=0xa44936,ash=0x856850,glassBlue=0x394959

export function buildBilbaoWest(kit){
  const {scene,obstacle,place,offset,b,add,rock,wall,H,G,cylinder,opening,inlay,glass,
    finish,tree,paint,coat,ground}=kit
  const roadPaint=paint(128,(r,g,shade)=>{
    for(let i=0;i<32;i++)for(let j=-1;j<16;j++)
      r(i%2*4+j*8,4*i,7.5,3.8,g(185+32*cos(i+j*425)))
  },29)
  const paving=walkway(scene,'Bilbao • Calles de Abando',new T.MeshLambertMaterial({
    map:roadPaint.map,color:roadPaint.map?0xe9d5b6:0xb79c79,side:T.DoubleSide,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
  const disk=new T.CylinderGeometry(.5,.5,1,16),parts={b,add,disk}
  const ball=new T.IcosahedronGeometry(.5,1),spire=new T.ConeGeometry(.5,1,8)
  const perches=scene.userData.perches??=[]
  let X,Z,A,Y
  function site(x,z,a,y=base){
    X=x;Z=z;A=a;Y=y
    place(x,y,z,a)
  }
  function block(u,v,a=0){site(...abandoPoint(u,v),via+a)}
  const point=(u,v)=>[X+u*cos(A)+v*sin(A),Z-u*sin(A)+v*cos(A)]
  function solid(u,v,w,d,h,under=0,a=0){obstacle(...point(u,v),w,d,Y+h,A+a,under?Y+under:0)}
  function seat(u,v,h){const [x,z]=point(u,v);perches.push({x,y:Y+h,z})}
  function people(u,v,a,i,dress=false){
    offset(u,.086,v,a)
    walker(parts,villager(i,dress),0,.072,0,.3*cos(i),0)
    offset(0,0,0)
  }
  function flat(x,z,h=.047){
    const [u,v]=point(x,z)
    return [u,Y+h,v,u/5,v/5]
  }
  function slab(u,v,w,d,h=.047){
    paving.quad(flat(u-w/2,v-d/2,h),flat(u-w/2,v+d/2,h),flat(u+w/2,v+d/2,h),flat(u+w/2,v-d/2,h))
  }
  function band(x,z,w,d,a,b,height=.07){
    const at=(i,t)=>flat(x+t*w*sin(i),z+t*d*cos(i),height)
    for(let i=0;i<68;i++){
      const t=PI*i/34,r=PI*(i+1)/34
      paving.quad(at(t,a),at(t,b),at(r,b),at(r,a))
    }
  }
  const masonry=(x,y,z,w,h,d,c=stone)=>add(rock(w,h,d),x,y,z,w,h,d,c)
  function pane(u,h,v,w,t,c=cream){
    b(u,h,v,w+.36,t+.36,.18,c)
    inlay(u,h,v+.111,w,t,glass)
    b(u,h,v+.129,.075,t,.067,oak)
    b(u,h+.11*t,v+.129,w,.071,.067,oak)
    b(u,h-t*.5-.19,v+.07,w+.62,.15,.46,stone)
  }
  function rail(u,h,v,w,d=1){
    b(u,h,v+d/2,w,.22,d,pale)
    b(u,h+1.12,v+d,w,.086,.091,iron)
    const n=Math.ceil(w/.28)
    for(let j=0;j<=n;j++)b(u+(j/n-.5)*w,h+.61,v+d,.044,1.07,.05,iron)
    for(const s of sides)b(u+s*w*.5,h+1.12,v+d*.5,.087,.089,d,iron)
  }
  function lamp(u,v){
    cylinder(u,.43,v,.41,.81,iron)
    cylinder(u,2.13,v,.132,3.71,iron)
    cylinder(u,3.94,v,.39,.2,iron)
    b(u,4.36,v,.393,.76,.393,0xffdfa0)
    add(spire,u,4.91,v,.86,.46,.86,iron)
  }
  // The axis is 50 m wide. Cross streets meet it at independent junctions.
  block(0,0)
  slab(-119,0,1524,48)
  for(const u of [-818,-664,-491,-328,-153,0,143,313,430,616]){
    const reach=u<0?202:u>520?83:214
    slab(u,0,u===0?22:14,2*reach,.052)
  }
  for(const s of sides){
    slab(-96,s*100,1456,14,.054)
    slab(-199,s*210,1254,14,.055)
    for(const a of [s*.78]){
      block(0,0,a)
      slab(0,0,420,14,.062)
    }
    block(0,0)
    for(let u=-843;u<593;u+=15){
      if(Math.abs(u)<124||[-818,-664,-491,-328,-153,143,252,313,430].some(v=>Math.abs(u-v)<10))continue
      tree(u,.056,s*17.2,6.6+1.4*cos(u*3.1),u%3===0)
      if(u%4===0)lamp(u+3,s*14)
    }
  }
  band(0,0,78,58,.65,1)
  band(647,0,39,39,.012,1)
  for(let i=0;i<24;i++){
    const a=PI*i/12
    if(i%3===0)continue
    tree(63*sin(a),.04,49*cos(a),6.6+i%3)
    if(i%2)lamp(71*sin(a),54*cos(a))
  }
  for(let i=0;i<15;i++){
    const a=2*PI*i/15
    if(i!==4&&i!==11)lamp(36*sin(a),36*cos(a))
  }
  finish('Bilbao • Gran Vía y las dos plazas')

  // Projecting porch with passage below the principal balcony. The
  // sculptural groups on the stone cornice are interpreted in silhouette.
  function deputation(){
    block(252,54,PI)
    masonry(0,11.86,0,61,23.72,49,0xdec09b)
    solid(0,0,61,49,24.3)
    for(const s of sides){
      masonry(s*25.52,12.25,.25,10.5,24.5,51,0xd3ad86)
      add(H,s*25.52,24.65,0,11.14,3.35,51.61,red)
      solid(s*25.52,0,11.14,51.61,28)
      seat(s*25.52,0,28)
      for(let j=0;j<10;j++){
        const x=s*(4.4+j*2.52)
        b(x,24.65,25.69,1.14,1.15,.85,pale)
      }
    }
    for(let i=0;i<4;i++){
      const z=i%2?30.54:i?24.55:26,w=i%2?47:60
      offset(0,0,0,i*half)
      for(const h of [.9,6.9,8.07,16.18,22.72,23.75])b(0,h,z-.14,w+.87,.45,h<22?.92:1.55,pale)
      for(let j=-6;j<=6;j++){
        if(!i&&Math.abs(j)<3)continue
        const u=j*w/13
        const depth=!i&&Math.abs(j)<5?24.56:z
        opening(u,1.36,depth,2.04,4.47,iron,true)
        pane(u,11.74,depth,2.09,4.51)
        pane(u,18.75,depth,1.81,2.41)
        if(!i)rail(u,9.25,depth,2.99,.76)
      }
    }
    offset(0,0,0)
    // The municipal street history records diamond-cut rustication on
    // Aladrén's 1900 palace. The courses follow the existing porch bays.
    // https://www.bilbao.eus/cs/Satellite?c=BIZ_Callejero_FA&cid=1272986829877&language=es&pageid=1272986939596&pagename=BilbaoIzan%2FBIZ_Callejero_FA%2FBIZ_Callejero
    const boss=new T.ConeGeometry(.5,1,4,1,true,PI/4).toNonIndexed()
    boss.computeVertexNormals()
    function rusticate(x,z){
      for(let j=0;j<8;j++){
        const h=1.35+j*.665
        b(x,h,z,1.52,.62,.16,stone)
        add(boss,x,h,z+.16,2.01,.18,.79,pale,0,0,half)
      }
    }
    for(const s of sides){
      for(const [x,z] of [[16.15,24.5],[21.1,25.75],[25.38,25.75]])rusticate(s*x,z)
    }
    masonry(0,16.42,25.82,21.7,17.41,3.65,stone)
    masonry(0,7.58,28.27,22.46,1.56,7.95,pale)
    solid(0,28.26,22.46,7.95,25.1,6.63)
    for(let i=-2;i<=2;i++){
      const u=i*4.31
      masonry(u,3.44,30.77,1.57,6.85,1.69,stone)
      rusticate(u,31.615)
      for(const h of [.53,6.48])b(u,h,30.77,1.82,.85,2.18,pale)
      solid(u,30.89,1.82,2.10,6.85)
      cylinder(u,11.82,27.96,.98,7.09,pale)
      for(const h of [8.52,15.25])masonry(u,h,27.93,1.42,.61,1.54,pale)
      add(ball,u,25.87,26.64,1.31,1.9,1.32,pale)
      if(i<2){
        opening(u+2.15,0,24.66,2.61,5.84,oak)
        opening(u+2.15,8.58,27.78,2.09,5.84,glassBlue,true)
        add(disk,u+2.15,19.41,27.8,2.88,.27,2.88,pale,0,0,half)
        add(disk,u+2.15,19.41,27.98,2.18,.18,2.18,iron,0,0,half)
      }
    }
    // The projecting viewing balcony has a stone balustrade.
    for(const h of [8.44,9.54])b(0,h,32,22.34,.24,.63,pale)
    for(let i=-20;i<=20;i++){
      const x=.54*i
      if(i%8===0||Math.abs(i)===20)b(x,8.99,32,.54,.99,.54,stone)
      else{
        cylinder(x,8.99,32,.18,.98,pale)
        add(ball,x,8.84,32,.37,.57,.37,pale)
      }
    }
    for(const s of sides){
      for(const h of [8.44,9.54])b(s*10.8,h,29.8,.63,.24,4.12,pale)
      for(let i=1;i<=7;i++)cylinder(s*10.8,8.99,32-.54*i,.23,.98,pale)
    }
    for(const h of [15.78,22.84,24.46])b(0,h,27.1,23.6,.69,3.03,pale)
    b(0,26.6,26.52,7.5,4.57,2.14,stone)
    for(const s of sides){
      b(s*2.82,29.24,26.58,6.42,.66,2.27,pale,0,-s*.44)
      for(let i=0;i<5;i++)add(ball,s*(4.58+.74*i),26.73-.32*i,27.05,1.4,1.88,1.85,pale)
      add(ball,s*2.49,28.58,27.93,.84,3.48,.93,cream,0,-s*.41)
    }
    add(ball,0,27.45,27.7,4.13,4.65,1.38,pale)
    b(0,27.23,28.45,.29,2.51,.15,bronze)
    for(const s of sides)b(s*.71,27.83,28.45,1.05,1.08,.14,bronze,0,s*.34)
    solid(0,26,8,3,30.91)
    seat(0,26,30.91)
    for(let i=0;i<7;i++)people((i-3)*2.21,34+sin(i),i,i,i%2===0)
    finish('Bilbao • Palacio de la Diputación')
  }
  deputation()
  function chavarri(){
    block(-73,-32,1.15)
    add(wall,0,9.12,0,31.8,18.42,20.2,0xbc6c4a)
    solid(0,0,32,20.4,25)
    for(let i=0;i<4;i++){
      const width=i%2?20.4:31.9,z=i%2?15.96:10.12
      offset(0,0,0,i*half)
      for(const h of [.9,4.87,5.28,10.06,14.61,18.17])b(0,h,z,width+.41,.29,.43,pale)
      for(let j=0;j<7;j++){
        const x=(j-3)*width/7
        if(!i&&j===3)opening(x,.09,z,2.1,4.12,oak)
        else pane(x,2.72,z,1.44,2.26,stone)
        pane(x,7.63,z,1.62+.42*cos(j+4*i),3.37)
        if((i+j)%3===0)rail(x,5.57,z,2.89)
        if(i===0&&j%2)opening(x,10.63,z,1.94,3.37,iron,true)
        else pane(x,12.41,z,1.66,2.38)
        pane(x,16.33,z,1.74,1.88)
      }
    }
    offset(0,0,0)
    add(G,0,18.35,0,21.56,6.65,32.85,slate,half)
    for(const s of sides){
      for(let k=0;k<8;k++){
        const w=9.6-k*1.1
        b(s*9.39,18.93+k*1.01,10.32,w,1.06,1.16,red)
        b(s*9.39,19.5+k*1.01,10.32,w+.38,.19,1.31,pale)
      }
      opening(s*9.39,19.16,10.96,2.21,3.86,iron,true)
      add(ball,s*9.39,27.15,10.33,.79,.78,.79,stone)
      b(s*13.4,22.26,-5.43,1.69,6.5,1.9,red)
      b(s*13.4,25.61,-5.43,1.86,.41,2.15,pale)
      for(let i=0;i<3;i++){
        const x=s*(2.36+3.33*i)
        b(x,20.04,-8.5,1.97,2.96,3.58,pale)
        add(G,x,21.51,-8.5,2.31,1.54,4.01,slate)
      }
    }
    // A projecting, many-sided bay carries the conical corner roof.
    for(const [x,z,r,h] of [[15.88,9.84,2.78,10.12],[-15.82,-9.41,2.08,7.53]]){
      add(disk,x,10,z,r*2,20,r*2,0xd78d5a)
      for(const y of [5,10,14.63,19.7])cylinder(x,y,z,2*r+.63,.46,pale)
      for(let i=0;i<8;i++){
        const a=i*PI/4
        offset(x,0,z,a)
        for(let j=0;j<3;j++)pane(0,7.47+4.58*j,r,1.15,2.36)
      }
      offset(0,0,0)
      add(spire,x,20+h/2,z,2*r+1.01,h,2*r+1.01,slate)
      cylinder(x,h+20.4,z,.15,1.35,iron)
      solid(x,z,2*r,2*r,h+20.95)
      seat(x,z,h+20.95)
    }
    seat(0,0,25)
    finish('Bilbao • Palacio Chávarri')
  }
  chavarri()
  function albia(){
    block(523,-152)
    // The paths curve round the bronze, retaining a central tree-free view.
    band(0,0,53,35,.914,1)
    slab(0,0,10,94)
    slab(0,0,142,8)
    // Abaitua, MVB/ABA-00874, c.1900: low iron edging and slatted
    // benches. The four lawns are fitted to the paths, not surveyed.
    // https://www.eusko-ikaskuntza.eus/PDFAnlt/riev/56/56741762.pdf#page=10
    for(const s of sides)for(const t of sides){
      const x=22*s,z=14*t
      add(disk,x,.02,z,30,.19,16,0x82934c)
      for(let j=0;j<16;j++){
        const a=j*PI/8,c=a+PI/8
        const u=x+15*sin(a),v=z+8*cos(a)
        const dx=15*(sin(c)-sin(a)),dz=8*(cos(c)-cos(a))
        cylinder(u,.26,v,.079,.53,iron)
        b(u+dx/2,.43,v+dz/2,hypot(dx,dz),.055,.052,iron,atan2(-dz,dx))
      }
    }
    for(let i=0;i<40;i++){
      const a=i*PI/20
      if(i%10<2||i%10>8)continue
      const x=61*sin(a),z=42*cos(a)
      tree(x,0,z,9+i%6)
      if(i%2===0)tree(.7*x,0,.7*z,6+i%5)
      if(i%4===0)lamp(x*.83,z*.83)
      if(i%3===0){
        const bx=47*sin(a),bz=30*cos(a)
        offset(bx,.04,bz,a)
        for(const s of sides){
          b(s*1.09,.29,0,.14,.56,.45,iron)
          b(s*1.09,.87,-.25,.09,.83,.09,iron)
        }
        for(let j=0;j<3;j++){
          b(0,.56,.21*(j-1),2.65,.11,.19,oak)
          b(0,.8+.21*j,-.29,2.65,.17,.09,oak)
        }
        solid(bx,bz,2.65,.63,1.35,0,a)
        offset(0,0,0)
      }
    }
    // Achúcarro's fence (1897), the Ereño plinth and Benlliure's
    // 1895 bronze. The relief and wrought iron are simplified.
    // https://www.eusko-ikaskuntza.eus/PDFAnlt/arte/23/23437453.pdf#page=9
    // https://www.bilbaoturismo.net/BilbaoTurismo/es/arte-al-aire-libre/antonio-trueba
    for(let i=0;i<4;i++){
      offset(0,0,0,i*half)
      b(0,.17,2.5,5,.25,.24,stone)
      for(const h of [.4,1])b(0,h,2.5,5,.058,.068,iron)
      for(let j=-10;j<10;j++){
        const x=j*.25,w=j%5?.038:.092
        b(x,.69,2.5,w,.87,w,iron)
        if(j%5===0)add(ball,x,1.15,2.5,.15,.19,.15,bronze)
      }
    }
    offset(0,0,0)
    solid(0,0,5.24,5.24,1.24)
    const marble=0xb9806e
    masonry(0,.18,0,3.33,.36,2.77,stone)
    masonry(0,.54,0,2.95,.36,2.43,marble)
    masonry(0,1.46,0,2.2,1.48,1.68,marble)
    masonry(0,2.32,0,2.45,.24,1.87,marble)
    b(0,1.16,.85,1.82,.73,.083,bronze)
    add(ball,-.46,1.24,.91,.26,.33,.13,0x688477)
    b(-.16,1.27,.91,.53,.095,.07,0x688477,0,.33)
    for(let j=0;j<16;j++){
      const a=j*PI/8
      add(ball,.48*sin(a),1.87+.23*cos(a),.85,.29,.12,.17,bronze,0,-a)
    }
    offset(0,.76,0)
    for(const s of sides){
      b(.8*s,2.08,0,.13,.8,.69,bronze)
      b(.8*s,2.86,-.34,.097,.87,.12,bronze)
    }
    for(let i=0;i<3;i++)b(0,2.69+.22*i,-.37,2.12,.18,.1,bronze)
    b(0,2.47,0,2.12,.17,.89,bronze)
    add(ball,0,2.99,0,.84,1.35,.67,bronze,0,.04,-.15)
    add(ball,.05,3.81,-.053,.52,.62,.56,bronze)
    for(const s of sides){
      b(.19*s,2.59,.48,.27,.25,.86,bronze)
      b(.19*s,2.11,.74+s*.095,.24,.92,.28,bronze,0,.06,-s*.22)
      b(.19*s,1.74,.84+s*.21,.28,.16,.41,bronze)
      b(.37*s,3.04,.24,.21,.23,.69,bronze,0,0,.64)
    }
    b(.11,2.78,.74,.58,.07,.45,bronze,0,.12,-.39)
    b(-.25,2.89,.59,.041,.44,.041,bronze,0,.58)
    offset(0,0,0)
    seat(0,0,4.88);solid(0,0,3.33,2.77,4.88)
    for(let j=0;j<11;j++)people(j%2?-2:1,23+j*1.91,j*.97,j,j%3===0)
    block(532,-236,.39)
    slab(0,27,42,18)
    masonry(0,9,0,25,18,44,0xd2ba94)
    add(H,0,18,0,26.8,5.54,45.21,0xa05e40)
    solid(0,0,25,44,23.54)
    for(const v of [-8,0,8])seat(0,v,23.54)
    for(const s of sides){
      for(let j=-2;j<=2;j++)masonry(s*12.69,7.78,j*9.92,2.05,15.56,1.47,stone)
      for(let j=-2;j<2;j++){
        offset(s*12.5,0,(j+.5)*9.92,s*half)
        opening(0,7.02,0,3.1,8.48,glassBlue,true)
      }
      offset(0,0,0)
      masonry(s*10.51,8.49,22.37,1.88,16.98,2.32,stone)
      opening(s*7.26,8.14,22,1.81,6.36,iron,true)
      cylinder(s*3.47,4.51,22.6,.76,9,stone)
      b(s*2.08,10.27,22.8,4.73,.61,1.33,pale,0,-s*.44)
    }
    opening(0,.06,22.21,5.29,8.11,oak)
    add(disk,0,14.04,22.15,4.26,.37,4.26,pale,0,0,half)
    add(disk,0,14.04,22.39,3.71,.31,3.71,glassBlue,0,0,half)
    for(let i=0;i<6;i++)b(0,14.04,22.59,.14,3.76,.11,pale,0,i*PI/6)
    masonry(0,20.09,21.64,14,4.44,2.12)
    b(0,22.41,21.64,15.44,.55,2.68,pale)
    for(const x of [-4.56,0,4.56]){
      masonry(x,25.82,21.64,1.43,6.55,1.92)
      add(spire,x,29.52,21.64,1.49,2.81,1.49,stone)
    }
    for(const s of sides){
      b(s*2.59,29.98,21.64,6.43,.78,2.51,pale,0,-s*.53)
      add(spire,s*2.29,25.23,21.64,2.36,2.72,2.36,bronze)
      cylinder(s*2.29,24,21.64,2.22,.19,bronze)
      cylinder(s*2.29,27.08,21.64,.15,1.77,iron)
      b(s*2.29,27.77,21.64,3.21,.38,.45,oak)
    }
    b(0,32.92,21.64,.23,3.69,.2,iron)
    b(0,33.49,21.64,2.26,.23,.2,iron)
    solid(0,21.64,11.44,2.5,32)
    solid(0,21.64,.31,.3,34.77)
    seat(0,21.64,34.77)
    finish('Bilbao • Jardines de Albia y San Vicente')
  }
  albia()
  // Painted windows on the background blocks allow whole streets to share
  // a draw call, while the nearer shopfronts and balconies project in relief.
  const fronts=paint(512,(r,g,shade)=>{
    r(0,0,512,512,g(241))
    for(let i=0;i<5;i++){
      const y=102*i
      r(0,y,512,7,g(181));r(0,y+7,512,3,g(255))
      for(let j=0;j<6;j++){
        const x=85*j+17
        r(x-1,y+18,51,75,g(159))
        r(x-4,y+11,58,8,g(249))
        r(x-1,y+85,53,6,g(254))
        shade(x+4,y+21,41,63,[[0,'#2a3841'],[.47,'#7e94a1'],[1,'#425559']])
        for(let l=0;l<=2;l++)r(x+3+20*l,y+20,3,64,'#e1d8ca')
        r(x+4,y+42,42,3,'#c7c7bb')
        r(x+4,y+21,42,8+j%3*5,'#342c2884')
        if(i>0&&i<4&&j%2){
          r(x-4,y+64,59,3,'#30332e')
          for(let l=0;l<=10;l++)r(x-4+l*5.7,y+67,1.6,18,'#292d2b')
        }
      }
    }
  },14)
  const facade=coat(new T.BoxGeometry(),fronts)
  function house(u,v,a,w,d,i){
    block(u,v,a)
    const h=13.7+1.94*(i%4)
    add(facade,0,h*.5,0,w,h,d,[0xeed6aa,0xe6bb96,0xbe7862,0xdfd7c0,0xd7c799,0xc3b399][i%6])
    b(0,1.81,d/2,w,3.62,.36,ash)
    for(let j=-2;j<=2;j++){
      const x=j*w/5
      inlay(x,1.61,d/2+.21,w*.16,3,glass)
      b(x,3.29,d/2+.24,w*.18,.34,.15,oak)
      if(j===0&&i%3===0)b(x,3.28,d/2+1.04,w*.28,.14,1.85,bronze,0,0,.26)
    }
    b(0,h,0,w+.57,.33,d+.5,stone)
    add(H,0,h+.16,0,w+.8,3.74,d+.71,[0xa05739,0x95614c,0x9b4835,0x865747,slate][i%5])
    b(w*.31,h+2.42,-d*.29,1.07,2.77,.91,red)
    b(w*.31,h+3.81,-d*.29,1.31,.29,1.09,ash)
    solid(0,0,w,d,h+3.9)
    seat(0,0,h+3.9)
    if(i%2===0){
      const x=w*.27
      b(x,h*.47+2,d*.5+.62,3.18,h-4.39,1.67,pale)
      for(let j=1;j<=3;j++)inlay(x,4+(h-4)*(j-.5)/3,d*.5+1.51,2.84,(h-5)/3-.49,glass)
      b(x,h-.41,d*.5+.86,3.45,.31,1.91,ash)
    }
  }
  let order=0
  for(const [a,b] of [[-818,-664],[-664,-491],[-491,-328],[-328,-153],[-153,0],[0,143],[143,313],[313,430],[430,616]]){
    const count=Math.floor((b-a-24)/19),w=(b-a-24)/count
    for(const s of sides)for(const d of [38,79,123,195]){
      for(let j=0;j<count;j++){
        const u=a+12+(j+.5)*w,v=d*s,i=order++
        if(Math.abs(u)<115&&d<60||Math.abs(u)<35&&d<84)continue
        if(Math.abs(Math.abs(u)-d)<26&&d<=155)continue
        if(u>425&&v< -104||u>192&&u<312&&s>0&&d<100)continue
        if(u< -320&&i%6!==0||u< -160&&i%3===0||d>100&&i%4===0)continue
        house(u,v,(d===38||d===123)===(s>0)?PI:0,w-.39,18.3,i)
      }
    }
  }
  block(0,0)
  for(let i=0;i<21;i++)people(134+i*21+4*sin(i),i%2?12:-12,half*(i%2?1:-1),i,i%3===0)
  paving.finish()
  finish('Bilbao • Primeras manzanas del Ensanche')
}
