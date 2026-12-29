import {buildBilbaoWest,bilbaoWestPoints} from './bilbao-west.js'

// Append new stops in release order. Earlier visits use their array index.
export const newPoints=[
  ...bilbaoWestPoints,
]
const builders=[
  buildBilbaoWest,
]
export function districts(kit){
  const updates=builders.map(build=>build(kit)).filter(fn=>typeof fn==='function')
  return (time,camera)=>{
    for(const update of updates)update(time,camera)
  }
}
