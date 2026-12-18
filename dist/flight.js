import {tramway} from './tramway.js'
import {sardineras} from './sardineras.js'
import {launches} from './lanchas.js'
import {pedestrians} from './pedestrians.js'
import {murrieta,mayor,virgen,climb} from './santurce-streets.js'
import {mole} from './santurce-quay.js'
import {ridgeTrails} from './serantes-plan.js'
import {album,keepsakes,photoFor} from './album.js'
import {townAt,portPoint} from './santurce-plan.js'
import {neighbours} from './neighbours.js'
import {lamps} from './lamps.js'
import {soundscape} from './sound.js'
import {flock,perchAt} from './flock.js'
import {tide} from './weather.js'
import {market} from './market.js'
import * as T from './three.js'
import {animate} from './motion.js'
import {createGull} from './gull.js'
import {walkingSurface} from './walking.js'
import {bridge} from './bridge.js'
import {town} from './town.js'
import {harbour} from './harbour.js'
import {landmarks} from './landmarks.js'
import {terrain,ground,bank as riverBank} from './terrain.js'
import {trackX,buffers} from './railway.js'
import {pier} from './pier.js'
import {fishing} from './fishing.js'
import {trackMotion} from './resolution.js'
import {sky} from './sky.js'
const $=s=>document.querySelector(s), canvas=$('#world'), go=$('#go'), journal=$('#journal')
const {sin,cos,min,max,abs,atan2,hypot,exp}=Math, clamp=(n,a,b)=>min(b,max(a,n))
const skyPhoto=new Image()
skyPhoto.src=new URL('./evening.jpg',import.meta.url)
// A 36 cm near plane gives three times the previous depth precision over the quays.
const scene=new T.Scene(), camera=new T.PerspectiveCamera(56,1,.36,24000)
const gull=createGull(), bodies=[]
function obstacle(x,z,w,d,y,a=0,underside=0){
 const body=[x,z,w/2+1.1,d/2+1.1,y,cos(a),sin(a),underside]
 bodies.push(body)
 return (x,z,y,a)=>{
  body[0]=x;body[1]=z;body[4]=y;body[5]=cos(a);body[6]=sin(a)
 }
}
terrain(scene,obstacle)
const chimneys=town(scene,ground,obstacle)
const {oreLoader,showPasture}=landmarks(scene,ground,obstacle)
const surfaceAt=scene.children.filter(m=>m.name==='Town paving'||m.userData.walkway)
 .reduce((height,mesh)=>walkingSurface(mesh,height),ground)
