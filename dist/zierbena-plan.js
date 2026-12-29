// Port frontage in bridge axes. Local +u runs towards Punta Lucero,
// +v points out to the water. The quay and parish sites are approximate.
export const quay=(u,v)=>[-2510+v,-5596-u]
export const slip=v=>3.04-v*.145
const {abs,min,max,hypot}=Math
function ease(t){
  t=max(0,min(1,t))
  return t*t*(3-2*t)
}
export function zierbenaDistricts(detail,axis){
  function harbour(x,z,h){
    const u=-5596-z,v=x+2510
    const a=abs(u),dist=max(a-55,-v-41,0)
    // Set the foot of the seawall below low tide. The stone cap bridges
    // the last grid interval. The boat ramp has its own walking surface.
    const terrace=3+max(0,-v-34)*.19
    const level=v>-.6?-3:terrace
    const blend=(1-ease(dist/88))*(1-ease((v-90)/103))
    const bank=h+(level-h)*blend
    // Remove the modern infill across the mouth of the inlet.
    const open=ease((v-2)/23)*(1-ease((v-305)/26))*ease((u+55)/23)*(1-ease((u-79)/32))
    return bank+(-3-bank)*open
  }
  function parish(x,z,h){
    const d=hypot(x+3379,z+5467)
    return h+(96-h)*(1-ease((d-50)/82))
  }
  // Restore the narrow crest lost to the 128 m spacing near the cape.
  function summit(x,z,h){
    const dx=x+3584,dz=z+7168
    const u=dx*Math.cos(luceroYaw)-dz*Math.sin(luceroYaw)
    const v=dx*Math.sin(luceroYaw)+dz*Math.cos(luceroYaw)
    const d=hypot(max(0,abs(u)-57),max(0,abs(v)-29))
    return h+(307-h)*(1-ease(d/94))
  }
  return [
    detail('Zierbena • Punta Lucero',axis(-3840,[[-3670,16],[-3500,4],[-3328,16]]),
      axis(-7424,[[-7250,16],[-7084,4],[-6912,16]]),summit),
    detail('Zierbena • La ensenada',axis(-2816,[[-2630,20],[-2552,6],[-2511,4],[-2510,1],[-2410,5],[-2176,20]]),
      axis(-5888,[[-5730,20],[-5653,6],[-5539,3],[-5450,7],[-5376,16]]),harbour),
    detail('Zierbena • La Cuesta',axis(-3584,[[-3440,16],[-3320,5],[-3200,16]]),
      axis(-5632,[[-5528,16],[-5406,5],[-5248,16]]),parish)
  ]
}
const landscape='https://www.euskadi.eus/contenidos/informacion/planes_accion_paisaje2/es_def/adjuntos/2016/PAP_Zierbena_Diag.pdf#page=49'
export const zierbenaPoints=[
  ['Puerto de Zierbena',-2510,-5596,38,'En el fondo de la ensenada, las casas de los pescadores se asoman al agua. Sigue la fila de lanchas hasta la rampa por la que se sacaban a tierra. La forma del muelle es aproximada.',[-2426,33,-5560,-1.166,-.324],
   'El puerto antes de los rellenos · Gobierno Vasco (PDF)',landscape,'zierbena'],
  ['La campa de los Bolintxes',-2530,-5627,11,'Entre los postes se tendían al sol las redes de pesca. Fíjate en la hilera de corchos del borde superior. La lonja, que también serviría para secar los aparejos bajo techo, se construyó en 1903.',[-2514,7.8,-5622,-1.268,-.195],
   'La memoria de las familias del puerto · Deia','https://www.deia.eus/bizkaia/2010/10/11/zierbena-historia-contada-5611268.amp.html','bolintxes'],
  ['San Román de La Cuesta',-3379,-5467,28,'Busca el reloj bajo las campanas y la cruz del tejado. La parroquia de Zierbena se reconstruyó en 1880. Desde el atrio puedes seguir el camino que baja entre prados hasta el puerto.',[-3325,124,-5438,-1.078,-.294],
   'Patrimonio de Zierbena · Bizkaia 21 (PDF)','https://www.bizkaia21.eus/fitxategiak/09/bizkaia21/Territorio_Sostenible/dokumentuak/20130226171004241_Zierbena-sabor%20a%20mar%20cast.pdf#page=13','san-roman']
]

export const luceroYaw=2.16
export const luceroPoint=(u,v)=>[-3584+u*Math.cos(luceroYaw)+v*Math.sin(luceroYaw),
  -7168-u*Math.sin(luceroYaw)+v*Math.cos(luceroYaw)]
export const luceroTrail=[[-3394,-5486],[-3399,-5540],[-3414,-5669],[-3321,-5812],[-3236,-5863],
  [-3144,-5927],[-3060,-6012],[-3026,-6236],[-3106,-6398],[-3210,-6520],
  [-3294,-6680],[-3373,-6810],[-3477,-6915],[-3524,-7043],luceroPoint(-55,-5),luceroPoint(0,-5),luceroPoint(44,-5)]
export const luceroPoints=[
  ['Batería de Punta Lucero',-3584,-7168,53,'Desde la cresta de Luzuero se domina la entrada al Abra. Busca los seis obuses Ordóñez de 24 cm, modelo de 1891. Sus tubos cortos asoman por encima del parapeto de cada barbeta. El montaje de las piezas y los edificios en 1900 son una recreación aproximada.',[-3492,345,-7200,-1.906,-.36],
   'La batería del siglo XIX · Museo de Las Encartaciones (PDF)','https://www.enkarterrimuseoa.eus/EnkarterrietakoMuseoa/ficherospublicaciones/archivos/gerrazibila_enkarterri.pdf?hash=75009f913c2d3366a900a9e14384ef02.#page=34','punta-lucero']
]
export const galipoPoints=[
  ['La trainera de Zierbena',-2326,-5623,23,'Sigue a los trece remeros y al patrón en su vuelta por la ensenada. En 1882 una tripulación de Zierbena ganó en el Abra una regata de traineras de pesca. Esta escena imagina una salida a remo.',[-2310,7.3,-5601,-.629,-.216],
   'El remo en Zierbena · Liga de traineras','https://euskolabelliga.com/clubes/index.php?c=68&id=en&t=1','trainera']
]
