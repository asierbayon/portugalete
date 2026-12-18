import {portPoint} from './santurce-plan.js'
import {tramRoad} from './santurce-streets.js'
import {tramX} from './azeta.js'
import {farmPoint} from './hoyos.js'
import {fortPoint,magazinePoint,towerPoint,llanoPoint} from './serantes-plan.js'
import {townPoint} from './town.js'

// Each pair shares a pace and a turnaround, but keeps separate footfalls.
// Leave the junctions free between groups, especially on the short cantones.
function walk(from,to,...roles){return {from,to,roles}}
function talk(from,to,...roles){return {from,to,roles,talking:true}}
const lane=(v,u,end,...roles)=>walk(townPoint(u,v),townPoint(end,v),...roles)

// Each stretch stays on one straight section of the tram road. Keep
// clear of the trolley in the centre and the poles outside the footway.
function roadside(z,end,side,...roles){
  const at=v=>[tramX(v)+side,v]
  return {...walk(at(z),at(end),...roles),tramRoad:true}
}

// Offset by the perpendicular distance to the rails, including on the
// diagonal stretches. Each group turns back before the next junction.
function footway(z,end,side,...roles){
  const i=tramRoad.findIndex(([,v])=>v<z)
  const [x0,z0]=tramRoad[i-1],[x1,z1]=tramRoad[i]
  const slope=(x1-x0)/(z1-z0)
  const at=v=>[x0+slope*(v-z0)+side*Math.hypot(1,slope),v]
  return walk(at(z),at(end),...roles)
}

