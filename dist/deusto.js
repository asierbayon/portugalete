import * as T from './three.js'
import {walkway} from './walkway.js'

const {cos,sin,atan2,PI}=Math,half=PI/2,sides=[-1,1]
const pale=0xf5dfb9,sand=0xcfac84,cream=0xe6c9a1,ash=0x9f846a,
  dark=0x313e45,oak=0x654332,red=0x9a4f3a,bronze=0x576451
// Extant cores, projected with tools/relief.py. OpenStreetMap contributors
// https://www.openstreetmap.org/relation/278502 (front, inner courts)
// https://www.openstreetmap.org/way/112164512 (nave, not modern south annex).
// The door projects to 2001,8465. Move it 23 m inland and align the
// frontage with bilbaoReach[4..5] to clear the model's wider stone quay.
const college=[2015.46,8447.60,-.69354],parish=[1589,7904,-.498]
function point([x,z,a],u,v){
  return [x+u*cos(a)+v*sin(a),z-u*sin(a)+v*cos(a)]
}
function stop(site,name,id,r,text,u,v,y,pitch,source,url){
  const [x,z]=site,[X,Z]=point(site,u,v)
  return [name,x,z,r,text,[X,y,Z,atan2(x-X,Z-z),pitch],source,url,id]
}

export const deustoPoints=[
  stop(college,'La Universidad de Deusto','deusto',31,
    'Desde la escalinata se domina la ría. Fíjate en los tres cuerpos que avanzan hacia el agua y sobrevuela el central para descubrir los dos claustros a cielo abierto. Francisco de Cubas trazó la universidad, inaugurada en 1886.',
    -29,66,34,-.24,'Universidad Literaria · Open House Bilbao','https://www.openhousebilbao.org/universidad-literaria-de-deusto/'),
  stop(parish,'San Pedro de Deusto','san-pedro-deusto',23,
    'La cúpula del campanario se desplomó durante la misa del alba del 22 de agosto de 1847. En su lugar ves un tejadillo bajo. A ambos lados de la nave se han recreado los antiguos pórticos de la anteiglesia.',
    -53,49,29,-.19,'Apuntes de nuestra pequeña historia de Deusto (PDF)','https://ibarrekolandatarrak.org/wp-content/uploads/2021/04/1981-apuntes-de-nuestra-peouena-historia-de-deusto.pdf#page=17')
]

