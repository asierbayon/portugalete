// Street alignments follow the 1888 and 1901 plans. Keep a way through
// from both Peñota lanes, and leave a gap between the sea and the church.
import {coast,dockBank,villaPoint,arana,bellamar,sangines,torrePoint} from './santurce-plan.js'

export const abaro=[[-301,178],[-322,117],[-325,0],[-335,-160],[-331,-332],
  [-345,-366],[-351,-465],[-332,-552],[-355,-655],[-391,-750]]
export const murrieta=[[-391,-750],[-425,-802],[-462,-857],[-509,-921],
  [-549,-984],[-588,-1042],[-620,-1098],[-650,-1134],[-664,-1160],
  [-670,-1218],[-672,-1242]]
export const tramRoad=[[-284,388],[-282,327],[-310,277],[-309,254],[-301,220],
  ...abaro.slice(0,-1),...murrieta.slice(0,-1),[-671.6,-1239]]
export function nearTramRoad(x,z,margin){
  for(let i=1;i<tramRoad.length;i++){
    const [a,b]=tramRoad[i-1],[u,v]=tramRoad[i]
    if(z>b+margin||z<v-margin)continue
    const dx=u-a,dz=v-b
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
    if(Math.hypot(x-a-t*dx,z-b-t*dz)<margin)return true
  }
  return false
}
export const mayor=[[-672,-1242],[-684,-1261],[-692,-1281],[-694,-1316],[-689,-1331],
  [-685,-1352],torrePoint(16.9,-16),[-710,-1425],[-730,-1473],[-749,-1530],[-757,-1555],
  [-779,-1588],[-785,-1634],[-799,-1679],[-805,-1701],[-807,-1747]]
export const virgen=[[-749,-1530],[-731,-1564],[-736,-1612],[-749,-1667],
  [-764,-1709],[-796,-1745],[-807,-1747]]