const {trams}=tramway(scene,obstacle,surfaceAt)
market(scene,surfaceAt,obstacle)
neighbours(scene,surfaceAt,obstacle)
const showPedestrians=pedestrians(scene,surfaceAt)
const findObject=keepsakes(scene,surfaceAt)
const ships=harbour(scene,ground,obstacle,chimneys,surfaceAt), ferry=bridge(scene)
fishing(scene,ground,obstacle);pier(scene,ground,obstacle)
launches(scene,obstacle)
sardineras(scene,surfaceAt,obstacle)
lamps(scene,camera)
scene.add(gull.model)
for(const s of [-1,1]){
 obstacle(s*80,0,13,21,3.1)
 for(const j of [-1,1])obstacle(s*80,4*j,4.7,5.5,64)
}
obstacle(84,0,8,8,35)
const preview=[-64,2.4,-177,Math.PI-.255]
// The index is a saved discovery ID. Append new stops to preserve earlier flights.
const shorePhotos='https://aureliogutierrez.blogspot.com/2024/04/imagenes-de-portugalete-y-santurtzi.html'
const harbourChart='https://monografiashistoricasdeportugalete.blogspot.com/2010/12/plano-de-portugalete-del-ultimo-cuarto.html'
const points=[
 ['Puente Bizkaia',-23,0,66,'Una máquina de vapor movía la barquilla de una orilla a otra. Cuando se inauguró el puente en 1893, el tablero quedaba por encima de los mástiles de los barcos.',[55,38,193,-.433],
  'Fotografía del puente, 1896',shorePhotos],
 ['Muelle Nuevo',-105,32,52,'Sigue las cinco manzanas del paseo desde la plaza hacia la playa. Justo antes del puente, fíjate en los miradores y la terraza de las casas de Urigüen, reformadas en 1899.',[8,28,106,-1.06],
  'Fotografías del paseo, 1893 y 1902','https://mareometro.blogspot.com/2015/07/portugalete-en-los-ultimos-anos-del.html'],
 ['Plaza del Solar',-108,126,46,'Frente al ayuntamiento, la plaza se abre a la ría. El quiosco de hierro que ves aquí precedió al actual quiosco de música. Es posible que se le añadiera la cubierta hacia 1890.',[-39,31,105,-1.89],
  'El mercado de las aldeanas · Archivo de Bizkaia, R.170','https://mareometro.blogspot.com/2010/05/portugalete-hace-un-siglo.html','solar'],
 ['Santa María',-184,306,45,'La iglesia se alza sobre las calles medievales. A su lado está la torre de Salazar, que en 1900 ya se había transformado en vivienda.',[-73,54,225,-2.15],
  'El entorno de la iglesia en el plano del puerto',harbourChart],
 ['Playa del Salto',-142,-321,81,'Vuela a ras del agua entre los bañistas hacia las casetas de rayas. Por encima de ellas verás la linterna octogonal y el pórtico de arcos de El Salto. A la derecha se distingue el mirador de tres caras de El Saltillo.',[-89,8,-357,-2.04],
  'Fotografía de la playa, 1900 · AL0014/0130',shorePhotos],
 ['Muelle de Hierro',-80,-655,105,'El largo muelle de Evaristo de Churruca facilitó a los barcos el paso por la cambiante barra de arena de la desembocadura del Nervión. Síguelo hasta el faro.',[-16,38,-500,-.38],
  'Fotografía del muelle, 1900 · AL0014/0131',shorePhotos],
 ['Estación de Portugalete',-86,198,45,'En 1900 el tren terminaba junto a la plaza, bajo el reloj de la estación. Sigue las vías del Muelle Viejo ría arriba. Pasados los andenes se unen en una sola vía hacia Sestao y Bilbao.',[-104,20,124,3.04],
  'Fotografía de Gustavo Gillman, 1902','https://mareometro.blogspot.com/2013/11/ria-y-estacion-del-ferrocarril-1902-de.html','estacion'],
 ['Palacio de Epalza',-108,-84,49,'En la cuarta manzana del Muelle Nuevo, la capilla ocupa el espacio entre las dos alas del palacio. Sobrevuela el tejado para ver la pasarela que lleva al jardín al otro lado de la calleja.',[-19,24,-69,-1.41],
  'Fotografías de las cinco manzanas','https://mareometro.blogspot.com/2014/01/el-primer-ensanche-del-muelle-nuevo.html'],
 ['Casco Viejo',-197,195,39,'Tres calles estrechas suben en diagonal desde los muelles hacia el interior. Mira entre los tejados para descubrir los cantones que las comunican.',[-135,36,160,-2.073],
  'Plano del puerto de finales del siglo XIX',harbourChart],
 ['Las Arenas',133,-94,55,'El plan de Amado de Lázaro de 1863 dividía la mayoría de las manzanas en dos o cuatro solares. Sigue las avenidas arboladas entre villas y huertas. Gira hacia la playa para ver Villa ABCD y el antiguo balneario.',[48,51,-150,2.12],
  'Grandes villas de Getxo · Guía ilustrada (PDF)','https://turismo.euskadi.eus/contenidos/d_destinos_turisticos/0000208826_d6_rec_turismo/es_208826/adjuntos/GrandesvillasdesdeMonumentoaChurruca3.pdf#page=6'],
 ['Torre de Salazar',-186,241,31,'Busca los arcos y las galerías acristaladas junto a Santa María. En 1900, una casa señorial ya envolvía la torre medieval. Desde el arco bajo la casa, el Caminillo bajaba serpenteando hasta el Muelle Viejo.',[-122,39,219,-1.93],
  'El arco en una fotografía de Luis Burgos, 1930','https://mareometro.blogspot.com/2024/12/portugalete-anos-30-fotos-de-luis-burgos.html','salazar'],
 ['Convento de Santa Clara',-266,53,44,'Sobre los jardines del Muelle Nuevo, busca la espadaña de dos vanos y el claustro. Las clarisas vivían aquí desde 1614. Dentro de la cerca se extienden las huertas y los frutales.',[-196,37,48,-1.8],
  'Guía municipal del patrimonio, pág. 26 (PDF)','https://portugalete700.eus/wp-content/uploads/2021/03/PATRIMONIO-DE-PORTUGALETE-ayuntamiento.pdf#page=26','santa-clara'],
 ['Plazuela del Cristo',-310,256,34,'A la izquierda está la ermita y a la derecha, el palacio de Mier. Pasada la plazuela, busca El Cuartelón en el camino de Santurce y la Casa Vicuña subiendo por El Ojillo. La fachada de la ermita es una recreación hipotética.',[-326,57,309,.36],
  'Cuatro edificios en el plano municipal de 1891','https://mareometro.blogspot.com/2013/07/la-plaza-del-cristo-en-la-entrada-del_9.html','cristo'],
 ['Torre del Piloto Mayor',-90,-188,24,'Al principio del Muelle de Hierro, junto al Mareómetro verde, se alza la torre circular del piloto con su galería de madera. La esfera del Mareómetro indicaba la altura de la marea. Mira hacia La Punta para ver el mástil de señales que se instaló más tarde.',[-60,13,-159,-.806],
  'Fotografía de la torre del piloto, 1882','https://mareometro.blogspot.com/2013/03/la-torre-del-piloto-mayor-de-la-barra.html','piloto'],
 ['Faro de la Punta',-80,-838,26,'En el extremo del muelle, cuatro luces y un disco indicaban las condiciones de paso por la barra. En el juego, el muelle es más corto y las señales permanecen fijas.',[-46,15,-815,-.98],
  'El faro y los esquemas de señales, 1900','https://mareometro.blogspot.com/2011/05/el-faro-de-la-punta-y-las-senales-del.html','punta'],
 ['Los Hoyos',-1055,-561,54,'Ocho caseríos formaban este barrio ganadero. Busca el grupo de tres al fondo del prado y las lecheras junto a la cancela. La ubicación de los caseríos es aproximada.',[-1022,107,-484,-.404],'Caseríos de Los Hoyos · Fotografías y nomenclátor de 1897','https://mareometro.blogspot.com/2013/07/el-barrio-de-los-hoyos-hace-un-siglo.html','hoyos'],
 ['Azeta',-246,868,95,'Sigue la carretera del tranvía junto a las casas obreras, la escuela y el lavadero. Ladera abajo, busca la villa de John Browne sobre las vías del ferrocarril minero de Galdames.',[-75,72,952,-1.12],'Azeta en 1891 · Hauser y Menet','https://mareometro.blogspot.com/2015/05/portugalete-en-los-ultimos-anos-del_13.html','azeta'],
 ['Lexarza · Palacio de los Perros',-244,-332,38,'Pasa junto a la capilla y el pabellón hexagonal del té. Dos perros de piedra guardan la entrada de la parte alta de la finca de los Martínez de las Rivas.',[-186,43,-298,-1.04],'Lexarza · Fotografías e historia del palacio','https://mareometro.blogspot.com/2013/12/el-palacio-de-los-perros-de-martinez.html','lexarza'],
 ['Miraflores · Peñota',-399,-556,33,'Fíjate en la cubierta abuhardillada y los dos miradores de la casa de Juan Bailey, conocida más tarde como Mugakoa. El proyecto se remonta a 1895 aproximadamente. Se desconoce si las obras habían terminado en 1900.',[-351,54,-537,-1.18],'Miraflores · Historia de la finca y fotografías posteriores','https://mareometro.blogspot.com/2026/09/el-desaparecido-palacio-de-mugakoa-en.html','miraflores'],
 ['Chalet de Mazas',-302,-667,27,'La torre roja se alza en Santurtzi, al otro lado del límite de Peñota. Vuelve por el antiguo paseo del acantilado hacia El Saltillo y la playa.',[-262,32,-642,-1.04],'El Salto · Plano de la costa y fotografías','https://mareometro.blogspot.com/2010/02/la-playa-del-salto-en-1900.html','mazas'],
 ['La Benedicta',-57,920,57,'Aquí se cruzan dos ferrocarriles. Por abajo circulaban los trenes de viajeros hacia Bilbao. Por arriba llegaban las vagonetas de Galdames. Sigue la vía elevada desde el túnel hasta los cargaderos de mineral de la ría.',[-87,35,806,2.89],
  'La formación de la dársena y el plano de 1873','https://mareometro.blogspot.com/2014/11/el-origen-del-actual-paseo-de-la.html','benedicta'],
 ['Capilla anglicana',-97,898,16,'En 1878 se construyó esta capilla de madera en los terrenos de la compañía del ferrocarril de Galdames. Sigue el sendero cuesta arriba hasta la casa de su director, John Browne.',[-75,22,863,-2.58],
  'British Church Portugalete · Félix Velasco','https://mareometro.blogspot.com/2023/05/british-church-portugalete.html','capilla'],
 ['Vapor de La Benedicta',-14,746,23,'El ferrocarril de Galdames traía el mineral de hierro hasta la ría. Acércate al vapor y pulsa «Cargar mineral» o la tecla E. Sigue la bandera del operario y mira cómo se llena la bodega.',[12,19,756,-1.2,-.46],
  'Rialia · La Benedicta','https://rialia.eus/museo/exposicion-permanente/hierro/la-benedicta/','vapor'],
 ['Polvorín de El Mazo',-1509,-2071,38,'El recinto cuadrado protegía el almacén de pólvora. Busca los respiraderos altos y los dos tejados paralelos. Fuera del muro, una casa más pequeña alojaba a los soldados.',[-1465,272,-2045,-1.068,-.445],
  'El Mazo y las baterías de El Llano','https://santurtzihistorianzehar.net/proteccion-para-las-ruinosas-construcciones-del-monte-serantes/','polvorin'],
 ['Fuerte del Serantes',-2143,-2850,59,'Sigue el perímetro del foso hasta la pasarela. Tras el arco del cuerpo de guardia, la calle separa los pabellones de la tropa de la casa de dos pisos de los oficiales. El fuerte se terminó en 1882.',[-2206,411,-2904,2.282,-.574],
  'Plano y descripción del fuerte · Gobierno Vasco (PDF)','https://www.euskadi.eus/bopv2/datos/2017/07/1703658a.pdf#page=4','fuerte'],
 ['Torreón del Serantes',-2335,-3121,14,'Desde la azotea se divisa el Abra y la entrada de la ría. Rodea la torre para encontrar la puerta elevada. Los vigías podían retirar la escala de madera que daba acceso al primer piso.',[-2327,464,-3100,-.367,-.458],
  'Planos originales del torreón y fotografía de 1934 (PDF)','https://www.contratacion.euskadi.eus/webkpe00-kpeperfi/es/contenidos/anuncio_contratacion/expjaso11298/es_doc/adjuntos/otros1.pdf#page=7','serantes'],
 ['Puerto de Santurce',-635,-1262,42,'El agua llegaba hasta la plaza. Busca la rampa de las lanchas en el rincón del muelle, bajo la iglesia de San Jorge. Más allá de los arrecifes de Los Palos se distingue el Muelle de Hierro de Portugalete.',[-571,44,-1203,-.824,-.407],
  'El puerto, las lanchas y el arrecife hacia 1900','https://elbolintxies.wordpress.com/2015/11/27/santurtzi-1900-los-pares-estereoscopicos-de-un-fotografo-anonimo/','santurce'],
 ['San Jorge y la plaza del Concejo',-663,-1293,27,'Sigue las columnas del pórtico hasta la torre. Sus cuatro relojes marcan la misma hora que el de Santa María. La casa blanca de dos pisos con balcón corrido es el antiguo ayuntamiento de 1827.',[-635,23,-1223,-.38,-.22],
  'El pórtico de San Jorge en los planos de 1882','https://elbolintxies.wordpress.com/2017/10/20/la-reforma-del-portico-de-san-jorge-de-1882/','san-jorge'],
 ['Avenida de Cristóbal Murrieta',-668,-1185,25,'La calle del Barrio Nuevo tomó el nombre de Cristóbal Murrieta en 1899. Desde la fonda de León puedes seguir el camino de la costa hacia Peñota o adentrarte en las callejas de La Chicharra.',[-622,18,-1228,-2.324,-.36],
  'Un paseo por el Santurce de fines del siglo XIX','https://santurtzihistorianzehar.net/paseo-por-santurtzi-a-fines-del-siglo-xix/','murrieta'],
 ['Las sardineras',-619.7,-1267.5,10,'Las lanchas desembarcaban la pesca junto a la rampa del puerto. Fíjate en el rodete de tela sobre el que las sardineras apoyan la cesta. Tras la venta, sigue los paños de red tendidos en el muro del muelle.',[-631.6,6.78,-1254.5,.74,-.257],
  'Cesta de sardinera · Museotik, Gobierno Vasco','https://museotik.euskadi.eus/titulo-cesta-de-sardinera/objeto-cesta/museotik-ca-177767/webmus00-contenedor/es/','sardineras'],
 ['Palacio de Casa Torre',-711.65,-1380,22,'La fachada mira al sureste. Sube entre los dos leones y sigue el paseo que rodea la estatua hasta la puerta central. Sobre la esquina que da a la calle Mayor asoma el escudo de los Hormaza.',[-693.55,10.8,-1336,-.398,-.158],
  'Planta y fachada sureste del palacio · Gobierno Vasco (PDF)','https://www.euskadi.eus/bopv2/datos/2011/11/1105332a.pdf#page=4','casa-torre'],
 ['Los jardines de la calle Mayor',-690,-1465,21,'El palacio de los marqueses de Santurce se abre hacia la calle. Detrás crece el bosque sobre los acantilados. Al otro lado de la carretera se ven los tejados de La Portalada.',[-746,31,-1448,1.276,-.28],
  'El camino de San Jorge a Mamariga','https://santurtzihistorianzehar.net/paseo-por-santurtzi-a-fines-del-siglo-xix/','calle-mayor'],
 ['Mamariga y el chalet Mac Lennan',-827.5,-1729,17,'Busca el mirador de dos pisos frente a la ermita. En el costado del chalet, una escalera baja desde la terraza al jardín. El estanquillo está calle abajo, pasada la plazuela de la Risquera.',[-792,59,-1761,-2.304,-.31],
  'Plano y maqueta del chalet Mac Lennan de 1899','https://santurtzihistorianzehar.net/el-chalet-mac-lennan-en-mamariga-1899-1962/','mamariga'],
 ['Ermita de la Virgen del Mar',-820,-1776,15,'La antigua ermita de Mamariga tiene una sola campana en la espadaña. Desde el tejado, mira hacia el Abra. Al otro lado del muro empieza el camino de la Atalaya.',[-801,54,-1739,-.474,-.28],
  'Historia e imágenes de la ermita de Mamariga','https://santurtzihistorianzehar.net/cuatro-siglos-de-historia-de-la-iglesia-de-la-virgen-del-mar/','virgen-del-mar'],
 ['El cambio del tranvía',-575.7,-1023.7,17,'Las dos vías de Murrieta se reúnen a la salida del apartadero. Sigue el hilo de contacto hasta la plaza de Santurce o vuela en dirección contraria por Peñota y El Cristo hasta Azeta.',[-557.5,12.72,-1011,-.962,-.245],
  'El tranvía eléctrico de Bilbao a Santurce','https://santurtzihistorianzehar.net/santurtzi-entra-en-la-modernidad-con-el-tranvia-electrico/','tranvia'],
 ['Palacete Arana',-452,-894,19,'Busca la aguja de la torre que asoma por encima del tejado de pizarra. Al otro lado de la carretera del tranvía está Bellamar. Por la puerta del jardín se sale al paseo del acantilado.',[-394,36,-900,-1.674,-.256],
  'Bellamar y Arana desde la carretera en 1896','https://elbolintxies.wordpress.com/2021/10/01/viajeros-por-santurtzi-xvi-don-luis-larranaga-1896/','arana'],
 ['Chalet Sanginés',-508,-966,17,'Desde el Abra se distingue la torre de ocho lados en la esquina del chalet de ladrillo. Sigue las bandas claras de la fachada hasta el balcón cubierto por un arco.',[-471,30,-990,-2.146,-.29],
  'El chalet Sanginés visto desde el Abra','https://santurtzihistorianzehar.net/el-chalet-sangines-una-pequena-joya-perdida/','sangines'],
 ['Bellamar',-486,-843,18,'La galería de madera de Bellamar dobla la esquina sobre el jardín. Desde el mirador se ve pasar el tranvía entre las fincas de Campo Grande, camino de La Chicharra.',[-444,40,-867,-2.09,-.32],
  'Campo Grande en las fotografías de principios de siglo','https://aureliogutierrez.blogspot.com/2024/04/imagenes-de-portugalete-y-santurtzi.html','bellamar'],
 ['La figura del jardín',-705.77,-1363.8,4.9,'Mira la proa bajo la rodilla de la figura y la pequeña cruz que sujeta entre las manos. La escultura aparece en una fotografía de 1904. Desconocemos la fecha exacta en que llegó al jardín.',[-702.1,6.73,-1357.8,-.55,-.16],
  'La escultura y la antigua entrada de Casa Torre','https://santurtzihistorianzehar.net/fortuna-suerte-azar-o-fe-esperanza-y-caridad/','fortuna'],
 ['La pasarela del fuerte',-2172.2,-2867.65,12,'Mira por el arco del cuerpo de guardia. Al otro lado hay una calle entre los cuarteles. Puedes recorrerla a pie o pasar volando muy bajo sobre la pasarela de madera.',[-2188.33,360.05,-2888.92,2.493,-.026],
  'El acceso al fuerte y la disposición de los pabellones (PDF)','https://www.euskadi.eus/bopv2/datos/2017/07/1703658a.pdf#page=5','pasarela'],
 ['Batería de El Llano',-1624,-2282,17,'Entre El Mazo y el fuerte, el sendero se bifurca en el collado. Un corto ramal lleva a las dos plataformas de la batería proyectada en 1898. La disposición de los muros y el trazado del camino son aproximados.',[-1662,237,-2254,.936,-.36],
  'Los restos de las baterías del Serantes','https://santurtzihistorianzehar.net/proteccion-para-las-ruinosas-construcciones-del-monte-serantes/','llano'],
 ['Casa de Isabelón',-602.6,-1347.1,15,'El mirador de madera ocupa tres plantas en la esquina de la casa de Juan de la Quintana. Desde sus cristales se ven el puerto y el paseo de Lo Liso. Por detrás se entra en la plaza de la Constitución.',[-562,13.61,-1313,-.872,-.082],
  'La casa de la Portalada de la Ribera en las primeras fotografías','https://santurtzihistorianzehar.net/la-casa-isabelon/','isabelon'],
 ['Los baños de Lo Liso',-575,-1339,20,'Las seis casetas tienen ruedas de madera para retirarlas con la marea. Al pie del paseo, varios pasos de piedra atraviesan las peñas. Sigue la rampa hasta entrar en el agua junto a los bañistas.',[-540,9.45,-1322,-1.124,-.234],
  'El plano de 1877 y las casetas de baño de Lo Liso','https://elbolintxies.wordpress.com/2022/11/02/las-casetas-de-banos-de-lo-liso/','lo-liso'],
 ['El Docke',-654,-1243,13,'Desde la plaza, baja al muro que separa las dos dársenas. Las lanchas entraban en el Docke por la abertura bajo la pasarela. En 1905 se rellenó esta pequeña dársena para ampliar la plaza.',[-676.7,14.5,-1237.2,1.293,-.386],
  'Las lanchas y la pasarela en las fotografías y el plano de 1888','https://elbolintxies.wordpress.com/2025/12/22/el-doque-y-el-ayuntamiento-en-construccion-una-fotografia/','docke'],
 ['El cañón del muelle',-617.35,-1241.61,5,'Fíjate en la boca redonda del hierro junto al farol. Los mareantes aprovecharon un antiguo cañón para amarrar las lanchas. Enfrente se ve la rampa donde se sacaban las embarcaciones para repararlas.',[-625.1,6.25,-1238.3,1.17,-.223],
  'El puerto y el cañón en el fotograbado de Ángel Velasco de 1891','https://elbolintxies.wordpress.com/2018/02/06/nuestra-imagen-el-antiguo-puerto-pesquero-en-1891/','canon']
]
let found=new Set()
try{found=new Set(JSON.parse(localStorage.pt1900||'[]').filter(i=>points[i]))}catch{}
function photoButton(id){
 const photo=photoFor(id)
 return photo?'<button class="compare" data-photo="'+id+'" aria-haspopup="dialog">Comparar con la foto · '+photo+'</button>':''
}
function entries(){
 $('#count').textContent=found.size+'/'+points.length
 $('#progress').textContent=found.size===points.length?'Ya has visitado todos los lugares. Elige uno para volver a volar desde allí.':'Has visitado '+found.size+' de '+points.length+' lugares. Vuela cerca de cada uno para marcarlo en la guía o elige dónde empezar el vuelo.'
 $('#entries').innerHTML=points.map(([name,x,z,r,text,,label,url],i)=>'<section class="entry '+(found.has(i)?'seen':'')+'"><div><svg aria-label="'+(found.has(i)?'Visitado':'Sin visitar')+'"><use href="#pin"/></svg><h3>'+name+'</h3><button data-id="'+i+'" class="visit">Volar desde aquí</button></div><p>'+text+'</p><a target="_blank" rel="noopener noreferrer" href="'+url+'">'+label+' <span aria-hidden="true">↗</span></a>'+photoButton(i)+'</section>').join('')
}
entries()
let mode='start', keys={}, finger=null, dx=0,dy=0
let zoom=1,pinch=null
const normalPace=36,fastPace=72
let fast=false,look=null,pace=normalPace,lastPace=pace,lastMode,wheelDelta=0
let time=0, last=0, yaw=0, bank=0,pitch=0, speed=0, wing=0, ferryX=0, viewPitch=0, sound=null,toastTimer
let swimming=false,perch=null
const standingHeight=.32
let grounded=false,walkBlend=0,walkYaw=0,stride=0
const perches=scene.userData.perches
const pos=new T.Vector3(), stick=$('#stick')
flock(scene,()=>({pos,walking:grounded&&!swimming&&!perch,stride,yaw:walkYaw,swimming}),surfaceAt)
function spawn([x,y,z,a,tilt]){
 swimming=false;perch=null
 grounded=false;walkBlend=stride=0;walkYaw=a
 setZoom(1)
 pos.set(x,y,z);yaw=a;pitch=bank=wing=0;speed=0;viewPitch=tilt??(y<9?.015:-.165)
}
// Start at the requested landmark while preserving the normal restart point.
const requested=new URLSearchParams(location.search).get('view')
const destination=requested&&points.find(p=>p[8]===(requested==='santurtzi'?'santurce':requested))
if(requested==='mercado'){
 spawn([-111,5.1,118,-1.57])
 $('#placeName').textContent='Mercado de las aldeanas'
}else if(requested==='coscojales'){
 spawn([-172,15.7,149.6,-2.073,.095])
 $('#placeName').textContent='Calle de Coscojales'
}else if(requested==='andenes'){
 spawn([-94,6.7,159,2.72,-.135])
 $('#placeName').textContent='Andenes de Portugalete'
}else if(requested==='caballos'){
 spawn([-2181.65,361.4,-2896,2.49,-.35])
 $('#placeName').textContent='Caballos en Nueve Cruces'
}else if(requested==='vacas'){
 spawn([-1642.3,220.6,-2265.5,.94,-.41])
 $('#placeName').textContent='Vacas en El Llano'
}else if(requested==='ovejas'){
 spawn([-2195.6,360.7,-2879.4,2.39,-.405])
 $('#placeName').textContent='Ovejas junto al fuerte del Serantes'
}else if(requested==='pretil'){
 spawn([-81.12,4.16,73.75,.33,-.19])
 $('#placeName').textContent='Pretil del Muelle Nuevo'
}else if(requested==='barandilla'){
 spawn([-80,4.22,-196.15,0,-.12])
 $('#placeName').textContent='Entrada del Muelle de Hierro'
}else if(requested==='cargaderos'){
 // A second angle on La Benedicta, sharing its existing guide entry.
 spawn([10,15,795,-1.02])
 $('#placeName').textContent='Cargaderos de La Benedicta'
}else{
 spawn(destination?destination[5]:preview)
 if(destination)$('#placeName').textContent=destination[0]
}
function restart(){
 oreLoader.reset()
 $('#placeName').textContent=''
 spawn(preview)
 setMode('start')
}
function message(str){
 $('#toast').textContent=str;$('#toast').classList.add('show');clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>$('#toast').classList.remove('show'),3100)
}
const flightKeys=new Set(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyA','KeyD','KeyW','KeyS','Space','Enter'])
function flightKey(code){
 return flightKeys.has(code)||code==='ShiftLeft'||code==='ShiftRight'
}
const keyChanges=[]
function resetPad(point){
 if(point?.pad)point.pad.lastElementChild.style.transform=''
}
function clear(){
 resetPad(finger)
 pinch=null
 keyChanges.length=0;keys={};dx=dy=wheelDelta=0;finger=look=null;stick.style.display='none';stick.firstElementChild.style.transform=''
}
const title=$('header h1')
function placeTitle(){
 const name=townAt(pos.x,pos.z)
 if(title.textContent!==name)title.textContent=name
}
function setMode(m){
 placeTitle()
 mode=m;document.body.dataset.mode=m;clear();document.activeElement?.blur()
 $('#go span').textContent=m==='pause'?'Reanudar el vuelo':'Alzar el vuelo'
 $('#toast').classList.remove('show');if(sound)sound.level(m==='fly'?speed:null)
 last=performance.now()
}
go.onclick=()=>{go.blur();setMode('fly')}
function stationary(){
 return speed===0
}
function setZoom(value){
 // Opposite wheel steps can leave a tiny rounding error above 1×.
 const next=value<1.000001?1:min(8,value)
 if(next===zoom)return
 zoom=next
 document.body.classList.toggle('zoomed',zoom!==1)
 $('#zoomReset').textContent=Number(zoom.toFixed(1)).toLocaleString('es')+'×'
}
function stepZoom(direction){
 if(stationary())setZoom(zoom*Math.SQRT2**direction)
}
$('#zoomIn').onclick=()=>stepZoom(1)
$('#zoomOut').onclick=()=>stepZoom(-1)
$('#zoomReset').onclick=()=>setZoom(1)
function resumePace(){
 setPace(lastPace)
}
function setPace(value,remember=true){
 const next=clamp(value,0,86)
 if((next===0)!==(pace===0)){
  clear()
  speed=bank=pitch=0
  document.body.classList.toggle('hovering',next===0)
 }
 pace=next
 if(remember&&pace)lastPace=pace
 $('#pace').value=pace
 $('#pace').setAttribute('aria-valuetext',pace+' km/h')
 $('#target').textContent=pace
}
$('#resume').onclick=resumePace
$('#slower').onclick=e=>{e.currentTarget.blur();setPace(pace-1)}
$('#faster').onclick=e=>{e.currentTarget.blur();setPace(pace+1)}
// Preview a drag continuously, but restore its starting speed if it ends at zero.
$('#pace').oninput=e=>setPace(e.currentTarget.valueAsNumber,false)
$('#pace').onchange=e=>setPace(e.currentTarget.valueAsNumber)
$('#pace').onpointerup=e=>e.currentTarget.blur()
const speedToggle=$('#speedToggle')
function toggleSpeed(){
 fast=!fast
 speedToggle.setAttribute('aria-pressed',String(fast))
 speedToggle.blur()
}
speedToggle.onclick=toggleSpeed
// A second thumb gets pointer events but no click while the first steers.
speedToggle.onpointerup=e=>{
 if(e.pointerType==='touch'&&!e.isPrimary)toggleSpeed()
}
$('#home').onclick=restart
const loadButton=$('#loadOre')
function loadOre(){
 if(mode!=='fly'||journal.open||!oreLoader.nearby(pos))return
 loadButton.blur()
 oreLoader.load(time)
}
loadButton.onclick=loadOre
function showLoader(){
 const nearby=oreLoader.nearby(pos)
 if(!nearby){
  loadButton.hidden=true
  loadButton.disabled=false
  return
 }
 loadButton.hidden=false
 const progress=oreLoader.progress(time)
 const busy=progress!==null&&progress<1
 if(loadButton.disabled&&progress===1){
  message('Bodega del vapor llena')
  sound?.chime()
 }
 loadButton.disabled=busy
 const label=progress===null?'Cargar mineral':progress===0?'En la rampa…':
  progress===1?'Repetir carga':'Cargando… '+Math.floor(progress*100)+' %'
 if(loadButton.lastElementChild.textContent!==label)loadButton.lastElementChild.textContent=label
}
const tips=$('#tips')
$('#help').onclick=()=>tips.showModal()
tips.onclick=e=>{if(e.target===tips)tips.close()}
$('#pauseBtn').onclick=()=>setMode('pause')
$('#guide').onclick=()=>{
 clear()
 const current=mode==='start'&&$('#placeName').textContent&&destination
 const id=current?points.indexOf(current):points.findIndex(([,x,z,r],i)=>photoFor(i)&&hypot(pos.x-x,pos.z-z)<r)
 $('#nearPhoto').innerHTML=photoButton(id)
 journal.showModal();sound?.level(null)
}
$('#close').onclick=()=>journal.close()
journal.onclose=()=>{document.activeElement?.blur();last=performance.now();clear()}
journal.addEventListener('click',e=>{
 if(e.clientX<journal.getBoundingClientRect().left)journal.close()
 const photo=e.target.closest('.compare')
 if(photo){openPhoto(+photo.dataset.photo);return}
 const b=e.target.closest('.visit');if(!b)return
 journal.close();spawn(points[+b.dataset.id][5]);setMode('fly')
})
addEventListener('keydown',e=>{
 if(tips.open||journal.open||e.ctrlKey||e.metaKey||e.altKey)return
 if(mode==='fly'&&(e.code==='KeyZ'||e.code==='KeyX')){
  stepZoom(e.code==='KeyZ'?1:-1)
  return
 }
 if(e.code==='KeyE'&&!e.repeat){loadOre();return}
 if(mode==='fly'&&e.key==='0'){
  if(!e.repeat){
   if(pace)setPace(0)
   else resumePace()
  }
  return
 }
 if(mode==='fly'&&(e.key==='+'||e.key==='='||e.key==='-')){
  e.preventDefault()
  setPace(pace+(e.key==='-'?-1:1))
  return
 }
 if(e.target===$('#pace')&&e.code.startsWith('Arrow'))return
 if((e.key==='Enter'||e.key===' ')&&document.activeElement?.tagName==='BUTTON')return
 if(e.code==='Escape'||e.code==='KeyP'){if(mode!=='start'&&!e.repeat)setMode(mode==='fly'?'pause':'fly');return}
 if(e.code==='KeyR'&&!e.repeat){restart();return}
 if(!flightKey(e.code))return
 e.preventDefault()
 if(e.repeat||go.disabled)return
 if(mode!=='fly')setMode('fly')
 keyChanges.push({at:e.timeStamp,code:e.code,down:true})
})
addEventListener('keyup',e=>{
 if(mode==='fly'&&!journal.open&&flightKey(e.code))
  keyChanges.push({at:e.timeStamp,code:e.code,down:false})
})
addEventListener('blur',()=>{clear();if(mode==='fly'&&!journal.open)setMode('pause')})
// Keep a little slack on each axis so a sideways swipe doesn't change height.
function stickAxis(distance,range=45){
 return Math.sign(distance)*max(0,(abs(distance)-5)/(range-5))
}
function moveStick(e){
 if(e.pointerId!==finger?.id)return
 // Follow drags past full deflection so reversing never needs a long swipe back.
 const x=clamp(e.clientX-finger.x,-45,45),y=clamp(e.clientY-finger.y,-45,45)
 finger.x=e.clientX-x;finger.y=e.clientY-y
 dx=stickAxis(x);dy=stickAxis(-y)
 stick.style.left=finger.x+'px';stick.style.top=finger.y+'px'
 const radius=31/max(1,hypot(dx,dy))
 stick.firstElementChild.style.transform='translate('+dx*radius+'px,'+(-dy*radius)+'px)'
}
// Press the rim directly or drag from the centre. Keep control until release.
function movePad(e){
 if(e.pointerId!==finger?.id||!finger.pad)return
 const {pad,range}=finger
 const x=e.clientX-finger.x,y=e.clientY-finger.y
 const scale=range/max(range,hypot(x,y))
 dx=stickAxis(x*scale,range);dy=stickAxis(-y*scale,range)
 const travel=range*.72
 pad.lastElementChild.style.transform='translate('+dx*travel+'px,'+(-dy*travel)+'px)'
}
$('#movePad').onpointerdown=e=>{
 if(mode!=='fly'||pinch||finger)return
 const pad=e.currentTarget,rect=pad.getBoundingClientRect()
 finger={id:e.pointerId,pad,x:rect.left+rect.width/2,y:rect.top+rect.height/2,range:rect.width*.38}
 pad.setPointerCapture(e.pointerId)
 movePad(e)
}
$('#movePad').onpointermove=movePad
canvas.onpointerdown=e=>{
 if(mode!=='fly')return
 if(pinch)return
 // Two resting fingers can start on either side. Leave an active stick
 // alone so the second thumb can still steer during flight.
 const first=look||finger
 if(e.pointerType==='touch'&&first&&!first.pad&&!(look&&finger)&&stationary()&&!dx&&!dy){
  pinch={first,second:{id:e.pointerId,x:e.clientX,y:e.clientY},zoom,
   distance:max(1,hypot(first.x-e.clientX,first.y-e.clientY))}
  look=finger=null
  stick.style.display='none'
  canvas.setPointerCapture(e.pointerId)
  return
 }
 if(!pace||zoom>1||e.pointerType==='mouse'){
  if(look)return
  look={id:e.pointerId,x:e.clientX,y:e.clientY}
  canvas.setPointerCapture(e.pointerId)
  return
 }
 if(finger)return
 finger={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)
 stick.style.display='flex';moveStick(e)
}
canvas.onpointermove=e=>{
 if(pinch){
  const {first,second}=pinch
  const point=e.pointerId===first.id?first:second
  if(e.pointerId!==point.id)return
  point.x=e.clientX;point.y=e.clientY
  setZoom(pinch.zoom*hypot(first.x-second.x,first.y-second.y)/pinch.distance)
  return
 }
 if(e.pointerId!==look?.id)return moveStick(e)
 const sensitivity=3.6/(zoom*min(innerWidth,innerHeight))
 yaw+=(e.clientX-look.x)*sensitivity
 viewPitch=clamp(viewPitch-(e.clientY-look.y)*sensitivity,-1.5,1.5)
 look.x=e.clientX;look.y=e.clientY
}
canvas.onwheel=e=>{
 if(mode!=='fly'||e.ctrlKey||journal.open)return
 e.preventDefault()
 if(stationary()){
  wheelDelta=0
  setZoom(zoom*exp(-e.deltaY*(e.deltaMode?.075:.00225)))
  return
 }
 // Accumulate small trackpad deltas. One typical wheel notch is 100 px or 3 lines.
 wheelDelta-=e.deltaY/(e.deltaMode?1:32)
 const steps=Math.trunc(wheelDelta)
 if(steps){wheelDelta-=steps;setPace(pace+steps)}
}
function release(e){
 if(e.pointerId===pinch?.first.id||e.pointerId===pinch?.second.id)pinch=null
 if(e.pointerId===finger?.id){resetPad(finger);finger=null;dx=dy=0;stick.style.display='none';stick.firstElementChild.style.transform=''}
 if(e.pointerId===look?.id)look=null
}
addEventListener('pointerup',release);addEventListener('pointercancel',release)
addEventListener('lostpointercapture',release)
addEventListener('resize',()=>{if(finger||look||pinch)clear()})
$('#sound').onclick=e=>{
 e.currentTarget.blur()
 sound??=soundscape(chimneys.filter(c=>c.train),trams)
 sound.enabled=!sound.enabled;sound.level(mode==='fly'?speed:null)
 $('#mute').style.display=sound.enabled?'none':''
 $('#sound').setAttribute('aria-label',sound.enabled?'Desactivar el sonido':'Activar el sonido')
}
function floorAt(x,z,y,space){
 let h=max(surfaceAt(x,z,y),tide(time))
 if(abs(z)<6){
  if(y>42&&abs(x)<82)h=max(h,48.5+14.85*(x/80)**2)
  if(abs(x-ferryX)<6)h=max(h,7)
 }
 for(let i=0;i<bodies.length;i++){
  const b=bodies[i]
  const X=x-b[0],Z=z-b[1]
  if(abs(X*b[5]-Z*b[6])>=b[2]||abs(X*b[6]+Z*b[5])>=b[3])continue
  // Below an arch the body limits ascent. Above it, land on the roof.
  if(b[7]&&y+.35<=b[7]){
   if(space)space.top=min(space.top,b[7]-.4)
  }else h=max(h,b[4])
 }
 return h
}
function boundaryDistance(x,z){
 // Two overlapping flight areas keep the bridge and upstream limits intact.
 const river=((x+268)/870)**12+((z-100)/1023)**12
 const ridge=((x-.5*z+280)/1090)**8+((z+2050)/1540)**8
 return min(river,ridge)
}
// Ease into a bank or climb, but level promptly on release or reversal.
function steer(current,target,response,dt){
 const rate=current*target<0||abs(target)<abs(current)?12:response
 return current+(target-current)*(1-exp(-rate*dt))
}
// Regular walking needs solid terrain. Masts, ridge lines and rails have
// their own contact points, separate from the padded flight obstacles.
function landingHeight(x,z,y){
 const surface=surfaceAt(x,z,y)
 return surface>tide(time)+.04&&floorAt(x,z,y)<=surface+.01?surface+standingHeight:null
}
function walk(dt,forward,side){
 if(perch){
  pos.set(perch.x,perch.y+standingHeight,perch.z)
  speed=0
  return
 }
 const sea=tide(time)
 const dry=landingHeight(pos.x,pos.z,pos.y)
 if(swimming&&dry!==null){
  swimming=false;pos.y=dry
 }else if(surfaceAt(pos.x,pos.z,pos.y)<=sea+.04)swimming=true
 if(swimming)pos.y=sea+.041+.013*sin(time*3)
 const {x,y,z}=pos
 const amount=hypot(forward,side)
 const step=dt*min(1.45,pace/3.6)/max(1,amount)
 const X=x+step*(forward*sin(yaw)+side*cos(yaw))
 const Z=z+step*(side*sin(yaw)-forward*cos(yaw))
 // Follow gentle slopes and low kerbs but stop at a drop or a wall.
 const limit=max(1,boundaryDistance(x,z))
 function stepTo(u,v){
  if(boundaryDistance(u,v)>limit)return false
  if(surfaceAt(u,v,y)<=sea+.04&&floorAt(u,v,y)<=sea+.05){
   if(y>sea+.56)return false
   swimming=true;pos.set(u,sea+.041,v)
   return true
  }
  const height=landingHeight(u,v,y)
  if(height===null||abs(height-y)>(swimming?.46:.18))return false
  swimming=false;pos.x=u;pos.z=v;pos.y=height
  return true
 }
 if(amount&&!stepTo(X,Z)){
  if(X!==x)stepTo(X,z)
  if(Z!==z)stepTo(pos.x,Z)
 }
 const distance=hypot(pos.x-x,pos.z-z)
 speed=distance/dt
 if(distance){
  const angle=atan2(pos.x-x,z-pos.z)-walkYaw
  walkYaw+=clamp(atan2(sin(angle),cos(angle)),-12*dt,12*dt)
  stride+=distance/.42
 }
}
// Translate in the horizontal plane independently of the viewing angle.
// Test each axis separately to slide along walls without climbing over them.
function fly(dt){
 walkBlend=clamp(walkBlend+(grounded?4:-6)*dt,0,1)
 yaw+=(Number(!!keys.ArrowRight)-Number(!!keys.ArrowLeft))*dt*1.85/zoom
 viewPitch=clamp(viewPitch+(Number(!!keys.ArrowUp)-Number(!!keys.ArrowDown))*dt*1.5/zoom,-1.5,1.5)
 if(!pace){
  if(grounded)walk(dt,0,0)
  if(!grounded)wing=steer(wing,.54,6,dt)
  return
 }
 // Hold the pad centre for level flight. A touch on the scene must
 // first leave the dead zone so a pinch can start without moving.
 const gliding=!!finger?.pad||dx!==0||dy!==0
 yaw+=dx*dt*1.45
 const forward=Number(gliding)+Number(!!keys.KeyW)-Number(!!keys.KeyS)
 const side=Number(!!keys.KeyD)-Number(!!keys.KeyA)
 const rise=dy+Number(!!keys.Space)-Number(!!(keys.ShiftLeft||keys.ShiftRight))
 if(grounded){
  if(rise<=0)return walk(dt,forward,side)
  grounded=false;swimming=false;perch=null
  wing=.88
 }
 const flightPace=gliding?(fast?fastPace:normalPace):pace
 const length=max(1,hypot(forward,side,rise)),step=flightPace/3.6*dt/length
 const {x,y,z}=pos
 const X=x+step*(forward*sin(yaw)+side*cos(yaw))
 const Z=z+step*(side*sin(yaw)-forward*cos(yaw))
 const limit=max(1,boundaryDistance(x,z))
 // Just after takeoff keep low lateral movement available over level land.
 const gap=clamp(y-floorAt(x,z,y),standingHeight,.9)
 if(X!==x&&boundaryDistance(X,z)<=limit&&floorAt(X,z,y)+gap<=y)pos.x=X
 if(Z!==z&&boundaryDistance(pos.x,Z)<=limit&&floorAt(pos.x,Z,y)+gap<=y)pos.z=Z
 const space={top:abs(pos.x)<76&&abs(pos.z)<10&&y<=42?41:550}
 const floor=floorAt(pos.x,pos.z,y,space)
 const target=rise<0&&y<max(7,floor+2.7)?perchAt(perches,pos.x,y,pos.z):null
 if(target&&floor<=target.y+.55&&y+rise*step<=max(floor+.91,target.y+standingHeight)){
  perch=target;grounded=true;walkYaw=yaw;stride=0
  pos.set(target.x,target.y+standingHeight,target.z)
  speed=bank=pitch=wing=0
  return
 }
 const wet=floor<=tide(time)+.04&&surfaceAt(pos.x,pos.z,pos.y)<=tide(time)+.04
 const land=y<floor+1.3?(wet?tide(time)+.041:landingHeight(pos.x,pos.z,y)):null
 pos.y=clamp(y+rise*step,land??(floor+gap),space.top)
 if(land!==null&&pos.y===land&&rise<0){
  swimming=wet
  grounded=true;walkYaw=yaw;stride=0
  speed=bank=pitch=wing=0
  return
 }
 // Use actual travel so pushing against a wall still looks like hovering.
 const vx=(pos.x-x)/dt,vy=(pos.y-y)/dt,vz=(pos.z-z)/dt
 speed=hypot(vx,vy,vz)
 const ahead=vx*sin(yaw)-vz*cos(yaw),across=vx*cos(yaw)+vz*sin(yaw)
 bank=steer(bank,clamp(across*.039+dx*.8,-.8,.8),9,dt)
 pitch=steer(pitch,clamp(.13+vy*.047-ahead*.014,-.48,.6),8,dt)
 const effort=gliding&&speed>0?0:clamp(.54+.015*speed+.04*vy,.04,.92)
 wing=steer(wing,effort,6,dt)
}
function flyFor(dt){
 while(dt>.016){fly(.016);dt-=.016}
 if(dt>0)fly(dt)
}
// A complete tap can fall between frames. Split the simulation at each event,
// keeping the relative timing even when a slow frame hits the 125 ms cap.
function flyFrame(start,end,dt){
 let elapsed=0
 for(const {at,code,down} of keyChanges){
  const next=clamp((at-start)/max(1,end-start)*dt,elapsed,dt)
  flyFor(next-elapsed)
  keys[code]=down
  elapsed=next
 }
 keyChanges.length=0
 flyFor(dt-elapsed)
 if(!stationary()){
  setZoom(1)
  pinch=null
 }
}
function view(t){
 const a=yaw+(mode==='start'?sin(t*.115)*.008:0)
 const blend=walkBlend*walkBlend*(3-2*walkBlend)
 const p=viewPitch+blend*(clamp(viewPitch-.115,-1.2,.02)-viewPitch),ratio=innerWidth/innerHeight
 camera.aspect=ratio;camera.fov=clamp(55+max(0,1.32-ratio)*31,47,86)
 // Change the projection only. The chase camera keeps its unzoomed framing
 // so the detail at the centre stays put as the field of view narrows.
 camera.zoom=zoom
 camera.updateProjectionMatrix()
 const f=Math.tan(camera.fov*Math.PI/360)
 const airborne=max(mode==='fly'?5.5:4.45,2.32/(2*f*ratio*.43))
 const dist=airborne+(2.28-airborne)*blend
 const framing=mode==='fly'?.276:innerHeight<650?-.085:.225
 const tilt=p-Math.atan(f*(framing+(.13-framing)*blend))
 const h=mode==='start'?sin(t*1.2)*.09:0
 const v=dist*cos(tilt)
 camera.position.set(pos.x-sin(a)*v,pos.y-dist*sin(tilt)+h,pos.z+cos(a)*v)
 camera.rotation.set(p,-a,0,'YXZ')
 // Looking up from water level or backing against a wall can put the
 // chase camera underground. Use the bird's viewpoint until it clears.
 const behind=camera.position
 if(grounded)behind.y=max(behind.y,surfaceAt(behind.x,behind.z,pos.y)+.4,tide(t)+.33)
 if(!grounded&&behind.y<tide(t)+.15)behind.y=tide(t)+.15
 const close=behind.y<floorAt(behind.x,behind.z,pos.y)+(swimming?.15:.35)
 if(close)camera.position.copy(pos)
 camera.updateMatrixWorld()
 gull.model.visible=!close&&zoom===1
 if(!gull.model.visible)return
 gull.model.position.copy(pos);gull.model.position.y+=h
 const heading=a+blend*atan2(sin(walkYaw-a),cos(walkYaw-a))
 gull.model.rotation.set(pitch*.83,-heading,-bank+(mode==='start'?sin(t*.84)*.07:0),'YXZ')
 gull.update(t,mode==='start'?max(0,sin(t*1.22)-.78)*1.9:wing,-bank,pitch,blend,stride,grounded?speed:0,swimming)
}
const map=$('#chart'),ctx=map.getContext('2d')
function chart(){
 ctx.setTransform(1,0,0,1,0,0)
 ctx.fillStyle='#1a5361';ctx.fillRect(0,0,300,300)
 const x0=150-pos.x*.245,z0=150-pos.z*.245
 ctx.setTransform(.245,0,0,.245,x0,z0)
 ctx.fillStyle='#9da983'
 for(const side of [-1,1]){
  ctx.beginPath();ctx.moveTo(side*4500,pos.z-630)
  for(let z=Math.floor(pos.z/6)*6-624;z<=pos.z+630;z+=6)ctx.lineTo(riverBank(z,side),z)
  ctx.lineTo(side*4500,pos.z+630);ctx.fill()
 }
 ctx.fillStyle='#f5e3c1';ctx.fillRect(-82,-846,6,655);ctx.fillRect(-98,-4,196,8)
 if(pos.z< -121){
  ctx.beginPath()
  for(const [x,z,u,v] of mole)ctx.lineTo((x+u)/2,(z+v)/2)
  ctx.moveTo(...portPoint(0,0));ctx.lineTo(...portPoint(0,33));ctx.lineTo(...portPoint(-34,33))
  ctx.strokeStyle='#f5e3c1';ctx.lineWidth=8;ctx.stroke()
  ctx.beginPath()
  for(const [x,z] of [...murrieta,...mayor,...climb])ctx.lineTo(x,z)
  ctx.moveTo(...virgen[0])
  for(const [x,z] of virgen)ctx.lineTo(x,z)
  ctx.strokeStyle='#dcd4a5';ctx.lineWidth=6;ctx.stroke()
 }
 if(pos.z< -1080){
  ctx.beginPath()
  for(const [,path] of ridgeTrails){
   ctx.moveTo(...path[0])
   for(const [x,z] of path)ctx.lineTo(x,z)
  }
  ctx.strokeStyle='#ffe3a8';ctx.lineWidth=5;ctx.stroke()
 }
 ctx.fillStyle='#637f67'
 for(const [x,z,w,d,,c,s] of bodies)if(w>4&&d>4&&abs(x)>99&&abs(pos.x-x)<650&&abs(pos.z-z)<650){
   ctx.save();ctx.transform(c,-s,s,c,x,z);ctx.fillRect(-w,-d,w*2,d*2);ctx.restore()
 }
 // Follow the passenger line beyond the town, even when it curves out of sight.
 ctx.beginPath()
 for(let z=buffers;z<=1740;z+=12)ctx.lineTo(trackX(z),z)
 ctx.strokeStyle='#453f37';ctx.lineWidth=8;ctx.stroke()
 ctx.strokeStyle='#f5e3c1';ctx.lineWidth=4;ctx.setLineDash([12,9]);ctx.stroke()
 ctx.setLineDash([])
 ctx.setTransform(1,0,0,1,0,0)
 points.forEach(([,x,z],i)=>{
  const a=x0+x*.245,b=z0+z*.245
  ctx.fillStyle=found.has(i)?'#2d6964':'#e69a3a';ctx.strokeStyle='#fff6d9';ctx.lineWidth=3
  ctx.beginPath();ctx.arc(a,b,8,0,2*Math.PI);ctx.fill();ctx.stroke()
 })
 // Map right follows the bridge (bearing 55.5° in tools/relief.py).
 // North is 34.5° clockwise from screen up. The map never yaws with us.
 ctx.save();ctx.translate(209,64)
 ctx.fillStyle='#12383a';ctx.strokeStyle='#fff6d9';ctx.lineWidth=2
 ctx.beginPath();ctx.arc(0,0,20,0,2*Math.PI);ctx.fill();ctx.stroke()
 ctx.font='bold 26px Sans, sans-serif';ctx.textAlign='center';ctx.fillStyle='#fff6d9';ctx.fillText('N',0,9)
 ctx.rotate((90-55.5)*Math.PI/180)
 ctx.beginPath();ctx.moveTo(0,-39);ctx.lineTo(9,-21);ctx.lineTo(-9,-21);ctx.closePath()
 ctx.fillStyle='#ffa855';ctx.fill();ctx.stroke();ctx.restore()
 ctx.save();ctx.translate(150,150);ctx.rotate(yaw);ctx.beginPath();ctx.moveTo(0,-19);ctx.lineTo(13,14);ctx.lineTo(0,8);ctx.lineTo(-13,14);ctx.closePath();ctx.strokeStyle='#163842';ctx.lineWidth=4;ctx.fillStyle='white';ctx.stroke();ctx.fill();ctx.restore()
}
function discover(){
 for(let i=0;i<points.length;i++){
  let [name,x,z,r]=points[i]
  // Keep discovery on the quay separate from the uphill chapel.
  if(points[i][8]==='benedicta'&&pos.x< -79)continue
  // The long, narrow beach ends below the Abaro gardens.
  const westScale=name==='Playa del Salto'&&pos.x<x?1.95:1
  if(found.has(i)||hypot((pos.x-x)*westScale,pos.z-z)>r)continue
  found.add(i);entries();message(name+'  ·  '+(found.size===points.length?'¡Has visitado todos los lugares!':found.size+' de '+points.length))
  sound?.chime();try{localStorage.pt1900=JSON.stringify([...found])}catch{}
 }
}
const gpu=location.hash!=='#software'&&!!canvas.getContext('webgl2',{antialias:false,powerPreference:'high-performance',alpha:false})
await skyPhoto.decode()
ships(0);ferryX=ferry(0);view(0)
let drawScene
if(gpu){
 const fallback=()=>{history.replaceState(null,'','#software');location.reload()}
 canvas.addEventListener('webglcontextlost',fallback,{once:true})
 try{const draw=sky(scene,camera,canvas,skyPhoto,fallback);drawScene=(t,b)=>{try{draw(t,b)}catch(e){console.warn(e);fallback()}}}catch(e){console.warn(e);fallback()}
}else drawScene=(await import('./software.js')).software(canvas,scene,camera,gull.model,skyPhoto)
function render(t,flying){
 showPedestrians(t,camera)
 showPasture(t,camera)
 drawScene(t,flying)
}
// Read the canvas synchronously after rendering. WebGL may discard its
// back buffer on return to the browser. Keep the player's flight unchanged.
const openPhoto=album(points,pos,angle=>{
 const before=camera.clone(),visible=gull.model.visible
 const image=document.createElement('canvas')
 try{
  if(angle){
   const [x,y,z,a,p,fov,aspect=1.6]=angle
   camera.position.set(x,y,z);camera.rotation.set(p,-a,0,'YXZ')
   camera.aspect=aspect;camera.zoom=1;camera.fov=fov;camera.updateProjectionMatrix()
  }
  gull.model.visible=false
  camera.updateMatrixWorld()
  render(time,false)
  image.width=Math.round(1440*min(1,camera.aspect))
  image.height=Math.round(image.width/camera.aspect)
  image.getContext('2d').drawImage(canvas,0,0,image.width,image.height)
 }finally{
  camera.copy(before);gull.model.visible=visible;render(time,false)
 }
 return image
})
const moving=trackMotion(camera)
let frame=0,oldH=0,oldW=0
function loop(now){
 requestAnimationFrame(loop)
 if((journal.open||mode==='pause')&&mode===lastMode&&innerWidth===oldW&&innerHeight===oldH)return
 lastMode=mode
 oldH=innerHeight;oldW=innerWidth
 const start=last,dt=clamp((now-start)*.001,0,.125);last=now
 time+=dt
 ferryX=ferry(time);ships(time);animate(scene,time)
 if(mode==='fly'){
  flyFrame(start,now,dt);discover();findObject(pos,message)
  scene.userData.landed=grounded?pos:null;showLoader()
  document.body.classList.toggle('walking',grounded)
  $('#zoom').hidden=!stationary()
  $('#alt').textContent=Math.round(pos.y);$('#speed').textContent=Math.round(speed*3.6)
  if(sound&&frame%3===0&&!journal.open){
   sound.level(speed)
   sound.update(time,pos,yaw,speed,riverBank(pos.z,pos.x<0?-1:1))
  }
  placeTitle();chart()
 }
 view(time)
 render(time,moving(time)&&mode==='fly')
 frame++
}
loop(performance.now());$('#loading').remove();go.disabled=false;setMode('start')
