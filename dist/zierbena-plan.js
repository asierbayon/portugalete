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
    return h+(level-h)*blend
  }
  function parish(x,z,h){
    const d=hypot(x+3379,z+5467)
    return h+(96-h)*(1-ease((d-50)/82))
  }
  return [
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