export const climb=[[-807,-1747],[-847,-1744],[-877,-1729],[-892,-1710],[-919,-1706]]
export const waterfront=coast.filter(([z])=>z<=-1132&&z>=-1360).map(([z,x])=>[x,z])
export function santurceStreets({house,route,path,patch,tile,squares,quay,track,boundary}){
  route(8.4,...murrieta)
  route(6.7,...mayor)
  route(4.4,[-326,-705],[-350,-795],[-404,-877],[-454,-940],[-498,-1000],
    [-551,-1075],[-579,-1103],[-618,-1123],[-650,-1134])
  for(const [a,b] of [[[-350,-795],[-405,-772]],[[-404,-877],[-462,-857]],
    [[-454,-940],[-509,-921]],[[-498,-1000],[-549,-984]],[[-551,-1075],[-603,-1068]]])
    route(3.3,a,b)
  for(const [site,high,low] of [[arana,-29.96,27.05],[sangines,-24.97,28.17],[bellamar,null,27.67]]){
    if(high)track([villaPoint(site,0,high),villaPoint(site,0,-site.d/2-.24)],3.67)
    const door=site===sangines?1.94:0
    track([villaPoint(site,0,low),villaPoint(site,0,17.62),villaPoint(site,door,site.d/2+(door?5.57:.25))],2.84)
  }
  // The old hamlet of La Chicharra behind the shops and the slip.
  route(5.3,[-620,-1098],[-660,-1081],[-691,-1084],[-728,-1103],[-755,-1091])
  route(4.3,[-650,-1134],[-677,-1142],[-709,-1148],[-744,-1140],[-771,-1112])
  route(4.7,[-664,-1160],[-701,-1168],[-737,-1166],[-765,-1197])
  route(3.9,[-712,-1095],[-709,-1148],[-701,-1168],[-704,-1199],[-704,-1208],[-669,-1208])
  route(3.6,[-740,-1140],[-732,-1101])
  route(4.7,[-672,-1242],[-706,-1235],[-749,-1214],[-765,-1197])
  route(3.4,[-705,-1236],[-704,-1208])
  route(3.8,[-684,-1261],[-724,-1266],[-749,-1214])
  // Extend the stone promenade over the old quay, leaving the coping
  // exposed. Subdivide the long pieces to preserve the texture scale.
  for(let i=1;i<waterfront.length;i++){
    const [x,z]=waterfront[i-1],[X,Z]=waterfront[i]
    const length=Math.hypot(X-x,Z-z),n=Math.ceil(length/5)
    const at=(t,d)=>[x+(X-x)*t-d,z+(Z-z)*t]
    const cells=patch([at(0,9),at(0,.3),at(1,.3),at(1,9)],quay)
    for(let j=0;j<n;j++)tile(cells,at(j/n,9),at(j/n,.3),at((j+1)/n,.3),at((j+1)/n,9),
      0xd8c7ad,0,length*j/n/4,2.17,length*(j+1)/n/4)
  }
  path(-681,-1258,-652,-1212,0xe6d3b1,squares)
  path(-679,-1267,-639,-1238,0xe6d3b1,squares)
  path(-677,-1241,-650.7,-1228,0xe6d3b1,squares)
  path(-679,-1254,-655,-1229,0xdcc4a1,squares)
  path(-679,-1333,-623,-1273,0xdac6a5,squares)
  path(-690,-1321,-674,-1274,0xdac6a5,squares)
  path(-683,-1278,-644,-1254,0xe6d3b1,squares)
  path(-650,-1276,-633,-1264,0xe6d3b1,squares)
  path(-681,-1239,-659,-1208,0xe6d3b1,squares)
  path(-666,-1210,-652,-1187,0xdac6a5,squares)
  path(-664,-1188,-645,-1179,0xdac6a5,squares)
  // Plaza de la Constitución, cut off from the harbour by a row of
  // houses. Leave the old public lane between their doors and the portico.
  route(4.8,[-684,-1261],[-672,-1264],[-658,-1266.2],[-648,-1275],[-636,-1288],[-644,-1301],
    [-630,-1317],[-603,-1329],[-580,-1330])
  route(3.8,[-691.33,-1324],[-659,-1326],[-630,-1317])
  path(-654,-1326,-618,-1306,0xe8d6b8,squares)
  path(-634,-1334,-597,-1313,0xe8d6b8,squares)
  path(-602,-1339,-586,-1316,0xd7c6a8,squares)
  path(-592,-1340,-582,-1324,0xd7c6a8,squares)
  path(-625,-1342,-597,-1334,0xe8d6b8,squares)
  path(-609,-1361,-574,-1339,0xd7c6a8,squares)
  path(-586,-1339,-578,-1328,0xd7c6a8,squares)
  track([[-580,-1353],[-582,-1364],[-594,-1381],[-601,-1392],
    [-621,-1398],[-637,-1404],[-657,-1415],[-657,-1426]],4.37)
  track([[-634,-1287.8],[-613,-1308.8]],3.25)
  route(3.1,[-664,-1160],[-642,-1154],[-618,-1123])
  route(4.2,[-669,-1205],[-657,-1204])
  // The earlier plaza extended out across the location of the Docke.
  // Clip the square, footways and kerbs at the coping, leaving the water
  // and the two lower flights of steps clear all the way to the slip.
  for(let i=1;i<dockBank.length;i++){
    const [z,x]=dockBank[i-1],[Z,X]=dockBank[i]
    patch([[x-.035,z],[-555,z],[-555,Z],[X-.035,Z]],squares)
  }
  // A street wall made up of unequal plots. The two ends describe the
  // façade line, so a deeper house takes up more of its own rear court.
  function row([x,z],[X,Z],widths,levels,depth,side=1,lane,shop){
    const L=Math.hypot(X-x,Z-z),dx=(X-x)/L,dz=(Z-z)/L
    const total=widths.reduce((a,b)=>a+b)
    const a=Math.atan2(dx,dz)+(side<0?Math.PI:0)
    let along=0
    for(const [i,w] of widths.entries()){
      const d=depth+[0,1.13,-.73,.52,-.25][i%5],span=w*L/total
      const u=along+span/2,v=side*d/2
      const front=lane&&i<3?{lane,number:i*2+(side>0?1:2),shop:i?null:shop}:null
      house(x+dx*u-dz*v,z+dz*u+dx*v,d,span-.32,levels[i%levels.length],
        lane?'old':'urban',[4,1,0,6,4,3,2,7][i%8],undefined,a,front)
      along+=span
    }
  }
  // Cristóbal Murrieta, Fonda de León and the old council square.
  row([-675,-1204],[-671,-1170],[11,8,10,9],[4,3,4,3],12,1,'MURRIETA','FONDA DE LEÓN')
  row([-673,-1153],[-669,-1144],[12],[3],6.4,-1)
  // The three frontages beside the passing loop have a stone footway.
  // Meet the carriageway across the kerb, clear of the passing loop.
  function frontage(start,end,widths,levels,depth,width){
    row(start,end,widths,levels,depth)
    const [x,z]=start,[X,Z]=end,L=Math.hypot(X-x,Z-z)
    const at=(t,d)=>[x+(X-x)*t+(Z-z)*d/L,z+(Z-z)*t-(X-x)*d/L]
    const cells=patch([at(0,0),at(1,0),at(1,width),at(0,width)],squares)
    tile(cells,at(0,0),at(1,0),at(1,width),at(0,width),0xe2d4bd,0,0,L/4,width/4)
  }
  frontage([-648,-1122],[-631,-1103],[13,9,11],[4,3,3],13.4,2.62)
  frontage([-614,-1077],[-594,-1044],[9,12,9],[3,4,3],11.8,1.74)
  frontage([-592,-1035],[-565,-993],[11,10,11],[3,2,3],11.8,4.73)
  row([-657,-1166],[-644,-1163],[12],[3],10.1,-1)
  row([-638,-1159],[-619,-1143],[12,14],[3,4],11.3,-1)
  row([-681,-1234],[-680,-1212],[11,11],[3,4],12)
  row([-697,-1278],[-695,-1268],[11],[3],10,1,'PLAZA','MARDURA')
  row([-702,-1316],[-698,-1284],[12,10,9],[3,4,3],12,1,'MAYOR')
  row([-714,-1348],[-709,-1327],[14,12],[4,3],13)
  row([-699,-1332],[-697,-1323],[9],[3],7.3)
  // Smaller labourers' houses, back alleys and gardens of La Chicharra.
  row([-700,-1150],[-675,-1145],[8,9,8],[2,3],8,-1)
  row([-706,-1140],[-708,-1108],[9,10,8,7],[3,2,2],9.4,-1,'LA CHICHARRA')
  row([-675,-1137],[-693,-1140],[8,10],[2,3],9,-1)
  row([-687,-1090],[-665,-1087],[11,10],[3,2],10,-1)
  row([-685,-1078],[-710,-1090],[10,8,10],[2,3,2],11,-1)
  row([-735,-1135],[-732,-1115],[10,10],[2,3],6.8,-1)
  row([-714,-1138],[-716,-1110],[8,10,8],[2,3,2],7.6)
  row([-716,-1153],[-734,-1150],[9,9],[3,2],8.8)
  row([-695,-1172],[-697,-1197],[8,9,9],[3,3,2],8.2)
  row([-709,-1209],[-710,-1225],[8,8],[2,3],9,-1)
  row([-717,-1173],[-736,-1173],[10,10],[2,3],10.1)
  row([-746,-1131],[-759,-1114],[11,10],[3,2],7.2,-1)
  house(-731,-1081,11,16,2,'rural',4,undefined,.4)
  house(-760,-1081,11,14,2,'rural',3,undefined,-1)
  track([[-765,-1197],[-785,-1167],[-805,-1162]],2.9)
  boundary([[-736,-1190],[-724,-1202],[-724,-1220]],1.05)
  boundary([[-781,-1172],[-757,-1152],[-751,-1156],[-775,-1183]],1.19)

  // The house and planted court are uphill of the lane. Keep the
  // approach to the steps level and connect it to the street on the east.
  const forecourt=[torrePoint(-13,30.5),torrePoint(-13,46),torrePoint(11,46),torrePoint(15.5,30.5)]
  tile(patch(forecourt,quay),...forecourt,0xe2d0b4,0,0,4,7)
  // The eastern fence recedes from the road on the way down to the steps.
  const walk=[torrePoint(12.52,10.8),torrePoint(7.55,30.5),torrePoint(15.5,30.5),torrePoint(15.5,10.8)]
  tile(patch(walk,quay),...walk,0xdcd0b8,0,0,5,1.39)
  track([[-689,-1331],torrePoint(0,43.5)],5.65)
  track([torrePoint(17,-17),[-732,-1391],[-771,-1377],[-791,-1386]],3.8)
  track([[-728,-1462],[-715,-1465],[-698.65,-1465]],3.2)
  route(3.7,[-731,-1475],[-760,-1471],[-784,-1471],[-804,-1452])
  track([[-762,-1472],[-762,-1476]],2.7)
  route(3.4,[-685,-1352],[-660,-1360],[-640,-1375],[-634,-1352],[-622,-1337],[-603,-1329])
  row([-680,-1348],[-683,-1335],[9,8],[3,4],10,-1)
  row(torrePoint(22,-9),torrePoint(22,20),[13,8],[3,2],13.3,-1)
  house(-653,-1392,12,16,3,'old',1,undefined,2.94)
  row([-704,-1424],[-696,-1403],[10,9],[3,2],13.1,-1)
  house(-755,-1446,10,14,2,'rural',1,undefined,-.17)
  house(-776,-1460,10,12,2,'rural',5,undefined,-1.69)
  house(-768,-1485,16,25,2,'rural',4,undefined,-1.51)
  house(-754,-1510,10.7,13.8,3,'old',4,undefined,.28)
  house(-724,-1504,14,14.9,3,'villa',6,undefined,-2.85)
  boundary([[-778,-1443],[-796,-1435],[-810,-1449],[-786,-1468]],1.16)
  boundary([[-741,-1481],[-744,-1498],[-762,-1502],[-787,-1503],[-793,-1476]],1.04)
  // Front and rear of the terrace, the older house behind Isabelón,
  // and the small buildings along the north side of the square.
  row([-615,-1310.77],[-632,-1293.77],[9,8,9],[4,4,3],8.53,1,'LA RIBERA')
  house(-616.9,-1349.8,10.38,13,2,'old',1,undefined,-.14)
  house(-618.3,-1366.5,13.6,12,2,'rural',4,undefined,.1)
  house(-646.2,-1339.4,10.41,14.1,3,'old',2,undefined,-.67)
  house(-661.5,-1342.7,12.42,12.56,3,'old',4,undefined,-1.26)
  house(-633.5,-1379.8,9.4,10.1,2,'rural',0,undefined,-.22)
  // At Balparda the carriage road divides from the path to the chapel.
  // Follow El Lugar up past the tobacconist into the two small squares.
  track(virgen,2.62)
  track([[-776,-1584],[-796,-1571],[-818,-1567],[-840,-1570]],2.9)
  track([[-786,-1635],[-819,-1627],[-841,-1636],[-867,-1629]],2.3)
  track([[-759,-1557],[-752,-1561]],3.2)
  house(-765,-1534,14,17,3,'urban',2,undefined,.23)
  house(-756,-1584,16.3,19.4,3,'villa',3,undefined,.05)
  house(-758,-1623,12,15,3,'villa',4,undefined,3.05)
  house(-797.5,-1609,13,17,2,'rural',1,undefined,.13)
  house(-819,-1582,9,12,2,'rural',7,undefined,-1.32)
  house(-852,-1611,12,17,2,'rural',6,undefined,1.5)
  row([-784,-1669],[-779,-1643],[14,12],[2,3],10.2,-1)
  row([-801,-1664],[-793,-1640],[11,12],[2,3],10.2)
  row([-794,-1692],[-790,-1680],[12],[2],9.8,-1,'EL LUGAR','ESTANQUILLO')
  path(-818,-1714,-791,-1694,0xe2c8a5,squares)
  row([-818,-1717],[-818,-1691],[9,9,8],[3,2,2],10.2,1,'RISQUERA')
  row([-790,-1719],[-790,-1696],[11,10],[3,2],10,-1)
  track([[-805,-1702],[-795,-1729],[-769,-1717]],2.5)
  route(4.4,...climb)
  path(-838,-1763,-794,-1740,0xe3ceaa,squares)
  path(-817,-1749,-799,-1738,0xe3ceaa,squares)
  track([[-827,-1749],[-827,-1736.42]],3.81)
  track([[-820,-1756],[-820,-1764]],3.2)
  track([[-805,-1756],[-790,-1769],[-764,-1775],[-739,-1798]],2.85)
  track([[-825,-1745],[-846,-1751],[-850,-1778],[-852,-1810],[-870,-1840],[-887,-1853]],3.4)
  track([[-851,-1791],[-811,-1796],[-777,-1804],[-751,-1807],[-739,-1798]],2.15)
  house(-854,-1725,14,17,3,'villa',6,undefined,1.15)
  house(-780,-1754,12,17,3,'villa',4,undefined,2.4)
  house(-731,-1700,11.5,14.8,2,'rural',5,undefined,-2.88)
  house(-763,-1743,10,11,2,'urban',1,undefined,-2.43)
  row([-861,-1785],[-858,-1755],[10,8,11],[2,2,3],10.8)
  house(-840,-1825,11,16,2,'rural',0,undefined,2.78)
  house(-829,-1810,10,13,2,'rural',5,undefined,-1.34)
  row([-881,-1841],[-865,-1811],[13,10,11],[3,2,2],11)
  house(-806,-1823,10.2,17,2,'rural',3,undefined,-1.39)
  house(-894,-1729,11,13,2,'rural',4,undefined,1.22)
  row([-900,-1702],[-881,-1701],[9,10],[2],9,1)
  track([[-916,-1706],[-926,-1692],[-938,-1670]],2.4)
  boundary([[-838,-1677],[-841,-1701],[-858,-1703],[-874,-1692],[-866,-1650],[-852,-1656]],1.16)
  boundary([[-800,-1785],[-788,-1788],[-757,-1795],[-743,-1804]],.84)
  boundary([[-745,-1790],[-746,-1762],[-751,-1740],[-744,-1726]],.83)

  // The long walk along the rocks and the scattered houses of Campo
  // Grande. Private drives have gaps in the orchard walls.
  track([[-427,-805],[-449,-794],[-476,-793],[-508,-801],[-531,-794]],3.11)
  track([[-494,-900],[-522,-896],[-558,-900],[-583,-884]],2.69)
  track([[-588,-1042],[-598,-1035],[-619,-1014],[-642,-998]],2.65)
  house(-448,-780,13.7,17,3,'villa',4,undefined,.41)
  house(-498,-781,11,15,2,'rural',1,undefined,1.64)
  house(-525,-909,11.93,14.8,2,'rural',6,undefined,.22)
  house(-560,-879,11.4,16.9,2,'rural',4,undefined,1.14)
  house(-623,-1033,14,18,3,'villa',7,undefined,.42)
  house(-632,-985,13.18,17.8,2,'rural',3,undefined,1.41)
  house(-539,-1028,9.9,13,2,'old',5,undefined,-2.55)
  house(-526,-1061,8.6,12,2,'rural',4,undefined,2.66)
  house(-388,-811,11.5,15.5,3,'villa',1,undefined,.54)
  house(-371,-759,11,14,2,'rural',5,undefined,-2.71)
  house(-359,-730,12.1,14.4,2,'rural',4,undefined,-2.94)
  track([[-419,-793],[-397,-807]],2.34)
  track([[-573,-1021],[-546,-1025]],2.81)
  boundary([[-475,-795],[-472,-831],[-452,-837],[-435,-811]],1.04)
  boundary([[-481,-787],[-520,-793],[-530,-761],[-502,-754],[-461,-767]],1.17)
  boundary([[-538,-906],[-548,-918],[-570,-919],[-584,-900]],1.14)
  boundary([[-608,-1018],[-603,-1036],[-639,-1050],[-672,-1032],[-658,-1012]],1.21)
  boundary([[-575,-975],[-582,-999],[-613,-1007],[-625,-992],[-599,-972]],.98)
  boundary([[-383,-796],[-368,-800],[-396,-843],[-416,-834]],1.11)
  boundary([[-532,-1013],[-550,-1012],[-556,-1020]],.99)
  boundary([[-542,-1043],[-529,-1030],[-513,-1011],[-522,-1005]],1.09)
  boundary([[-560,-1090],[-545,-1084],[-518,-1046],[-502,-1019],[-475,-982]],.91)
  boundary([[-472,-978],[-442,-937],[-407,-896],[-393,-872]],.96)
  boundary([[-388,-864],[-339,-795],[-324,-750]],.95)
}
