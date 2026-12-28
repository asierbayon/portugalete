import * as T from './three.js'
import {along,heading} from './sestao-plan.js'
import {walker,outfit} from './people.js'

const {PI,cos,sin}=Math,half=PI/2,sides=[-1,1]
const pale=0xefdcb4,stone=0xc39f78,shadow=0x7d695b,ash=0xab9987,iron=0x343539,
  wood=0x653924,tile=0x984a34,bronze=0xad8243,slate=0x4c5556
const [tx,tz]=along(-338,-172),[ex,ez]=along(-358,-172)
export const sestaoExtras=[
  ['La portada del camposanto',-333,1294,19,
    'Busca el reloj de arena alado bajo el frontón. Por el arco central se llega a la capilla entre cipreses. Casto de Zavala dirigió las obras del nuevo cementerio en 1890.',
    [-311,71,1302,-1.222,-.11],'Portada y capilla · Gobierno Vasco',
    'https://www.euskadi.eus/gobierno-vasco/-/portada-del-cementerio-de-sestao/sestao/camino-de-santiago/','camposanto'],
  ['La casa consistorial de Sestao',-201,1610,23,
    'La casa consistorial de 1879 tiene tres arcos bajo el balcón corrido. A un lado se alza Santa María. Su aspecto anterior al incendio de 1917 es una interpretación.',
    [-187,81,1654,-.31,-.17],'El edificio de Julio Saracíbar · En Sestao',
    'https://www.ensestao.com/servicios/ayuntamiento-sestao/20230220113754014867.html','casco-sestao'],
  ['El castillo de Sestao',-232,1663,18,
    'En las cuatro esquinas de esta casa torre sobresalen pequeñas garitas de piedra. Fíjate en las aspilleras y en las ventanas desiguales. Derribaron el edificio en 1931.',
    [-206,80,1643,-2.226,-.168],'La torre en 1918 · Indalecio Ojanguren, en Artigrama (PDF)',
    'https://papiro.unizar.es/ojs/index.php/artigrama/article/download/8118/6814/28557#page=7','castillo-sestao'],
  ['El paso de carruajes de Chávarri',tx,tz,17,
    'Pasa bajo el arco del número 27. Este grupo de cuatro casas, promovido en 1890, reunía 45 viviendas. Sobre los balcones del cuarto piso asoman las buhardillas.',
    [ex,7.36,ez,half-heading,.066],'Las viviendas de Txabarri 25 a 31 · Sestao Berri',
    'https://www.sestaoberri.eus/viviendas-para-obreros-y-pequena-burguesia/','txabarri']
]

