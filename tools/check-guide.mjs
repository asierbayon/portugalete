import {townAt} from '../dist/santurce-plan.js'
import {points as guide} from '../dist/guide.js'
// Prueba la guía con una partida anterior a la ampliación del recorrido.
// Se ejecuta sin WebGL, servidor ni navegador.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {photoFor} from '../dist/album.js'
const source=readFileSync(new URL('../dist/flight.js',import.meta.url),'utf8')
const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8')
const data=source.slice(source.indexOf('let found='),source.indexOf('let mode='))
const discover=source.slice(source.indexOf('function discover()'),source.indexOf('const gpu='))
const entry=source.slice(source.indexOf('const requested='),source.indexOf('function restart()'))
assert.match(html,/<html lang="es">/)
for(const view of [...guide.slice(45).map(p=>p[8]),'salazar','cristo','santa-clara','piloto','punta','hoyos','azeta','lexarza','miraflores','mazas','estacion','benedicta','capilla','vapor','cargaderos','polvorin','fuerte','serantes','pretil','barandilla','santurce','san-jorge','murrieta','sardineras','coscojales','andenes','casa-torre','calle-mayor','mamariga','virgen-del-mar','tranvia','arana','sangines','bellamar','fortuna','pasarela','llano','isabelon','lo-liso','docke','canon','caballos','vacas','ovejas','unknown','']){
  let start
  const dom={},localStorage={pt1900:JSON.stringify(Array.from({length:10},(_,i)=>i))}
  const state={townAt,points:guide,photoFor,localStorage,URLSearchParams,location:{search:'?view='+view},preview:[0],
    $:key=>dom[key]??={},spawn:p=>start=p,sound:null,hypot:Math.hypot,pos:{},message:()=>{}}
  const points=runInNewContext(data+entry+discover+'\npoints',state)
  const total=points.length
  assert.ok(html.includes('id="count">0/'+total+'<'))
  assert.equal(dom['#count'].textContent,'10/'+total)
  assert.equal(dom['#entries'].innerHTML.match(/href="https:/g).length,total)
  if(!view){
    assert.equal(start,state.preview)
    assert.match(dom['#progress'].textContent,/^Has visitado 10 de /)
    const entries=dom['#entries'].innerHTML
    assert.equal(entries.match(/aria-label="Visitado"/g).length,10)
    assert.equal(entries.match(/aria-label="Sin visitar"/g).length,total-10)
    assert.equal(entries.match(/>Volar desde aquí<\/button>/g).length,total)
    assert.equal(photoFor(30),'Casa Torre · 1904')
    assert.equal(photoFor(30),photoFor(38))
    assert.equal(entries.match(/class="compare"/g).length,points.filter((p,i)=>photoFor(i)).length)
    assert.equal(photoFor(-1),undefined)
    dom['#towns'].querySelector=()=>null
    const towns=[...new Set(points.map(([,x,z])=>townAt(x,z)))]
    for(const town of towns){
      assert.ok(dom['#towns'].innerHTML.includes('data-town="'+town+'"'),town)
      state.filterTown(town)
      const list=dom['#entries'].innerHTML
      assert.ok(list.includes('Volar desde aquí'),town)
      points.forEach(([,x,z],i)=>assert.equal(list.includes('data-id="'+i+'"'),townAt(x,z)===town))
    }
    state.filterTown(towns.at(-1))
    assert.equal(dom['#entries'].innerHTML,entries)
    const search=dom['#guideSearch']
    for(const [text,desired] of [['Ciérvana','Zierbena'],['baracaldo','Barakaldo'],['SANTURTZI','Santurce'],['Guecho','Getxo']]){
      search.value=text
      search.oninput()
      const list=dom['#entries'].innerHTML
      points.forEach(([,x,z],i)=>{
        if(townAt(x,z)===desired)assert.ok(list.includes('data-id="'+i+'"'),text)
      })
    }
    search.value='puente san agustin'
    search.oninput()
    assert.match(dom['#entries'].innerHTML,/Perro Chico/)
    state.filterTown('Getxo')
    assert.equal(dom['#entries'].innerHTML,'')
    assert.match(dom['#progress'].innerHTML,/Sin resultados en Getxo/)
    dom['#progress'].onclick({target:{closest:()=>true}})
    assert.equal(search.value,'')
    assert.equal(dom['#entries'].innerHTML,entries)
    let notice
    state.message=text=>notice=text
    for(const [,x,z] of points.slice(10)){
      state.pos={x,z}
      state.discover()
    }
    assert.equal(dom['#count'].textContent,total+'/'+total)
    assert.match(dom['#progress'].textContent,/^Ya has visitado todos los lugares/)
    assert.match(notice,/¡Has visitado todos los lugares!/)
    continue
  }
  if(view==='unknown'){assert.equal(start,state.preview);continue}
  if(['caballos','vacas','ovejas'].includes(view)){
    const [x,y,z,yaw]=start
    const [u,v]=view==='vacas'?[-1636,-2270]:view==='ovejas'?[-2190,-2874]:[-2176,-2888]
    assert.ok(Math.hypot(x+8*Math.sin(yaw)-u,z-8*Math.cos(yaw)-v)<3)
    assert.ok(y>200&&dom['#placeName'].textContent.toLowerCase().includes(view))
    continue
  }
  if(view==='coscojales'||view==='andenes'){
    const [x,y,z,yaw]=start
    const [u,v]=view==='coscojales'?[-185,157]:[-87,173]
    assert.ok(Math.hypot(x+15*Math.sin(yaw)-u,z-15*Math.cos(yaw)-v)<2)
    assert.ok(view==='coscojales'?y>15&&y<17:y>5&&y<8)
    assert.match(dom['#placeName'].textContent,/Coscojales|Andenes/)
    continue
  }
  if(view==='pretil'||view==='barandilla'){
    const [x,y,z]=start
    assert.ok(y>4&&y<5&&Math.abs(x+80)<2)
    assert.ok(view==='pretil'?z>62&&z<76:z<-195&&z>-201)
    assert.match(dom['#placeName'].textContent,/Muelle/)
    continue
  }
  if(view==='cargaderos'){
    assert.equal(dom['#placeName'].textContent,'Cargaderos de La Benedicta')
    const [x,y,z,yaw]=start
    assert.ok(y>10&&Math.hypot(x+30*Math.sin(yaw)+13,z-30*Math.cos(yaw)-777)<5)
    continue
  }
  const matches=points.filter(item=>item[8]===view)
  assert.equal(matches.length,1)
  const [name,x,z,r]=matches[0]
  assert.equal(dom['#placeName'].textContent,name)
  const [sx,sy,sz,yaw]=start,d=Math.hypot(sx-x,sz-z)
  assert.ok(sy>0&&d>r)
  if(view==='estacion'){
    assert.equal(points.indexOf(matches[0]),6)
    assert.ok(Math.abs(sx+Math.sin(yaw)*d-x)<15)
    continue
  }
  if(view==='capilla'){
    assert.equal(points.indexOf(matches[0]),21)
    state.pos.x=sx
    state.pos.z=sz
    state.discover()
    assert.equal(dom['#count'].textContent,'10/'+total)
  }
  state.pos.x=sx+Math.sin(yaw)*d
  state.pos.z=sz-Math.cos(yaw)*d
  state.discover()
  assert.ok(JSON.parse(localStorage.pt1900).includes(points.indexOf(matches[0])),name)
  if(view==='capilla')assert.equal(dom['#count'].textContent,'11/'+total)
}
console.log('Guía en español, visitas guardadas, enlaces directos e inicio predeterminado verificados.')
