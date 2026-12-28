// The chapel, castle and ironworks are projected onto the bridge axes
// (tools/relief.py). The shoreline and the river bends are interpretations.
const {hypot,min,max,sin,abs}=Math
function ease(t){
  t=min(1,max(0,t))
  return t*t*(3-2*t)
}
export const beachLine=x=>-6885-.00043*(x+5050)**2+5*sin(x/51)
export function arenaSand(x,z){
  if(x< -5440||x> -4530||z< -7100||z> -6650)return 0
  const d=z-beachLine(x)
  return ease((x+5440)/92)*ease((-4530-x)/96)*
    (1-ease((d-89-11*sin(x/37))/87))*(.61+.39*ease(d/24))
}
function dunes(x,z,h){
  const d=z-beachLine(x)
  const sand=.044*d+ease(d/102)*(1.6*sin(x/27+d/16)+.68*sin(x/11-d/9))
  const blend=ease((x+5440)/90)*ease((-4530-x)/82)*ease((z+7168)/90)*(1-ease((d-101)/112))
  h+=(max(-3,sand)-h)*blend
  const r=hypot(x+5527,z+6965)
  return h+(17-h)*(1-ease((r-12)/32))
}
function castle(x,z,h){
  return h+(11-h)*(1-ease((hypot(x+6043,z+4432)-54)/76))
}
export const stream=z=>19+sin(z/24)*6
// Shared water footprint for the renderer and for swimming below the bridge.
export function muskizWater(x,z){
  const v=z+2627
  if(v< -136||v>110||abs(x+8880)>16)return 0
  const i=Math.min(108,Math.floor(v/2)*2)
  const center=stream(i)+(stream(i+2)-stream(i))*(v-i)/2
  return abs(x+8899-center)<=9?32.36:0
}
function forge(x,z,h){
  const u=x+8899,v=z+2627
  const bank=abs(u-stream(v))
  const channel=34-3.1*(1-ease((bank-4)/5))
  return h+(channel-h)*(1-ease((max(abs(u),abs(v))-65)/95))
}
export function muskizDistricts(detail,axis){
  return [
    detail('Muskiz • Muñatones',axis(-6272,[[-6120,24],[-5970,6],[-5888,24]]),
      axis(-4608,[[-4510,24],[-4350,6],[-4288,24]]),castle),
    detail('Muskiz • La Arena',axis(-5888,[[-5580,24],[-5478,3],[-4608,12],[-4480,24]]),
      axis(-7168,[[-7020,12],[-6910,3],[-6720,8],[-6528,24]]),dunes),
    detail('Muskiz • El Pobal',axis(-9216,[[-8960,28],[-8850,2.4],[-8704,18]]),
      axis(-2816,[[-2698,18],[-2555,4],[-2432,18]]),forge)
  ]
}
export const muskizPoints=[
  ['Castillo de Muñatones',-6043,-4432,46,'Busca las ventanas dobles en lo alto de la torre de los Salazar. Pasa bajo el arco de la muralla interior y mira hacia arriba. Las almenas que hoy rematan la torre se añadieron en la restauración de 1949 y 1950.',[-6029,47,-4350,-.169,-.348],
    'La torre y los dos recintos · Gobierno Vasco','https://www.euskadi.eus/torre-munatones/muskiz/camino-de-santiago/web01-a2donjak/es/','muskiz'],
  ['Ermita del Socorro · Pobeña',-5527,-6965,25,'Sobre la desembocadura del Barbadún asoma una espadaña con una sola campana. Desde este alto los pescadores de Pobeña observaban la mar antes de decidir si salían a faenar.',[-5505,29,-6933,-.603,-.27],
    'El Socorro y San Pantaleón · Ermitas de Bizkaia','https://ermitasdebizkaia.com/ermita-de-nuestra-senora-del-socorro-y-san-pantaleon-muskiz/','pobena'],
  ['Playa de La Arena',-5010,-6873,34,'Sigue la curva de la orilla hacia Pobeña. En el extremo occidental de esta playa compartida por Muskiz y Zierbena, el agua del río se mezcla con la del Cantábrico.',[-4970,10,-6894,-2.054,-.193],
    'La Arena · Turismo Euskadi','https://turismo.euskadi.eus/contenidos/recurso_tecnico/aa30_folletos/es_def/folletos/2015/costa_CAS.pdf#page=23','la-arena'],
  ['Ferrería de El Pobal',-8899,-2627,36,'Baja a la orilla del Barbadún para ver la rueda hidráulica. La fuerza del agua permitía trabajar el hierro y también moler el grano. Los ferrones vivían junto al taller.',[-8861,53,-2598,-.919,-.357],
    'La ferrería y el molino · Bizkaikoa','https://museoak.bizkaia.eus/detalleContenido.asp?ID=60&Idioma=CA&Tem_Codigo=0&o=w2&t=1','el-pobal']
]
