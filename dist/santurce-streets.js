// Street alignments follow the 1888 and 1901 plans. Keep a way through
// from both Peñota lanes, and leave a gap between the sea and the church.
import {coast} from './santurce-plan.js'

export const murrieta=[[-391,-750],[-425,-802],[-462,-857],[-509,-921],
  [-549,-984],[-588,-1042],[-620,-1098],[-650,-1134],[-664,-1160],
  [-670,-1218],[-672,-1242]]
export const mayor=[[-672,-1242],[-684,-1261],[-692,-1281],[-698,-1324],
  [-710,-1378],[-721,-1425]]
export const waterfront=coast.filter(([z])=>z<=-1132&&z>=-1360).map(([z,x])=>[x,z])
export function santurceStreets({house,route,path,patch,tile,squares,quay,track,boundary}){
  route(8.4,...murrieta)
  route(6.7,...mayor)
  route(4.4,[-326,-705],[-350,-795],[-404,-877],[-454,-940],[-498,-1000],
    [-551,-1075],[-579,-1103],[-618,-1123],[-650,-1134])
  for(const [a,b] of [[[-350,-795],[-405,-772]],[[-404,-877],[-462,-857]],
    [[-454,-940],[-509,-921]],[[-498,-1000],[-549,-984]],[[-551,-1075],[-603,-1068]]])
    route(3.3,a,b)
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
  path(-662,-1267,-643,-1238,0xe6d3b1,squares)
  path(-677,-1241,-650.7,-1228,0xe6d3b1,squares)
  path(-679,-1254,-655,-1229,0xdcc4a1,squares)
  path(-679,-1333,-623,-1273,0xdac6a5,squares)
  path(-690,-1321,-674,-1274,0xdac6a5,squares)
  path(-683,-1278,-644,-1254,0xe6d3b1,squares)
  path(-650,-1276,-633,-1264,0xe6d3b1,squares)
  path(-681,-1239,-659,-1208,0xe6d3b1,squares)
  path(-666,-1210,-652,-1187,0xdac6a5,squares)
  path(-664,-1188,-645,-1179,0xdac6a5,squares)
  route(4.8,[-672,-1242],[-658,-1262],[-638,-1273],[-624,-1298],[-606,-1317],[-577,-1349])
  route(3.8,[-698,-1324],[-659,-1330],[-606,-1317])
  route(3.1,[-664,-1160],[-642,-1154],[-618,-1123])
  route(4.2,[-669,-1205],[-657,-1204])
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
  row([-648,-1122],[-631,-1103],[13,9,11],[4,3,3],13.4)
  row([-614,-1077],[-594,-1044],[9,12,9],[3,4,3],11.8)
  row([-592,-1035],[-565,-993],[11,10,11],[3,2,3],11.8,1)
  row([-657,-1166],[-644,-1163],[12],[3],10.1,-1)
  row([-638,-1159],[-619,-1143],[12,14],[3,4],11.3,-1)
  row([-681,-1234],[-680,-1212],[11,11],[3,4],12)
  row([-697,-1278],[-695,-1268],[11],[3],10,1,'PLAZA','MARDURA')
  row([-702,-1316],[-698,-1284],[12,10,9],[3,4,3],12,1,'MAYOR')
  row([-711,-1359],[-705,-1333],[14,12],[4,3],15)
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
}