export const districts={
  'Casco Viejo':[
    lane(-29,4,27,'basket','woman'),lane(-29,33,63,'worker'),lane(-29,73,109,'man','woman'),
    lane(-2,-20,-4,'woman'),lane(-2,5,38,'man','child'),lane(-2,44,63,'basket'),
    lane(-2,71,89,'worker'),lane(-2,94,110,'woman','woman'),
    lane(25,4,32,'worker','man'),lane(25,38,52,'woman'),lane(25,72,110,'basket','child'),
    lane(-46,7,58,'worker'),lane(-46,72,109,'basket'),
    walk(townPoint(67,-25),townPoint(67,-6),'woman'),
    walk(townPoint(0,2),townPoint(0,21),'man'),
    talk(townPoint(115,5),townPoint(115,6.5),'worker','basket')
  ],
  'Salazar y Santa María':[
    walk([-141,182],[-125,161],'woman','child'),
    walk([-144,216],[-150,227],'man'),
    talk([-162,245],[-162.5,246.5],'woman','woman'),
    walk([-166,267],[-169,279],'worker'),
    walk([-207,272.5],[-188,263],'basket'),
    walk([-222,304],[-210,320],'woman','man'),
    walk([-204,327],[-192,342],'man'),
    walk([-186,346],[-170,348],'woman','child'),
    walk([-132,323],[-130,283],'worker','man'),
    walk([-128,234],[-128.8,211],'basket')
  ],
  'El Cristo y Santa Clara':[
    footway(225,242,2.68,'woman'),
    footway(267,256,2.71,'man','woman'),
    talk([-314,254],[-314,255.5],'worker','man'),
    walk([-319,253],[-377,254],'basket'),
    footway(284,321,2.45,'worker','child'),
    footway(183,207,1.84,'man'),
    walk([-298,231],[-273,232],'basket','woman'),
    walk([-269,109],[-233,111],'woman','child'),
    walk([-242,64],[-226,62],'worker'),
    walk([-199,55],[-215,73],'woman'),
    walk([-221,110],[-165,102],'worker','man')
  ],
  'Calle de María Díaz de Haro':[
    walk([-132,-186],[-132,-121],'worker','man'),
    walk([-130,-107],[-130,-88],'basket'),
    walk([-134,-78],[-134,-24],'woman','child'),
    walk([-131,-47],[-131,-5],'man'),
    walk([-132,8],[-132,39],'woman','woman'),
    walk([-132,50],[-132,87],'worker'),
    walk([-103,-113.27],[-123,-113.27],'woman'),
    walk([-124,-54.27],[-102,-54.27],'man','woman'),
    walk([-122,0],[-101,0],'worker','child'),
    walk([-102,44.87],[-124,44.87],'basket'),
    walk([-143,20.5],[-189,48],'man','woman')
  ],
  // The platforms and the right bank use flat, raised slabs, separate
  // from Town paving. Stay inside their edges and off the train tracks.
  'Estación':[
    talk([-90,169],[-90,170.5],'case','woman'),
    walk([-87.7,165],[-87.7,180],'case','child'),
    walk([-82,177],[-82,166],'man','woman'),
    talk([-84,178],[-84.2,179.5],'woman','case'),
    walk([-101.5,166],[-101.5,189],'worker'),
    walk([-101,194],[-101,223],'case','woman'),
    talk([-101,228],[-101.3,229.5],'man','worker'),
    walk([-101,238],[-101,273],'worker'),
    walk([-101.4,279],[-101.4,329],'man'),
    walk([-85,286],[-85,327],'worker','worker')
  ].map(path=>({...path,level:3.725})),
  'Las Arenas · puente':[
    walk([90,-2],[127,-2],'case','woman'),
    walk([139,2],[94,2],'man','child'),
    walk([145,-1],[181,-1],'basket'),
    walk([199,2],[242,2],'man','woman'),
    walk([101,-10],[101,-58],'woman','child'),
    walk([107,-71],[107,-122],'worker'),
    walk([101,-129],[101,-169],'parasol','man'),
    talk([106,-46],[106,-47.4],'woman','basket'),
    walk([155,-161],[155,-79],'man'),
    walk([161,-57],[161,-12],'woman','man'),
    walk([209,-161],[209,-76],'basket','child'),
    walk([217,-10],[217,-56],'worker'),
    walk([266,-162],[266,-72],'man'),
    walk([167,-65],[206,-65],'parasol','woman'),
    walk([220,-65],[261,-65],'worker'),
    walk([312,-152],[312,-13],'woman')
  ].map(path=>({...path,level:3.085})),
  'Las Arenas · playa':[
    walk([102,-185],[102,-263],'woman','child'),
    walk([155,-267],[155,-187],'parasol','man'),
    walk([215,-182],[215,-260],'worker'),
    walk([268,-258],[268,-190],'woman','man'),
    walk([112,-174],[150,-174],'basket'),
    walk([165,-174],[203,-174],'man','woman'),
    walk([223,-174],[277,-174],'worker'),
    walk([111,-276],[152,-276],'parasol','woman'),
    walk([164,-276],[246,-276],'man','child')
  ].map(path=>({...path,level:3.085})),
  'Las Arenas · huertas':[
    walk([107,10],[107,59],'man','woman'),
    walk([101,71],[101,119],'worker'),
    walk([106,129],[106,168],'woman','child'),
    walk([101,186],[101,274],'basket'),
    walk([155,11],[155,56],'parasol'),
    walk([161,71],[161,165],'man','woman'),
    walk([155,188],[155,251],'worker'),
    walk([216,13],[216,55],'woman'),
    walk([210,158],[210,76],'man','child'),
    walk([216,188],[216,251],'worker','man'),
    walk([267,51],[267,12],'basket'),
    walk([269,72],[269,169],'woman','man'),
    walk([116,64],[185,64],'basket','child'),
    walk([228,64],[259,64],'worker'),
    walk([182,179],[122,179],'man'),
    walk([191,179],[279,179],'woman','child'),
    walk([171,266],[251,266],'basket')
  ].map(path=>({...path,level:3.085})),
  'Abaro y Lexarza':[
    walk([-141,-173],[-173,-211],'woman','child'),
    walk([-181,-221],[-211,-256],'worker'),
    walk([-215,-268],[-214,-322],'parasol','man'),
    walk([-214,-340],[-213,-370],'woman'),
    walk([-253,-302],[-247,-280],'worker'),
    walk([-258,-332],[-321,-332],'man','woman'),
    footway(-318,-207,2.31,'basket'),
    walk([-321,-188],[-312,-188],'worker'),
    walk([-247,-173],[-222,-173],'woman','child'),
    footway(-339,-361,2.34,'man')
  ],
  'Peñota':[
    walk([-217,-379],[-260,-449],'man','woman'),
    walk([-264,-461],[-271,-510],'worker'),
    walk([-275,-527],[-297,-605],'parasol','man'),
    walk([-303,-625],[-316,-670],'woman','child'),
    walk([-320,-685],[-325,-702],'man'),
    footway(-373,-454,2.4,'worker','man'),
    footway(-470,-543,2.37,'basket'),
    walk([-339,-553],[-378,-556],'woman','man'),
    footway(-565,-647,2.21,'worker'),
    footway(-664,-744,2.39,'woman','child')
  ],
  'Camino de Santurce':[
    footway(-758,-797,2.78,'worker','man'),
    footway(-808,-850,2.88,'basket'),
    footway(-863,-914,2.82,'woman','child'),
    footway(-927,-979,2.77,'man'),
    walk([-330,-719],[-348,-789],'parasol'),
    walk([-354,-801],[-401,-872],'worker','worker'),
    walk([-409,-883],[-450,-935],'woman'),
    walk([-459,-947],[-493,-993],'basket','child'),
    walk([-504,-1008],[-546,-1068],'worker')
  ],
  'Murrieta y La Chicharra':[
    footway(-991,-1010,3.41,'man'),
    footway(-1014,-1036,3.41,'woman'),
    footway(-1049,-1093,3.02,'worker'),
    footway(-1104,-1128,2.7,'basket','child'),
    footway(-1140,-1156,2.82,'man','worker'),
    footway(-1165,-1203,-2.35,'woman','woman'),
    walk([-625,-1096],[-656,-1083],'worker'),
    walk([-665,-1081.5],[-687,-1084],'basket'),
    walk([-695,-1086],[-725,-1101],'man','child'),
    walk([-659,-1137],[-702,-1147],'woman','child'),
    walk([-711,-1102],[-709,-1139],'worker'),
    walk([-715,-1147],[-739,-1141],'basket'),
    walk([-669,-1161],[-696,-1167],'man','woman'),
    walk([-706,-1168],[-734,-1166],'worker','man'),
    walk([-702,-1173],[-704,-1204],'woman'),
    walk([-710,-1233],[-744,-1216],'worker')
  ],
  'San Jorge y el puerto':[
    footway(-1221,-1236,2.84,'man','child'),
    talk([-662,-1217],[-663,-1218],'worker','basket'),
    walk([-675,-1248],[-682,-1259],'woman','man'),
    walk([-692,-1286],[-694,-1315],'basket'),
    walk([-689,-1332],[-685,-1351],'worker','man'),
    walk([-679,-1265],[-656,-1269],'woman','child'),
    talk([-651,-1270],[-650,-1271],'man','woman'),
    walk([-638,-1285],[-644,-1298],'parasol','man'),
    walk([-631,-1291.5],[-615,-1307.5],'woman'),
    walk([-655,-1325],[-633,-1318],'basket'),
    walk([-630,-1317],[-605,-1328],'man','parasol'),
    walk([-617,-1337],[-605,-1330],'woman'),
    walk([-601,-1329],[-581,-1330],'man','child'),
    talk([-607,-1319],[-605.9,-1319.4],'woman','woman'),
    walk([-582.2,-1364.2],[-593.7,-1380.4],'parasol','man'),
    walk([-602,-1392.3],[-620,-1397.7],'woman','child'),
    walk(portPoint(41.4,2.8),portPoint(41.4,21.3),'worker','worker'),
    walk(portPoint(28,41.9),portPoint(16.4,43.8),'man'),
    talk(portPoint(-8.4,33.1),portPoint(-9.57,33.2),'worker','man')
  ],
  'Carretera de Bilbao':[
    roadside(412,442,-3.7,'worker','man'),
    roadside(469,506,-3.1,'basket'),
    roadside(534,550,2.45,'worker'),
    roadside(558,588,-3.2,'woman','child'),
    roadside(597,628,-2.8,'worker'),
    roadside(636,676,2.4,'basket'),
    roadside(685,723,-2.9,'man','worker')
  ],
  'Azeta':[
    roadside(732,753,-2.9,'woman','child'),
    roadside(761,791,-2.9,'worker'),
    roadside(740,776,2.4,'basket'),
    roadside(800,833,-2.9,'worker','worker'),
    roadside(843,856,-3.44,'basket'),
    roadside(860,873,-3.44,'woman'),
    roadside(878,910,-3.57,'man','child'),
    roadside(848,903,3.52,'worker'),
    roadside(922,948,-3.1,'woman','worker'),
    roadside(959,985,-3.3,'basket'),
    roadside(995,1050,-3,'worker','man')
  ],
  'La Benedicta · capilla':[
    walk([-142,908],[-142,891],'worker'),
    walk([-155,880],[-171,882],'woman'),
    walk([-181,891],[-183,912],'man'),
    walk([-137,897],[-129,888],'woman'),
    walk([-125,886],[-112,880],'worker')
  ].map(path=>({...path,lift:.12})),
  'Los Hoyos':[
    walk(farmPoint(3,17),farmPoint(16,24),'basket','child'),
    walk(farmPoint(18,26),farmPoint(36,39),'worker'),
    walk(farmPoint(40,42),farmPoint(58,44),'woman'),
    walk(farmPoint(64,45),farmPoint(85,49),'worker','man'),
    walk(farmPoint(39,37),farmPoint(40,19),'worker'),
    walk(farmPoint(-14,16),farmPoint(-1,16),'basket'),
    walk(farmPoint(17,-31),farmPoint(-32,-41),'worker')
  ].map(path=>({...path,lift:.12})),
  'El Mazo':[
    walk(magazinePoint(0,19),magazinePoint(0,6.38),'guard'),
    walk(magazinePoint(14,11),magazinePoint(14,-10),'guard'),
    talk(magazinePoint(20,13),magazinePoint(21.5,13),'guard','guard')
  ].map(path=>({...path,lift:0})),
  'El Llano':[
    walk(llanoPoint(-9,-8.5),llanoPoint(-9,8.5),'guard')
  ].map(path=>({...path,lift:0})),
  'Fuerte':[
    walk(fortPoint(-24,12.6),fortPoint(19,12.6),'guard','guard'),
    walk(fortPoint(-48,8),fortPoint(-48,-6),'guard'),
    walk(fortPoint(27,-16),fortPoint(27,17),'guard'),
    talk(fortPoint(-12,27),fortPoint(-13.5,27),'guard','guard')
  ].map(path=>({...path,lift:0})),
  'Calle Mayor y La Portalada':[
    walk([-695.2,-1384],[-708.5,-1421],'parasol','man'),
    walk([-711.7,-1429],[-728.3,-1469],'woman','basket'),
    walk([-735,-1474.4],[-756,-1471.6],'worker'),
    walk([-732,-1480],[-748,-1527],'worker','man'),
    walk([-708,-1465],[-715,-1465],'child'),
    walk([-683,-1353],[-661,-1359.6],'basket'),
    walk([-658,-1361.5],[-643,-1372.75],'woman','child'),
    walk([-751,-1536],[-756,-1552],'worker'),
    walk([-760,-1560],[-774,-1581],'woman','child'),
    walk([-782,-1580],[-794,-1572],'basket')
  ],
  'Mamariga':[
    walk([-780,-1594],[-784,-1629],'man','woman'),
    walk([-787,-1640],[-798,-1676],'worker'),
    talk([-812,-1706],[-813,-1707],'worker','basket'),
    walk([-803,-1694],[-806,-1734],'woman','child'),
    walk([-809,-1747],[-842,-1744],'parasol','man'),
    walk([-851,-1742],[-872,-1731],'basket'),
    walk([-833,-1752],[-802,-1752],'man','child'),
    talk([-820,-1760],[-818.6,-1760],'woman','woman'),
    walk([-848,-1759],[-850,-1775],'worker'),
    walk([-746,-1536],[-733,-1560],'woman'),
    walk([-738,-1621],[-747,-1657],'basket'),
    walk([-752,-1675],[-762,-1704],'worker','child'),
    walk([-770,-1716],[-790,-1738],'woman'),
    walk([-788,-1770],[-767,-1774],'man','worker'),
    walk([-806,-1797],[-780,-1803],'basket')
  ],
  'Torreón':[
    walk(towerPoint(-6.4,-5),towerPoint(-6.4,5),'guard')
  ].map(path=>({...path,lift:0}))
}
