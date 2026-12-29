import {buildAlgortaDetail} from './algorta-detail.js'
import {buildSendeja,sendejaPoints} from './sendeja.js'
import {buildBegona,begonaPoints} from './begona.js'
import {buildAtxuri,atxuriPoints} from './atxuri.js'
import {buildVieja,viejaPoints} from './bilbao-vieja.js'
import {buildConsistorial,consistorialPoints} from './ayuntamiento-bilbao.js'
import {buildLutxana,lutxanaPoints} from './lutxana.js'
import {districtDetail} from './detail.js'
import {buildDeusto,deustoPoints} from './deusto.js'
import {buildZorroza,zorrozaPoints} from './zorroza.js'
import {buildLeioa,leioaPoints} from './leioa.js'
import {buildSwing,swingPoints} from './perro-chico.js'
import {buildStations,stationPoints} from './bilbao-stations.js'
import {buildErandio,erandioPoints} from './erandio.js'
import {buildDocks,dockPoints} from './bilbao-docks.js'
import {buildBridges,bridgePoints} from './bilbao-bridges.js'
import {buildBarakaldo,barakaldoPoints} from './barakaldo.js'
import {buildBilbaoOld,bilbaoOldPoints} from './bilbao-old.js'
import {buildBilbaoWest,bilbaoWestPoints} from './bilbao-west.js'

// Append new stops in release order. Earlier visits use their array index.
export const newPoints=[
  ...bilbaoWestPoints,
  ...bilbaoOldPoints,
  ...barakaldoPoints,
  ...bridgePoints,
  ...dockPoints,
  ...erandioPoints,
  ...stationPoints,
  ...swingPoints,
  ...leioaPoints,
  ...zorrozaPoints,
  ...deustoPoints,
  ...lutxanaPoints,
  ...consistorialPoints,
  ...viejaPoints,
  ...atxuriPoints,
  ...begonaPoints,
  ...sendejaPoints,
]
const builders=[
  buildBilbaoWest,
  buildBilbaoOld,
  buildBarakaldo,
  buildBridges,
  buildDocks,
  buildErandio,
  buildStations,
  buildSwing,
  buildLeioa,
  buildZorroza,
  buildDeusto,
  buildLutxana,
  buildConsistorial,
  buildVieja,
  buildAtxuri,
  buildBegona,
  buildSendeja,
  buildAlgortaDetail,
]
export function districts(kit){
  const updates=builders.map(build=>build(kit)).filter(fn=>typeof fn==='function')
  const cull=districtDetail(kit.scene)
  return (time,camera)=>{
    cull(camera)
    for(const update of updates)update(time,camera)
  }
}
