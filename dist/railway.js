import * as T from './three.js'

// The passenger line ran on the fill below Azeta, between the cliff and
// the Galdames loaders. Share the fitted alignment with the terrain and map.
export const platformX=-93.56
export const buffers=162, points=398, horizon=2178
const ramp=(z,start)=>Math.max(0,z-start)
export function trackX(z){
  // Three tangent arcs in plan, straight out of the station.
  return platformX+.00036*ramp(z,600)**2+.00062*ramp(z,900)**2
    -.00098*ramp(z,1320)**2-.00042*ramp(z,1380)**2+.00042*ramp(z,1820)**2
}
export function grade(z){
  // Let the far end blend into the distant plain, beyond the flight limit.
  return 3+.004*Math.min(650,ramp(z,580))-.013*ramp(z,1940)
}
// The second platform road joins the main line beyond the platform ends.
// Sestao–Portugalete was still single track in 1900.
const separation=z=>{
  const u=Math.min(1,ramp(z,350)/(points-350))
  return 4.02*(1-u*u*(3-2*u))
}

export function railway(scene,box,obstacle){
  const vertices=[],colors=[],indices=[],tint=new T.Color()
  // Join neighbouring cross sections with shared edges, even on bends.
  // Each strip has its own vertices so the railheads retain sharp edges.
  function strip(rows,left,right,color){
    tint.setHex(color)
    for(const row of rows){
      const n=vertices.length/3
      for(const edge of [left,right]){
        vertices.push(...row.at(...edge(row)))
        colors.push(tint.r,tint.g,tint.b)
      }
      if(row!==rows[0])indices.push(n-2,n,n-1,n-1,n,n+1)
    }
  }
  function section(z){
    const x=trackX(z),y=grade(z),a=Math.atan(trackX(z+.5)-trackX(z-.5))
    const c=Math.cos(a),s=Math.sin(a),gap=separation(z)
    // Carry the formation onto the coarse background relief outside flight.
    const depth=.24+Math.min(8,ramp(z,1060)*.12)
    return {z,gap,depth,a,at:(u,h)=>[x+u*c,y+h,z-u*s]}
  }
  const rows=[]
  for(let z=buffers;z<=horizon;){
    rows.push(section(z))
    const turnout=z>=350&&z<points
    z+=turnout?1:z<1538?4:20
  }
  const left=r=>[-1.58-r.gap,.30],right=()=>[1.58,.30]
  strip(rows,r=>[-1.58-r.gap-r.depth,.30-r.depth*1.6],left,0x887057)
  strip(rows,left,right,0x827263)
  strip(rows,right,r=>[1.58+r.depth,.30-r.depth*1.6],0x887057)
  for(const siding of [false,true]){
    const path=siding?rows.filter(r=>r.z<=points):rows
    for(const side of [-1,1]){
      const edge=(u,h)=>r=>[side*.824+u-(siding?r.gap:0),h]
      strip(path,edge(-.059,.42),edge(-.059,.555),0x483831)
      strip(path,edge(-.059,.555),edge(.059,.555),0x343939)
      strip(path,edge(.059,.555),edge(.059,.42),0x483831)
    }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  const track=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true}))
  track.name='Portugalete – La Benedicta – Sestao'
  track.receiveShadow=true
  scene.add(track)

  // Space timbers by distance along the curve. Use long shared sleepers
  // under the points, then omit individual timbers in the distant scenery.
  for(let z=buffers+.25;z<1540;){
    const r=section(z),wood=0x50392b
    if(r.gap>2.75)box(wood,...r.at(-r.gap,.37),2.66,.14,.24)
    const extra=r.gap>2.75?0:r.gap
    box(wood,...r.at(-extra/2,.37),2.66+extra,.14,.24,r.a)
    z+=.875*Math.cos(r.a)
  }
  // Timber stops and braced iron legs on the plaza side of the station.
  for(const x of [platformX,platformX-separation(buffers)]){
    const z=buffers+2
    box(0x993f30,x,4.55,z,2.92,.39,.32)
    for(const side of [-1,1]){
      const u=x+side*.824
      box(0x322f2c,u,4.02,z,.17,1.09,.17)
      box(0x322f2c,u,4.02,z-.64,.16,.16,1.64,0,-.66)
      box(0x252827,u,4.55,z+.2,.43,.33,.11)
    }
    obstacle(x,z,3,2.8,4.75)
  }
}
