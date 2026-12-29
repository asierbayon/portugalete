// Bridge coordinates in metres. The El Carmen works occupy the flat between
// the passenger line, the Galindo and the left bank of the estuary.
const {abs,min,max,sin}=Math
const banks=[[2450,1070],[3000,1330],[3450,1260],[3750,1090],[4096,1020],[4800,971],[5376,806]]
export function barakaldoBank(z){
  for(let i=1;i<banks.length;i++){
    const [v,u]=banks[i]
    if(z<=v){
      const [a,b]=banks[i-1]
      return b+(u-b)*(z-a)/(v-a)
    }
  }
  return banks.at(-1)[1]
}
const fade=t=>min(1,max(0,t))
export const galindo=x=>2660+max(0,690-x)*.175+43*sin(max(0,690-x)*.009)
export const desiertoTrack=z=>z<3000?766+min(1,(3000-z)/490)**2*54:
  z<4010?766:766-.212*(z-4010)
export function barakaldoHeight(x,z,h){
  const d=barakaldoBank(z)-x
  if(d<0)return -3
  const factor=fade(min(x+1792,z-2432,5376-z)/52)
  let y=h
  function grade(level,limit){
    y+=(level-y)*fade(limit)
  }
  grade(5.1,min((x-610)/105,(4140-z)/138))
  grade(5.1,min((x-170)/187,(3370-z)/118))
  grade(4.6,(abs(z-galindo(x))<120?1:0)*fade((x+1200)/400))
  grade(-3,min((32-abs(z-galindo(x)))/8,(x+1090)/118))
  if(z>2708||z<2612)grade(5.1,(24-abs(x-desiertoTrack(z)))/11)
  grade(34.5,min(139-abs(x-430),128-abs(z-3770))/45)
  grade(36.8,min(114-abs(x+390),108-abs(z-3409))/38)
  if(z>2720){
    grade(5.1,(55-d)/18)
    if(d<6)y=-3
  }
  return h+(y-h)*factor
}