export function buildDeusto(kit){
  const {scene,obstacle,place,offset,add,b,rock,H,G,opening,cylinder,finish,tree,
    cutStone,inlay,glass,lawnBox}=kit
  const perches=scene.userData.perches??=[],disk=new T.CylinderGeometry(.5,.5,1,16)
  const paving=walkway(scene,'Deusto • Escalinata y atrio',new T.MeshLambertMaterial({
    map:cutStone.map,color:0xd9c4a4,side:T.DoubleSide}))
  let site
  const base=5.5
  function enter(s){
    site=s
    place(s[0],base,s[1],s[2])
  }
  function solid(u,v,w,d,h,under=0){
    obstacle(...point(site,u,v),w,d,base+h,site[2],under?base+under:0)
  }
  function perch(u,v,h){
    const [x,z]=point(site,u,v)
    perches.push({x,y:base+h,z})
  }
  function slab(u,v,w,d,h=.065){
    const corner=(a,b)=>{
      const [x,z]=point(site,u+a*w/2,v+b*d/2)
      return [x,base+h,z]
    }
    paving.quad(corner(-1,-1),corner(-1,1),corner(1,1),corner(1,-1))
  }
  function stone(x,y,z,w,h,d,c=sand){add(rock(w,h,d),x,y,z,w,h,d,c)}
  function block(x,z,w,d,h,r,c=cream){
    stone(x,h/2,z,w,h,d,c)
    b(x,h,z,w+.68,.48,d+.68,pale)
    add(H,x,h+.24,z,Math.min(w,d)+1,r,Math.max(w,d)+1,red,w>d?half:0)
    solid(x,z,w,d,h+r+.24)
    perch(x,z,h+r+.24)
  }
  function pane(x,y,z,w=1.66,h=2.92){
    b(x,y,z,w+.45,h+.44,.16,pale)
    inlay(x,y,z+.09,w,h,glass)
    b(x,y-h/2-.16,z,w+.72,.21,.53,sand)
  }
  // 1886 college. Open courts, without the 2012 covers or later campus.
  // https://www.deusto.es/document/deusto/es/espacios-deusto.pdf#page=25
  // Three pediments in the early view reproduced in Historia ACMB, p.97.
  // https://www.acmbilbao.org/wp-content/files/2011/11/Historia-ACMB.pdf#page=97
  enter(college)
  // Keep the apron out of the steps' triangles. walkingSurface uses
  // the first matching face in each mesh.
  slab(0,12.755,17,3.49)
  block(0,-32,24,64,23,4)
  block(0,-73,42,18,19.5,3.8)
  for(const s of sides){
    slab(s*34.25,10,51.5,9)
    block(s*50,-9,15,30,22,3.5)
    block(s*45,-36.5,15,25,20,3.5)
    block(s*27.25,-15.5,30.5,15,20,3.5)
    block(s*32.25,-56.5,40.5,15,20,3.5)
    slab(s*24.75,-35.75,25.5,26.5)
    slab(s*27.25,-1.25,30.5,13.5)
    add(lawnBox,s*27.25,.06,-1.25,22,.14,9,0x829750)
    for(const k of sides)tree(s*27.25+k*8,.11,-1.25,6.6,true)
    // Set the four arcades on the actual inner faces of each open court.
    for(let i=0;i<4;i++){
      const width=i%2?26.5:25.5
      offset(s*24.75,0,-35.75,i*half)
      const z=-(i%2?25.5:26.5)/2
      for(const y of [5.4,11.3,17.4])b(0,y,z,width,.29,.62,pale)
      for(let j=-3;j<=3;j++){
        const x=j*width/7
        opening(x,.19,z,2.51,4.78,dark)
        pane(x,8.52,z)
        pane(x,14.4,z)
      }
    }
    offset(0,0,0)
    for(const [x,z,w,n,h] of [[s*27.25,-8,30.5,9,20],[s*50,6,15,4,22]]){
      for(const y of [.65,4.2,10.8,16.9,h-.63])b(x,y,z,w+.37,.37,.79,pale)
      for(let j=0;j<n;j++){
        const u=x+(j-(n-1)/2)*w/n
        pane(u,2.38,z,1.52,2.19)
        opening(u,5.08,z,1.94,4.83,dark)
        pane(u,13.81,z,1.81,3.63)
        pane(u,18.44,z,1.51,1.46)
      }
    }
    for(const [x,z,w,n] of [[57.5,-9,30,8],[52.5,-44,40,11]]){
      offset(s*x,0,z,s*half)
      for(const y of [4.2,10.8,16.9])b(0,y,0,w,.35,.64,pale)
      for(let i=0;i<n;i++)for(const y of [2.4,7.6,13.8,18.46])
        pane((i-(n-1)/2)*w/n,y,0,1.57,y<4||y>17?1.52:3.37)
    }
    offset(0,0,0)
  }
  offset(0,0,-64,PI)
  for(let i=-5;i<=5;i++)for(const y of [2.4,7.6,13.8,18.36]){
    const center=Math.abs(i)<3
    pane(i*8.46,y,center?18:0,1.89,y>17?1.35:2.79)
    if(i!==5&&i!==2&&i!==-3)pane((i+.5)*8.46,y,center?18:0,1.89,y>17?1.35:2.79)
  }
  offset(0,0,0)
  for(const y of [3.38,10.8,17.2,21.94])b(0,y,0,25.2,.53,1.12,pale)
  for(let j=-2;j<=2;j++){
    const u=j*4.4
    opening(u,3.49,.07,2.68,6.55,Math.abs(j)<2?oak:dark)
    opening(u,11.53,.07,2.43,4.91,dark,true)
    pane(u,19.55,0,1.73,2.19)
  }
  for(let j=-2.5;j<=2.5;j++){
    const x=j*4.4
    cylinder(x,10.28,.55,.88,13.74,pale)
    for(const y of [3.76,10.68,16.8])b(x,y,.55,1.31,.67,1.33,sand)
  }
  for(const [x,z,w,y,h] of [[0,0,25,23,4.3],[-50,6,15.7,22,3],[50,6,15.7,22,3]]){
    add(G,x,y,z,w,h,1.33,cream)
    for(const s of sides)b(x+s*w/4,y+h/2,z,Math.hypot(w/2,h)+.46,.51,1.72,pale,0,-s*atan2(h,w/2))
    add(disk,x,y+h*.34,z+.69,h*.49,.22,h*.49,ash,0,0,half)
    solid(x,z,w,1.33,y+h+.28)
    perch(x,z,y+h+.28)
  }
  // Independent treads and landing keep the central door reachable on foot.
  for(let j=0;j<=18;j++){
    const depth=j===18?3.9:.395,h=.06+(j+1)*.177,z=j===18?1.95:3.9+(17.5-j)*depth
    stone(0,(h-.025)/2,z,17,h-.025,depth,ash)
    slab(0,z,17,depth,h)
    for(const s of sides)b(s*8.31,(h+.78)/2,z,.49,h+.78,depth,pale)
  }
  for(const s of sides)solid(s*8.31,5.5,.49,11,4.22)
  finish('Deusto • Universidad Literaria y claustros')

  // Three unequal bays, south portal and 1769 sacristy.
  // https://www.bizkaia.eus/dokumentuak/04/ondarea_bizkaia/pdf/Ondare/23%20C.pdf
  // Apuntes, pp. 44–49 (guide link): both lean-tos still stood before 1913.
  enter(parish)
  slab(0,4,64,44)
  block(-2,0,36,16,14.8,4.3,0xba9e80)
  block(19,0,6,15,7.8,2.4)
  for(const s of sides){
    for(const x of [-19,-9,2,15]){
      stone(x,6,s*8.66,1.42,12,1.78,ash)
      solid(x,s*8.66,1.42,1.78,12)
    }
    for(const x of [-14,-3.5,8.5]){
      offset(x,0,s*8,s===1?0:PI)
      opening(0,7.74,.06,2.48,5.72,dark,true)
    }
    offset(0,0,0)
    b(-2,4.98,s*10.83,37,.31,6.54,red,0,0,s*.31)
    b(-2,3.71,s*13.53,36.64,.43,.38,oak)
    solid(-2,s*10.83,37,6.25,6.14,3.5)
    for(let j=0;j<=8;j++){
      const x=-20+j*4.5
      stone(x,.52,s*13.53,.82,1,.82)
      b(x,2.25,s*13.53,.41,2.78,.41,oak)
      solid(x,s*13.53,.68,.68,3.68)
    }
  }
  opening(-3.5,.09,8.17,3.27,5.23,oak)
  block(-21.7,0,8.62,8.62,22,2.13,0xb79a78)
  for(const h of [13,16.3,21.47])b(-21.7,h,0,9.12,.41,9.12,pale)
  for(let j=0;j<4;j++){
    offset(-21.7,0,0,j*half)
    opening(0,16.81,4.37,2.75,4.31,dark)
    b(0,19.36,4.48,2.52,.23,.27,oak)
    cylinder(0,18.58,4.47,1.12,1.39,bronze)
    cylinder(0,17.9,4.47,1.49,.24,bronze)
  }
  offset(0,0,0)
  for(const s of sides)for(const x of [-26,23])tree(x,.06,s*18,7.7)
  paving.finish()
  finish('Deusto • San Pedro y sus dos pórticos')
}
