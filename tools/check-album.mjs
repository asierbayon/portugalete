// Check that the portrait and landscape plates work without a network or
// WebGL. Only the locally rendered frame may be drawn onto the export.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {album,photoFor} from '../dist/album.js'
import {torrePoint} from '../dist/santurce-plan.js'
const flight=readFileSync(new URL('../dist/flight.js',import.meta.url),'utf8')
const points=runInNewContext(flight.slice(flight.indexOf('const shorePhotos'),flight.indexOf('let found='))+'\npoints')
const options=[],requests=[],labels=[],frame={width:1440,height:900}
const ctx={filter:'',fillRect(){},strokeRect(){},fillText(s){labels.push(s)},drawImage(image){assert.equal(image,frame)}}
const ui={
  plate:{add(option){options.push(option.text)}},
  album:{showModal(){}},
  original:{set src(url){requests.push(url)}},
  postcard:{getContext(){return ctx}}
}
globalThis.document={getElementById:id=>ui[id]??={}}
globalThis.Option=class{constructor(text){this.text=text}}
const pos={x:-80,z:-42}
let angle
const compare=album(points,pos,view=>{angle=view;return frame})
ui.openAlbum.onclick()
assert.equal(ui.plate.value,'-1')
assert.equal(ui.comparison.hidden,true)
assert.equal(angle,undefined)
assert.equal(requests.length,0)
assert.equal(labels.at(-2),'Portugalete · Recuerdo de la ría')
for(const [id,point] of points.entries()){
  if(!photoFor(id))continue
  compare(id)
  assert.equal(options[ui.plate.value],photoFor(id))
  assert.equal(ui.comparison.hidden,false)
  assert.match(requests.at(-1),/^https:\/\//)
  assert.match(ui.credit.href,/^https:\/\//)
  assert.ok(angle.every(Number.isFinite))
  const [x,y,z,yaw,pitch,fov,aspect=1.6]=angle
  assert.ok(y>0&&fov>20&&fov<90)
  if(point[8]==='casa-torre'||point[8]==='fortuna'){
    assert.equal(aspect,395/484)
    assert.equal(labels.at(-2),'Santurce · Casa Torre')
    const [X,Z]=torrePoint(0,11),range=Math.hypot(X-x,Z-z)
    assert.ok(Math.hypot(x+range*Math.sin(yaw)-X,z-range*Math.cos(yaw)-Z)<1.2)
    assert.ok(Math.abs(y+range*Math.tan(pitch)-9)<1.5)
  }
}
ui.original.onerror()
assert.ok(ui.original.hidden&&!ui.unavailable.hidden)
const previous=requests.length
pos.x=-711;pos.z=-1380
ui.openAlbum.onclick()
assert.equal(requests.length,previous)
assert.equal(labels.at(-2),'Santurce · Recuerdo de la ría')
console.log('Álbum, encuadre vertical, vistas locales y separación entre foto y postal verificados.')
