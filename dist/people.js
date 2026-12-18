import * as T from './three.js'

// Shared, faceted shapes for walkers, workers and passengers. Local +Z is
// forward. Keep each person's choices fixed for the lifetime of the batches.
const round=new T.IcosahedronGeometry(.5), taper=new T.CylinderGeometry(.34,.5,1,8)
const hem=new T.CylinderGeometry(.49,.5,1,8)
const canopy=new T.ConeGeometry(.5,1,10)
const linen=0xfff1d4, leather=0x442e23, ink=0x272329, brass=0xe2ae54
const sides=[-1,1]

export function outfit(index){
  return {
    hair:[0x42291e,0x251d1c,0x754533,0x74665b,0x35251e][index%5],
    trim:[0x963e36,0x254354,0x64324a,0x255952][index%4],
    trousers:[0x30343c,0x58493f,0x373e3c][index%3],
    moustache:index%3!==1,style:index%3
  }
}

function portrait({add,disk},p,y,z,yaw){
  const {skin,hair,dress,hat,trim,style}=p
  const c=Math.cos(yaw),s=Math.sin(yaw)
  function part(g,x,h,d,w,l,b,color,roll=0){
    add(g,x*c+d*s,y+h,z+d*c-x*s,w,l,b,color,yaw,roll)
  }
  part(round,0,0,0,.274,.354,.302,skin)
  part(round,0,.033,-.056,.294,.322,.244,hair)
  for(const a of sides){
    part(round,a*.111,-.013,-.004,.057,.095,.064,skin)
    part(round,a*.049,.015,.11,.032,.042,.031,ink)
    part(round,a*.096,.06,.044,.06,.135,.09,hair)
  }
  part(round,0,-.015,.129,.059,.082,.068,skin)
  if(!dress&&p.moustache){
    for(const a of sides)part(round,a*.031,-.052,.112,.086,.036,.047,hair,-a*.22)
  }else part(round,0,-.068,.117,.073,.021,.03,0x8f493b)

  if(dress){
    part(round,0,-.023,-.151,.182,.181,.155,hair)
    if(p.headscarf){
      part(round,0,.083,-.033,.348,.289,.341,p.headscarf)
      part(round,0,.053,-.181,.289,.194,.173,p.headscarf)
      for(const a of sides)part(round,a*.081,-.083,-.216,.118,.238,.096,p.headscarf,a*.29)
      return
    }
    part(disk,0,.122,0,.56+.043*style,.032,.55+.043*style,hat)
    part(taper,0,.199,0,.34,.14,.34,hat)
    part(disk,0,.161,0,.338,.047,.338,trim)
    for(const a of sides)part(round,.163,.184,a*.047,.09,.094,.151,linen,a*.4)
    part(round,.18,.18,0,.072,.072,.072,trim)
  }else if(style===1){
    // Wool beret, with a short stalk.
    part(round,0,.136,-.012,.405,.154,.398,hat,-.16)
    part(disk,-.01,.208,-.015,.032,.048,.032,hat)
  }else{
    const tall=style===0
    part(disk,0,.12,0,.448,.033,.448,hat)
    part(disk,0,tall?.222:.186,0,.296,tall?.192:.126,.296,hat)
    part(disk,0,.161,0,.306,.05,.306,tall?ink:trim)
  }
}

// Join two joints in the sagittal plane, including a small overlap at the
// ends. Cuffs and hands follow the bent elbow instead of sliding at the wrist.
function segment({add},x,y,z,endY,endZ,width,color){
  const dy=endY-y,dz=endZ-z
  add(taper,x,(y+endY)/2,(z+endZ)/2,width,Math.hypot(dy,dz)+.04,width,
    color,0,0,Math.atan2(-dz,-dy))
}

export function walker(parts,p,bounce,swing,lift,glance,sway,rightArm){
  const {add,b,disk}=parts
  const {dress,frock,parasol,trousers}=p
  const hip=.87+bounce
  for(const a of sides){
    const up=Math.max(0,a*lift),x=a*.103,z=a*swing*.82
    if(!dress){
      const kneeZ=z*.5+.032+up*.74
      segment(parts,x,.454+up*.4,kneeZ,hip,0,.195,trousers)
      segment(parts,x,.09+up,z,.454+up*.4,kneeZ,.158,trousers)
    }
    add(round,x,.077+up,z+.051,.194,.159,.36,leather,0,0,-up)
    b(x,.034+up,z+.043,.142,.049,.264,ink,0,0,-up)
  }
  if(dress){
    add(taper,0,.513+bounce,0,.725,.844,.668,frock,0,0,.14*swing)
    add(hem,0,.115+bounce,-.398*Math.sin(.14*swing),.744,.058,.687,linen,0,0,.14*swing)
  }
  upperBody(parts,p,hip,glance,swing,sway,undefined,rightArm)
  if(parasol){
    add(disk,.285,1.568+bounce,.275,.029,1.15,.029,leather)
    add(canopy,.285,2.186+bounce,.275,1.29,.355,1.29,parasol)
    add(disk,.285,2.013+bounce,.275,1.29,.047,1.29,linen)
    add(round,.285,2.363+bounce,.275,.078,.101,.078,brass)
  }
}

