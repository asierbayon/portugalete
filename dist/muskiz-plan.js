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
  h+=(17-h)*(1-ease((r-12)/32))
  // Church terrace and the old path through the hamlet of Pobeña.
  const town=max(abs(x+5773)-66,abs(z+6851)-46)
  return h+(12-h)*(1-ease(town/44))
}
function castle(x,z,h){
  return h+(11-h)*(1-ease((hypot(x+6043,z+4432)-54)/76))
}
export const stream=z=>19+sin(z/24)*6
export const barbadun=z=>98+sin((z-35)/37)*8
function sanJuan(x,z,h){
  const u=x+7143,v=z+4793
  const bank=abs(u-barbadun(v))
  const channel=8-5.8*(1-ease((bank-10)/9))
  const fade=max(abs(u-33)-147,abs(v)-118)
  return h+(channel-h)*(1-ease(fade/80))
}
// Shared water footprint for the renderer and for swimming below the bridge.
export function muskizWater(x,z){
  const reach=z+4793
  if(abs(reach)<=202&&abs(x+7045)<30){
    const i=Math.min(200,Math.floor(reach/2)*2)
    const center=barbadun(i)+(barbadun(i+2)-barbadun(i))*(reach-i)/2
    if(abs(x+7143-center)<=19)return 4.42
  }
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
function cliff(x,z,h){
  const u=x+5378,v=z+7392
  // A cut for the mine tramway and a rock shelf above the open sea.
  const rock=20.8-23.8*ease((u+1)/6)
  const ledge=1-ease(max(-u-41,u-81,abs(v)-51)/48)
  const rail=(1-ease((abs(u+34)-3)/16))*(1-ease((-v-145)/32))*ease(-v/21)
  return h+(rock-h)*max(ledge,rail)
}
export function muskizDistricts(detail,axis){
  return [
    detail('Muskiz • Acantilado de El Castillo',axis(-5504,[[-5428,6],[-5367,2],[-5248,14]]),
      axis(-7680,[[-7550,18],[-7310,5],[-7168,19]]),cliff),
    detail('Muskiz • San Juan',axis(-7424,[[-7110,16],[-6995,3],[-6784,16]]),
      axis(-5120,[[-5000,22],[-4580,5],[-4480,20]]),sanJuan),
    detail('Muskiz • Muñatones',axis(-6272,[[-6120,24],[-5970,6],[-5888,24]]),
      axis(-4608,[[-4510,24],[-4350,6],[-4288,24]]),castle),
    detail('Muskiz • La Arena',axis(-5888,[[-5620,8],[-5580,12],[-5478,3],[-4608,12],[-4480,24]]),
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
export const muskizExtras=[
  ['San Juan de Somorrostro',-7143,-4793,31,'Las dos torres de piedra enmarcan la figura de San Juan. Rodea el templo hasta las capillas que sobresalen a ambos lados de la nave. Al otro lado de la plaza, el camino cruza el Barbadún.',[-7123,29,-4734,-.327,-.231],
    'La fachada y las rejas de San Juan · Museo de Las Encartaciones (PDF)','https://www.enkarterrimuseoa.eus/EnkarterrietakoMuseoa/ficherospublicaciones/archivos/LIBRO%20FORJA%201-200.pdf#page=179','san-juan'],
  ['San Nicolás de Bari · Pobeña',-5773,-6851,23,'Busca el reloj de sol en una esquina de la torre de la iglesia de Pobeña. Desde el pórtico, baja por el camino que lleva hacia la ermita del Socorro, junto a la desembocadura.',[-5758,27,-6807,-.329,-.208],
    'El reloj de la torre · Pedro Novella (PDF)','https://relojesdesol.info/files/Relojes-de-sol-de-Vizcaya.pdf#page=143','san-nicolas'],
  ['Puente de El Pobal',-8874.5,-2599,13,'Cruza el puente que comunicaba la ferrería con la Calzada Real. En la otra orilla se distinguen los dos tejados del taller y las carboneras. En esta recreación se han acortado los canales.',[-8875,36.8,-2574,.02,-.102],
    'La ferrería y sus canales · Diputación Foral de Bizkaia (PDF)','https://www.bizkaia.eus/dokumentuak/04/ondarea_bizkaia/pdf/Ondare/1018%20C.pdf','puente-pobal']
]
export const kobaronPoints=[
  ['Cargadero de El Castillo',-5378,-7392,32,'En este acantilado se embarcaba el mineral de Kobaron en mar abierto. Sigue la vagoneta hasta el extremo del tablero. Todavía se empujaban a mano. El trazado y la longitud de las vías son aproximados.',[-5310,36,-7354,-1.061,-.249],
    'El ferrocarril y el cargadero · Diputación Foral de Bizkaia (PDF)','https://www.bizkaia21.eus/fitxategiak/09/bizkaia21/Territorio_Sostenible/dokumentuak/20130313110229781_Cargadero%20de%20mineral%2C%20Kobaron.pdf','kobaron']
]
