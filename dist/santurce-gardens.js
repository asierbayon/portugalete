// Masonry, carpentry and planting shared by the villas along the road
// from Peñota. Buildings have their own axes. The boundary walls follow
// the terrain in world coordinates, independent of the house floors.
const {PI,cos,sin,hypot,atan2,ceil}=Math
export const iron=0x2a3739,stone=0xbba27e,pale=0xf2e0bd,wood=0x653c2d
export function gardens({scene,ground,place,add,b,rock,tree,S,obstacle,cylinder,inlay,glass}){
  function ashlar(u,h,v,w,l,d,c=stone,a=0){add(rock(w,l,d),u,h,v,w,l,d,c,a)}
  function building({x,z,a,w,d}){
    const y=ground(x,z)+.18
    const at=(u,v)=>[x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v]
    place(x,y,z,a)
    ashlar(0,-.35,0,w+.18,1.7,d+.18)
    return {
      block(u,v,width,depth,h){obstacle(...at(u,v),width,depth,y+h,a)},
      perch(u,v,h){
        const [x,z]=at(u,v)
        scene.userData.perches.push({x,y:y+h,z})
      }
    }
  }
  function panel(u,h,v,w,l,trim=pale,door=false){
    b(u,h,v,w+.31,l+.26,.19,trim)
    if(door){
      b(u,h,v+.12,w,l,.105,wood)
      for(const s of [-1,1])for(const k of [-1,1]){
        b(u+s*w*.246,h+k*l*.24,v+.181,w*.414,l*.441,.051,0x85583e)
        b(u+s*w*.246,h+k*l*.24,v+.217,w*.338,l*.375,.024,wood)
      }
      b(u,h,v+.226,.076,l,.045,iron)
      b(u-.115,h-.176,v+.249,.108,.18,.062,0xce9b52)
    }else{
      inlay(u,h,v+.112,w,l,glass)
      b(u,h,v+.142,.069,l,.092,wood)
      b(u,h-l*.5,v+.164,w+.54,.126,.32,trim)
    }
    b(u,h+l*.5+.13,v+.15,w+.47,.15,.3,trim)
  }
  function railing(u,h,v,width,a=0){
    const m=ceil(width/.215)
    for(const l of [.16,.86])b(u,h+l,v,width,.063,.08,iron,a)
    for(let i=0;i<=m;i++){
      const d=width*(i/m-.5),w=i===0||i===m?.072:.039
      b(u+d*cos(a),h+.445,v-d*sin(a),w,.93,w,iron,a)
    }
  }
  function balcony(u,h,v,width,depth){
    b(u,h-.11,v+depth/2,width+.26,.23,depth+.18,stone)
    railing(u,h,v+depth,width)
    for(const s of [-1,1]){
      railing(u+s*width/2,h,v+depth/2,depth,PI/2)
      b(u+s*(width/2-.24),h-.54,v+depth*.32,.18,depth+.22,.17,wood,0,0,-.72)
    }
  }
  function pier(x,z){
    place(x,ground(x,z),z)
    ashlar(0,1.04,0,.87,2.64,.87)
    b(0,2.34,0,1.05,.17,1.05,pale)
    cylinder(0,2.5,0,.45,.23,stone)
    add(S,0,2.83,0,.61,.71,.61,pale)
    obstacle(x,z,.87,.87,ground(x,z)+3)
  }
  function fence(line,high=.63,rails=true){
    for(let i=1;i<line.length;i++){
      const [x,z]=line[i-1],[X,Z]=line[i]
      const L=hypot(X-x,Z-z),a=atan2(z-Z,X-x),n=ceil(L/3.6)
      for(let j=0;j<n;j++){
        const t=(j+.5)/n,u=x+t*(X-x),v=z+t*(Z-z),h=ground(u,v)
        place(u,h,v,a)
        ashlar(0,.5*high-.41,0,L/n+.035,high+.82,.49,0xaf9578)
        b(0,high,0,L/n+.025,.138,.59,0xd5c1a1)
        if(rails)railing(0,high,0,L/n)
        if(rails&&j%2===0)b(-L/n/2,high+.1,0,.41,2.01,.54,stone)
        obstacle(u,v,L/n,.46,h+high+(rails?.94:.06),a)
      }
    }
  }
  function plant(x,z,h,slim=false){
    const y=ground(x,z)
    place(x,y,z)
    tree(0,-.13,0,h,slim)
    obstacle(x,z,h*(slim?.12:.31),h*(slim?.12:.31),y+h*.95)
  }
  function bed(x,z,w,d,a){
    place(x,ground(x,z),z,a)
    b(0,.07,0,w,.27,d,0x745640)
    for(const s of [-1,1]){
      b(0,.23,s*d/2,w,.27,.21,0xd5c9a8)
      b(s*w/2,.23,0,.21,.27,d,0xd5c9a8)
    }
    for(let i=0;i<32;i++){
      const t=i*PI/16,u=.31*w*sin(t),v=.34*d*cos(t)
      add(S,u,.37,v,w*.23,.57,d*.16,0x567749,t)
      add(S,u,.61,v,.31,.28,.22,i%5?0xe16743:0xf0c171)
    }
    add(S,0,.42,0,.39*w,.78,.35*d,0x849640)
  }
  function grove(x,z,n,m,step=7){
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const k=i*11+j*7+x
      plant(x+i*step+sin(k)*1.8,z-j*step+cos(k)*1.4,
        6.8+sin(k*1.37)*2.4+(k%4?1:5),k%4===0)
    }
  }
  return {ashlar,building,panel,railing,balcony,pier,fence,plant,grove,bed}
}
