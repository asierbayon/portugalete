// Sample a level doorstep in plot coordinates. Local +Z faces outward.
export function threshold(ground,x,z,angle,u,v,halfWidth){
  const c=Math.cos(angle),s=Math.sin(angle)
  let high=-Infinity
  for(const a of [u-halfWidth,u,u+halfWidth])for(const b of [v,v+.4]){
    high=Math.max(high,ground(x+a*c+b*s,z-a*s+b*c))
  }
  return high+.06
}