export function passenger(parts,p,x,y,z,yaw,phase,parent,arms){
  const {place,add,b}=parts
  // Seat the hips just above the bench. Tilt only from the waist up.
  place(x,y+.095,z,yaw,0,1,parent)
  if(p.dress){
    add(round,0,-.041,.177,.532,.302,.741,p.frock)
    add(taper,0,-.31,.369,.597,.551,.428,p.frock)
    add(hem,0,-.567,.369,.608,.043,.444,linen)
  }
  for(const a of sides){
    const side=a*.115
    if(!p.dress){
      segment(parts,side,-.048,.397,0,0,.214,p.trousers)
      segment(parts,side,-.565,.435,-.048,.397,.173,p.trousers)
    }
    add(round,side,-.561,.491,.203,.158,.373,leather)
    b(side,-.61,.49,.144,.048,.274,ink)
  }
  place(x,y+.095,z,yaw,.073*Math.sin(phase),1,parent)
  upperBody(parts,p,0,.51*Math.sin(.83*phase),0,0,phase,arms)
}

function upperBody(parts,p,hip,glance,swing,sway,seatedPhase,rightArm){
  const {add,b,disk}=parts
  const {dress,blouse,frock,coat,skin,trim,parasol,trousers}=p
  const top=dress?(blouse?linen:frock):coat
  const shoulder=hip+.489
  add(taper,0,hip+.322,0,.474,.46,.342,top,0,Math.PI)
  add(round,0,shoulder-.018,0,.572,.245,.374,top)
  if(dress){
    add(disk,0,hip+.105,0,.421,.095,.332,trim)
    add(round,0,hip+.11,.165,.099,.079,.042,brass)
    add(round,0,shoulder-.02,.162,.088,.113,.057,trim)
  }else if(p.workshirt){
    // High-waisted trousers, braces over the shirt and a knotted scarf.
    add(taper,0,hip+.053,0,.457,.24,.335,trousers)
    add(disk,0,hip+.15,0,.425,.071,.326,leather)
    b(0,hip+.15,.167,.09,.052,.021,brass)
    for(const a of sides){
      b(a*.122,hip+.332,0,.045,.369,.3,leather,0,-a*.19)
      b(a*.067,shoulder+.013,.142,.068,.195,.053,trim,0,-a*.81)
    }
    add(round,0,shoulder-.051,.174,.087,.098,.071,trim)
  }else{
    add(taper,0,hip+.061,0,.482,.339,.353,coat)
    b(0,shoulder-.06,.155,.142,.198,.029,linen)
    b(0,shoulder-.055,.176,.044,.192,.025,trim)
    for(const a of sides)b(a*.088,shoulder-.069,.17,.061,.262,.037,coat,0,-a*.48)
    for(const h of [.056,.167,.278])add(round,0,hip+h,.159,.041,.041,.038,brass)
  }
  add(disk,0,shoulder+.09,0,.2,.102,.193,linen)
  portrait(parts,p,shoulder+.233,.02,glance)
  for(const a of sides){
    const grip=parasol&&a===1
    const x=a*(grip?.285:.245)
    const seated=seatedPhase!==undefined
    const arm=typeof rightArm==='function'?rightArm(a):a===1&&rightArm
    const reach=arm?arm.reach:seated?.3:grip?.025:-a*swing+sway
    const elbow=shoulder-.268*Math.cos(reach),z=.268*Math.sin(reach)
    const bend=arm?arm.bend:seated?1.29+.38*Math.sin(seatedPhase*1.6+a):grip?1.61:reach+.32
    const wrist=elbow-.252*Math.cos(bend),forward=z+.252*Math.sin(bend)
    add(round,x,shoulder-.055,0,.2,.228,.222,top)
    segment(parts,x,elbow,z,shoulder,0,.162,top)
    segment(parts,x,wrist,forward,elbow,z,.134,top)
    add(disk,x,wrist,forward,.116,.068,.116,linen,0,0,-bend)
    const handY=wrist-.064*Math.cos(bend),handZ=forward+.064*Math.sin(bend)
    add(round,x,handY,handZ,.126,.161,.14,skin,0,0,-bend)
    if(arm)arm.hold(parts,x,handY,handZ)
  }
}