// Sites of the old municipal centre and the cemetery on Las Llanas.
// Coordinates converted from the municipal inventory into bridge metres.
// https://www.contratacion.euskadi.eus/webkpe00-kpeperfi/es/contenidos/anuncio_contratacion/expjaso17982/es_doc/adjuntos/pliego_bases_tecnicas1.pdf#page=21
export function oldSestao(kit,road,plant){
  const {scene,obstacle,place,offset,add,b,rock,wall,H,G,S,cylinder,opening,inlay,glass,finish}=kit
  const disk=new T.CylinderGeometry(.5,.5,1,16),bell=new T.CylinderGeometry(.29,.5,1,12)
  const vase=new T.SphereGeometry(.5,8,6),parts={b,add,disk}
  const spire=new T.ConeGeometry(.5,1,8)
  const dome=new T.SphereGeometry(.5,12,6,0,PI*2,0,half)
  let x,y,z,a
  function site(X,Y,Z,A=0){x=X;y=Y;z=Z;a=A;place(x,y,z,a)}
  function at(u,v){return [x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]}
  function solid(u,v,w,d,h,under=0){obstacle(...at(u,v),w,d,y+h,a,under?y+under:0)}
  function perch(u,v,h){
    const [x,z]=at(u,v)
    scene.userData.perches.push({x,y:y+h,z})
  }
  function slab(l,r,s,t,h=.04){
    const point=(u,v)=>{
      const [x,z]=at(u,v)
      return [x,y+h,z,x/23,z/23]
    }
    road.quad(point(l,s),point(l,t),point(r,t),point(r,s))
  }
  function masonry(u,h,v,w,l,d,c=stone){add(rock(w,l,d),u,h,v,w,l,d,c)}
  function urn(u,h,v){
    cylinder(u,h+.11,v,.62,.22,shadow)
    add(vase,u,h+.56,v,.65,.83,.65,pale)
    cylinder(u,h+.93,v,.69,.12,stone)
    add(S,u,h+1.14,v,.32,.49,.32,pale)
  }
  function cross(u,h,v,r,c){
    b(u,h+.8*r,v,.114*r,r*1.6,.129*r,c)
    b(u,h+1.09*r,v,1.02*r,.13*r,.132*r,c)
  }
  // Radial voussoirs leave actual air beneath the arch. The collision
  // ceiling uses a conservative clearance below the keystone.
  function arch(u,h,v,r,d,thickness=.46){
    const count=21
    for(let i=0;i<count;i++){
      const angle=(i+.5)*PI/count,R=r+thickness/2
      b(u+R*cos(angle),h+R*sin(angle),v,thickness,(r+thickness)*PI/count+.018,d,
        i%2?pale:stone,0,angle)
      const xx=r*cos(angle),yy=r*sin(angle)
      const fill=r+.18-yy
      b(u+xx,h+yy+fill/2,v,PI*r*sin(angle)/count+.09,fill,d*.84,stone)
    }
    b(u,h+r+.27,v,.42,.76,d+.19,pale)
  }
  function grille(u,h,v,w){
    b(u,h+.09,v,w,.095,.082,iron)
    b(u,h+1.04,v,w,.099,.098,iron)
    const n=Math.ceil(w/.21)
    for(let i=0;i<=n;i++)b(u+w*(i/n-.5),h+.54,v,i%6?.042:.08,1.05,.061,iron)
  }
  function pane(u,h,v,w,l){
    b(u,h,v,w+.31,l+.37,.19,pale)
    inlay(u,h,v+.112,w,l,glass)
    b(u,h,v+.14,.079,l,.08,wood)
    b(u,h+l*.5+.22,v+.088,w+.57,.16,.42,stone)
    b(u,h-l*.5-.14,v+.11,w+.49,.18,.4,pale)
  }
  function neighbour(u,v,angle,i,dress=false){
    offset(u,.05,v,angle)
    walker(parts,{...outfit(i),skin:0xc38d6e,hat:i%2?iron:0x805631,coat:i%2?0x423e3d:0x4a5656,
      dress,frock:[0x884735,0x3e594b,0x304355][i%3],blouse:i%2},0,.093*sin(i),0,.28*cos(i),0)
  }

  // A new burial ground outside the old parish. Third and fourth vases
  // frame the two smaller, lintelled doorways in the gatehouse.
  site(-333,65.72,1294,half)
  slab(-3.2,3.2,-61,18)
  slab(-38,38,-42,-37)
  slab(-12,12,-7,7,.056)
  for(const s of sides){
    masonry(s*39,1.05,-41,.6,2.4,82,ash)
    masonry(s*23.4,1.05,0,31.2,2.4,.65,ash)
    b(s*39,2.23,-41,.84,.16,82,pale)
    b(s*23.4,2.23,0,31.2,.16,.84,pale)
    solid(s*39,-41,.61,82,2.31)
    solid(s*23.4,0,31.2,.66,2.31)
    for(const u of [3.18,7.31]){
      masonry(s*u,2.63,0,1.25,5.29,1.86)
      b(s*u,.51,0,1.46,1.03,2.04,ash)
      b(s*u,2.93,1,.68,3.94,.34,pale)
      b(s*u,4.91,1,.91,.26,.56,stone)
      b(s*u,5.14,1,1.19,.25,.71,pale)
      for(const k of sides)add(disk,s*u+.387*k,4.92,1.34,.31,.25,.31,ash,0,0,half)
      urn(s*u,6.32,0)
      solid(s*u,0,1.48,2.12,7.73)
    }
    masonry(s*5.25,4.76,0,3.23,2.76,1.72)
    b(s*5.25,3.45,0,3.17,.23,2.14,pale)
    b(s*5.25,5.42,0,5.5,.25,2.34,pale)
    b(s*5.25,6.25,0,5.55,.18,2.25,pale)
    for(let i=-5;i<=5;i++){
      b(s*5.25+i*.23,1.68,0,.071,3.22,.08,iron)
      add(spire,s*5.25+i*.23,3.22,0,.19,.3,.19,iron)
    }
    for(const h of [.38,2.83])b(s*5.25,h,0,3,.12,.12,iron)
    solid(s*5.25,0,2.91,1.81,6.37)
    for(let i=0;i<6;i++)for(let j=0;j<7;j++){
      const u=s*(9+i*4.77),v=-9-j*9.67
      if(j===3||i===5&&j%2)continue
      const color=[pale,stone,ash][(i+j)%3]
      b(u,.15,v,2.16,.33,3.92,color)
      b(u,.32,v,1.78,.11,3.58,0x695441)
      b(u,.56,v-1.42,.84,.91,.58,color)
      cross(u,1.01,v-1.42,.57+(i%3)*.17,iron)
      add(S,u,.51,v,.88,.42,1.25,0x56703b)
      solid(u,v-1.42,.85,.58,2.42)
    }
  }
  masonry(0,1.05,-82,78,2.4,.6,ash)
  solid(0,-82,78,.6,2.25)
  arch(0,3.15,0,2.55,2.21)
  solid(0,0,5.1,2.31,7.84,4.71)
  b(0,6.12,0,7.79,.67,2.24,stone)
  b(0,6.46,0,8.29,.19,2.4,pale)
  add(G,0,6.52,0,8.42,1.7,2.39,stone)
  for(const s of sides){
    b(s*2.08,7.37,0,4.66,.25,2.63,pale,0,-s*.386)
    add(S,s*.59,7.2,1.22,.98,.29,.26,ash,0,s*.44)
    add(spire,0,7.1+s*.15,1.27,.52,.33,.41,bronze,0,s===1?PI:0)
  }
  cross(0,8.29,0,1,iron)
  solid(0,0,.19,.19,9.89,4.71)
  perch(0,0,9.89)
  offset(0,0,-66)
  masonry(0,3.25,0,11,6.53,15)
  add(G,0,6.49,0,11.86,2.53,15.56,tile)
  solid(0,-66,11.8,15.6,9)
  opening(0,.1,7.56,3,4.74,wood)
  for(const s of sides){
    urn(s*5.29,6.57,7.45)
    masonry(s*1,9.07,7.34,.64,2.62,.76)
    for(let i=-1;i<2;i++)add(disk,s*5.54,4,i*4,1,.085,1,slate,0,half)
  }
  arch(0,10.15,7.34,.74,.91,.33)
  add(bell,0,9.8,7.34,1.08,1.13,1.08,bronze)
  cross(0,11.41,7.34,.81,iron)
  solid(0,-58.66,2.64,.95,12.71)
  perch(0,-58.66,12.71)
  for(const s of sides)for(let i=0;i<5;i++)plant(...at(s*5.44,-9-i*11.3),9.2+sin(i))
  finish('Sestao • portada, capilla y cipreses')

  // The tower, church and town hall shared the old centre. The tower is
  // interpreted from Ojanguren's photograph of 1918 (AGG-GAO OA02873).
  site(-201,66.55,1610)
  slab(-58,24,-17,73)
  masonry(0,7.81,0,24,7.66,15)
  masonry(0,2.07,-1.97,24,4.13,11.08,shadow)
  solid(0,-1.97,24,11.08,11.65)
  solid(0,5.58,24,4.14,11.65,3.85)
  for(const s of sides){
    masonry(9.71*s,2.07,5.51,4.58,4.16,4.16)
    solid(9.71*s,5.51,4.58,4.16,4.16)
    masonry(2.42*s,1.28,7,.94,2.56,1.45)
    solid(2.42*s,7,.94,1.45,2.56)
  }
  for(const u of [-4.84,0,4.84]){
    arch(u,2.23,7,1.96,1.51)
    opening(u,.19,3.62,1.84,3.23,wood)
  }
  for(const s of sides){
    offset(0,0,s*7.55,s===1?0:PI)
    for(let i=-2;i<=2;i++){
      const u=i*4.84
      pane(u,6.76,0,1.74,2.86)
      pane(u,10.01,0,1.55,1.68)
      if(Math.abs(i)===2||s===-1)pane(u,2.24,0,1.32,2.3)
    }
    for(const h of [4.67,8.63,11.63])b(0,h,0,24.45,.19,.73,pale)
    offset(s*12,0,0,s*half)
    for(let k=-1;k<=1;k++)for(let i=0;i<3;i++)pane(k*4.1,[2.24,6.76,10.01][i],0,1.44,i===1?2.54:1.75)
    for(const h of [4.67,8.63,11.63])b(0,h,0,15.3,.19,.73,pale)
  }
  offset(0,0,0)
  b(0,5.06,8.4,15.21,.34,1.92,pale)
  grille(0,5.24,9.26,14.95)
  for(let i=-3;i<=3;i++)b(i*2.25,4.74,8.14,.36,1.51,.44,stone,0,0,-.82)
  add(H,0,11.67,0,16.04,3.18,25.22,tile,half)
  add(G,0,11.72,6.3,10.18,2.2,3.44,pale)
  add(disk,0,12.41,8.13,1.11,.24,1.36,bronze,0,0,half)
  solid(0,0,25.21,16.04,14.86,11.52)
  perch(0,0,14.86)
  for(let i=0;i<8;i++)neighbour(-13+i*3,14+sin(i)*3,i,i,i%2)
  for(const u of [-39,-20,13]){
    for(const v of (u===13?[32,43,54]:[32,43])){
      offset(u,0,v)
      b(0,.59,0,3,.17,.62,wood)
      b(0,.94,-.29,3,.47,.12,wood)
      for(const s of sides)b(s*1.19,.34,0,.18,.55,.42,iron)
    }
  }
  for(const u of [-46,-15,16])for(const v of [31,43,54])plant(...at(u,v),7.4)

  site(-232,66.55,1663)
  masonry(0,7,0,14.6,14,14.6,0x9e8a70)
  solid(0,0,14.6,14.6,14.28)
  add(H,0,13.69,0,14.56,1.9,14.56,shadow)
  solid(0,0,9,10,15.58)
  perch(0,0,15.58)
  for(let face=0;face<4;face++){
    const angle=face*half
    offset(sin(angle)*7.3,0,cos(angle)*7.3,angle)
    for(let j=-5;j<=5;j++){
      b(1.16*j,13.59,0,.39,.6,.81,stone)
      b(1.16*j,13.23,0,.31,.31,.67,shadow)
    }
    b(0,14.03,0,14.6,.42,1.1,stone)
    for(let i=-1;i<=1;i++){
      const u=i*4.2+.49*sin(face)
      if(!i&&face%2===0)opening(u,.06,.12,1.98,3.27,wood)
      else b(u,2.53,0,.16,1.44,.15,iron)
      if(i!==0||face!==1)opening(u,9.07+i*.29,.09,.93,1.65,iron)
      b(u-.51,6.69,.06,.58,1.46,.22,shadow)
      b(u-.51,6.71,.19,.24,1.13,.09,iron)
    }
  }
  offset(0,0,0)
  for(const u of [-7,7])for(const v of [-7,7]){
    add(spire,u,11.38,v,2.67,2.87,2.67,shadow,0,PI)
    cylinder(u,14.3,v,2.69,3.43,stone)
    for(const h of [12.69,15.77,16.09])cylinder(u,h,v,2.86,.24,shadow)
    for(let j=0;j<8;j++){
      const t=PI*j/4
      b(u+sin(t)*1.12,16.48,v+cos(t)*1.12,.52,.64,.41,stone,t)
      b(u+sin(t)*1.34,14.77,v+cos(t)*1.34,.12,.83,.13,iron,t)
    }
    solid(u,v,2.84,2.84,16.8)
    perch(u,v+1.12,16.8)
  }
  for(const s of sides){
    masonry(11.45*s,.58,0,.54,1.19,23,ash)
    masonry(7*s,.58,-11.44,9,1.19,.54,ash)
    solid(11.45*s,0,.54,23,1.18)
    solid(7*s,-11.44,9,.54,1.18)
  }
  masonry(0,.58,11.44,23,1.19,.54,ash)
  solid(0,11.44,23,.54,1.19)

  // A conjectural pre-fire parish, deliberately without the later porch.
  // https://www.ensestao.com/que-ver-en-sestao/parroquia-santa-maria/20220309140132014331.html
  site(-241,66.55,1612)
  masonry(0,5.71,0,17,11.45,31,ash)
  add(G,0,11.46,0,18,4,32,tile)
  solid(0,0,18,32,15.46)
  perch(0,0,15.46)
  opening(0,.14,15.55,3.57,5.14,wood)
  add(disk,0,8.99,15.66,3.74,.34,3.74,pale,0,0,half)
  add(disk,0,8.99,15.87,3.24,.16,3.24,slate,0,0,half)
  for(let i=0;i<6;i++)b(0,8.99,15.99,3.14,.13,.14,pale,0,PI*i/6)
  for(const s of sides){
    offset(8.5*s,0,0,s*half)
    for(let j=-2;j<=2;j++){
      opening(j*5.94,5,.06,2.08,4.64,slate,true)
      masonry(j*5.94-2.96,4.6,.43,.86,9.2,1.64)
    }
  }
  offset(-8.5,0,13.4)
  masonry(0,8.23,0,5.6,16.5,5.6)
  b(0,16.53,0,6.42,.45,6.42,pale)
  for(const u of [-2.32,2.32])for(const v of [-2.32,2.32])masonry(u,18.86,v,.88,4.32,.88,stone)
  add(bell,0,18.57,0,2.36,2.11,2.36,bronze)
  b(0,21.13,0,6.34,.37,6.34,pale)
  add(dome,0,21.29,0,6.18,6.71,6.18,slate)
  cross(0,24.55,0,1.45,iron)
  solid(-8.5,13.4,6.36,6.36,24.63)
  solid(-8.5,13.4,.28,.28,26.87)
  perch(-8.5,13.4,26.87)
  finish('Sestao • Ayuntamiento, Santa María y casa torre')

  // Four houses share a continuous cornice. The centre of the passage is
  // kept open through both façades and the entire depth of the ground floor.
  site(tx,5.25,tz,heading-half)
  slab(-3.1,3.1,-28,7)
  slab(-25,38,7,10)
  for(const s of sides){
    offset(0,0,0)
    const w=s<0?22:35
    const u=s*(w/2+2.94)
    masonry(u,2.4,0,w,4.84,12.58,ash)
    solid(u,0,w,12.6,4.87)
    offset(0,0,s*5.96,s===1?0:PI)
    arch(0,2.08,0,2.94,1.08)
    for(const k of sides){
      b(k*3.13,1.13,.37,.73,2.27,.55,pale)
      b(k*3.13,2.17,.37,.95,.25,.71,stone)
    }
  }
  offset(0,0,0)
  add(wall,6.5,11.44,0,62.88,13.16,12.5,0xd4a379)
  solid(6.5,0,62.88,12.5,18.05,4.65)
  add(G,6.5,18,0,13.52,3.21,64.16,tile,half)
  solid(6.5,0,64.16,13.5,21.21,17.87)
  for(let i=-1;i<3;i++)perch(i*14,0,21.21)
  for(const s of sides){
    offset(6.5,0,6.29*s,s===1?0:PI)
    for(const h of [4.84,8.06,11.34,14.61,18.02])b(0,h,0,63.4,.22,.52,pale)
    for(let i=0;i<20;i++){
      const u=(i-9.5)*3.11
      if(Math.abs(u+6.5*s)>4.4)opening(u,.12,.12,1.73,3.56,i%3?wood:slate)
      for(let j=0;j<4;j++){
        const h=j*3.27+6.49
        pane(u,h,0,1.46,2.16)
        if((i+j)%3&&s===1){
          b(u,h-1.28,.53,2.26,.19,1.11,stone)
          grille(u,h-1.18,1.03,2.24)
          for(const k of sides)b(u+1.09*k,h-.15,.56,.073,.08,1.05,iron)
        }
      }
      if(i%2){
        b(u,18.86,-1.62,1.81,1.7,2.64,pale)
        add(G,u,19.7,-1.62,2.3,.81,3.17,tile)
        inlay(u,18.91,-.28,1.07,1.31,glass)
      }
    }
    for(const i of [-31,-15.7,-.06,15.7,31]){
      b(i,11.27,.26,.61,12.77,.67,stone)
      b(i,17.66,.35,.98,.44,.78,pale)
      b(i,5.26,.31,.89,.73,.77,pale)
    }
  }
  for(const s of sides){
    offset(6.5+s*31.44,0,0,s*half)
    for(let i=-1;i<=1;i++)for(let j=0;j<4;j++)pane(i*3.37,6.49+j*3.27,0,1.33,2)
  }
  for(const s of sides){
    neighbour(s*3.92,7.36,-s*half,3+s,s===1)
    neighbour(s*2.52,-9,half+s,6+s)
  }
  finish('Sestao • el arco de Chávarri')
}
