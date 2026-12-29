import {riverFinds} from './river-finds.js'
import {fixedParts} from './motion.js'
import {round} from './market.js'
import {townAt} from './santurce-plan.js'

// The images stay on the original publishers' servers. Fetch only after a
// visitor explicitly selects a photograph. Never include them in exports.
const archive=[
 ['Mercado de las aldeanas',[-113,4.95,153,-.217,.096,46],'Bizkaia · R.170, antes de 1912 (versión coloreada)',2,'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgCj8KpClb6THtJpcNEZIZjPkG9yTvwcAkrS9x2u0oKGn-FPXmYA3qyxPcHvaHJ0Ig5eL_cbJY9aCg635EVbG_rcGmrDoAetwecLZoZpqOa7EMXjZxZdIAwi03eJA2oGfQuEO6n6zrL9NbZQzoYYF3h6N0Aep6GdcKsYokLA0z9fZPd5til8RUbGZpU_hJQ/w640-h400/Aldeanas.jpg'],
 ['Ría y estación',[-69,6,110,3.06,.012,31],'Gustavo Gillman · 1902',6,'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgOlh18rYChfbt7zbhQPt2ruNLQKvuRKNAmXtvMa0gY_-pdFYQBkLgK0w41tiRQRMTE3GV33gidqrC1QCF-7m9XzYlGxV90tLfPsED5Pj4VTKPUZoNWqBZIUPN2Za8ljz-Wh9LiduA9Nl8L3Ely9FkiPspgQrMw9PwS5lJHg1MQt6J8jQwZOaB2VuamPZOS/w640-h400/planero004-2-4-2_064.jpg'],
 ['Playa del Salto',[-86,5.8,-382,-2.235,.026,46],'Bizkaia · AL0014/0130, 1900',4,'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEheQufk6mysDekeeC9ITtXf1qMqRyncsOs9aXoYpd0O85X1BlpO0lCDGWutCS_tJpAUKMkEkIemcAzdMXPLGvzsMTjpK0lyeVCnNJiGF3tqpF55cPbmoQPvRjiOa9xGUp6aQJbgezjBDG-kzTDu-M9IOAbIczYxVYG2KTVzQemH9DsOEef53DtIOCKts5mV/w640-h444/HISTORICAF%20AL0014-0130_000100.jpg'],
 ['Muelle de Hierro',[-164,25,-373,1.56,-.219,39],'Bizkaia · AL0014/0131, 1900',5,'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiYNqob-6mYYpqUyljPNQHrjkQ-kLJ8XQcTzwAsOEAleiqO4jc0Ucm4M5HEsfO2w8w2yHNfvwmww_rXcfG9dtidt6fjGvc6YoutNwZZN38ggnazeOvBp6tKWIKxuIDnX0zbrxtAGrmeWFimJa_oD-dt1uyTcZu-uYDjNYcJqFCkOmAj9flhpc7tu7nn5yZl/w640-h450/HISTORICAF%20AL0014-0131_000100.jpg'],
 ['Casa Torre · 1904',[-683.48,14.23,-1339.37,-.681,-.149,51.85,395/484],
  'Santurtzi Historian Zehar · Casa Torre, 1904',30,
  'https://garciadeiturrospe.wordpress.com/wp-content/uploads/2015/11/1-casa-torre-1904.jpg',
  'https://santurtzihistorianzehar.net/hierros-que-aun-resisten-al-oxido-y-al-olvido/']
]

export function keepsakes(scene,surface){
  const finds=[
    ['Llave de latón','Bajo un banco que mira a la plaza',-91.77,102],
    ['Reloj de bolsillo','Al pie del Mareómetro',-83.24,-191.6],
    ['Jarra de barro','Entre la fuente y los puestos',-112.5,144],
    ['Placa de Coscojales','Busca la panadería de la primera calle',-179,152],
    ['Aguja de redes','Donde se remiendan las redes',-85,-109],
    ['Cuaderno del secretario','Sestao · Frente a los tres arcos del ayuntamiento',-201,1627],
    ['Moneda de cobre','Algorta · A unos pasos de la fuente del Farol, cuesta abajo',1819,-2380],
    ['Mazo de carpintero','Zierbena · Entre los bancos de trabajo y el borde del muelle',-2513,-5569],
    ['Herradura','Muskiz · En lo alto del puente de El Pobal',-8874.5,-2599],
    ...riverFinds
  ]
  const brass=0xd59636
  fixedParts(scene,'Portugalete • hallazgos',({place,add,disk,b})=>{
    const at=i=>{
      const [,,x,z]=finds[i]
      place(x,surface(x,z)+.023,z)
    }
    at(0)
    b(0,0,0,.28,.033,.037,brass)
    for(let j=0;j<2;j++)b(.122-.057*j,0,.034,.031,.033,.076,brass)
    for(let i=0;i<10;i++)b(-.19+.053*Math.cos(i*.628),0,.053*Math.sin(i*.628),.024,.033,.044,brass,-i*.628)
    at(1)
    add(disk,0,0,0,.219,.044,.219,brass)
    add(disk,0,.024,0,.18,.012,.18,0xf6e0b4)
    b(.023,.036,0,.067,.009,.01,0x363334)
    b(0,.035,-.035,.009,.009,.072,0x363334)
    add(round,0,0,-.119,.049,.049,.045,brass)
    at(2)
    add(round,0,.138,0,.297,.328,.297,0xa2492a)
    add(disk,0,.316,0,.142,.093,.142,0xcc794b)
    add(disk,0,.367,0,.11,.014,.11,0x4e2e21)
    for(let j=0;j<10;j++)b(.094+.109*Math.sin(j*.35),.211+.102*Math.cos(j*.35),0,.044,.041,.04,0xb65936,0,-j*.35)
  })
  // Keep the new finds in their own batches, distant from the market.
  for(let i=5;i<finds.length;i++){
    const [,,x,z]=finds[i]
    fixedParts(scene,finds[i][0],({place,add,disk,b})=>{
      place(x,surface(x,z)+.034,z,.42)
      if(finds[i][4])return finds[i][4]({add,disk,b})
      if(i===5){
        b(0,0,0,.26,.061,.356,0x793820)
        b(.013,0,0,.25,.044,.34,0xf5dfaa)
        b(0,.032,0,.156,.009,.093,brass)
        b(-.104,.032,0,.013,.008,.35,brass)
      }else if(i===6){
        add(disk,0,.012,0,.18,.036,.18,0xb66b32)
        add(disk,0,.032,0,.148,.014,.148,0xd78e50)
        add(round,0,.044,0,.075,.017,.089,0xae622d)
      }else if(i===7){
        b(0,.04,0,.56,.054,.064,0xac6e38)
        b(.214,.046,0,.145,.145,.275,0x694328)
        for(const s of [-1,1])b(.214,.046,s*.105,.15,.15,.022,0x443832)
      }else{
        for(let j=-7;j<=7;j++){
          const a=j*.29
          b(.124*Math.sin(a),0,.147*Math.cos(a),.056,.045,.026,0x45403a,a)
        }
        for(const s of [-1,1])b(s*.11,0,-.116,.034,.045,.12,0x524b40,s*.15)
      }
    })
  }
  let saved=new Set()
  try{saved=new Set(JSON.parse(localStorage.ptObjects||'[]').filter(i=>finds[i]))}catch{}
  function list(){
    document.querySelector('#objects').textContent='Hallazgos · '+saved.size+' de '+finds.length
    const clues=document.querySelector('#clues')
    clues.replaceChildren(...finds.map(([name,hint],i)=>{
      const line=document.createElement('li')
      line.textContent=saved.has(i)?'✓ '+name:hint
      return line
    }))
  }
  list()
  return (pos,message)=>{
    for(const [i,[name,,x,z]] of finds.entries()){
      if(saved.has(i)||Math.hypot(pos.x-x,pos.z-z)>2.3||Math.abs(pos.y-surface(x,z))>3.4)continue
      saved.add(i);list();message('Hallazgo · '+name)
      try{localStorage.ptObjects=JSON.stringify([...saved])}catch{}
    }
  }
}

// The palace and the figure in its garden share one photograph.
const plateIndex=id=>archive.findIndex(row=>row[3]===(id===38?30:id))
export const photoFor=id=>archive[plateIndex(id)]?.[0]

export function album(points,pos,capture){
  const get=id=>document.getElementById(id)
  const dialog=get('album'),select=get('plate'),card=get('postcard'),photo=get('original')
  const g=card.getContext('2d')
  const hasFilters='filter' in g
  let town
  for(const [i,[name]] of archive.entries())select.add(new Option(name,String(i)))
  function compose(){
    const item=archive[Number(select.value)]
    const [name,view,credit,index,url,source]=item??['Recuerdo de la ría']
    town=item?townAt(points[index][1],points[index][2]):townAt(pos.x,pos.z)
    get('comparison').hidden=!item
    if(item){
      get('credit').textContent=credit+' ↗'
      get('credit').href=source??points[index][7]
      get('unavailable').hidden=true
      photo.hidden=false;photo.alt=name+' · '+credit;photo.src=url
    }
    const frame=capture(view)
    const pad=32
    card.width=frame.width+pad*2;card.height=frame.height+pad+100
    g.fillStyle='#f4e8cd';g.fillRect(0,0,card.width,card.height)
    g.strokeStyle='#96734d';g.lineWidth=2
    g.strokeRect(pad-6,pad-6,frame.width+12,frame.height+12)
    g.filter='grayscale(1) sepia(.64) contrast(.94) brightness(1.09)'
    g.drawImage(frame,pad,pad)
    // Older mobile canvases lack the 2D filter property.
    if(!hasFilters){
      const pixels=g.getImageData(pad,pad,frame.width,frame.height)
      for(let i=0;i<pixels.data.length;i+=4){
        const data=pixels.data,y=.299*data[i]+.587*data[i+1]+.114*data[i+2]
        data[i]=y*1.2+6;data[i+1]=y*1.1+5;data[i+2]=y*.93+3
      }
      g.putImageData(pixels,pad,pad)
    }
    g.filter='none'
    g.fillStyle='#503623';g.font='italic 38px Georgia, serif'
    g.fillText(town+' · '+name.split(' · ')[0],pad,card.height-36,card.width-244)
    g.textAlign='right';g.font='26px Georgia, serif'
    g.fillText('hacia 1900',card.width-pad,card.height-38)
  }
  photo.onerror=()=>{photo.hidden=true;get('unavailable').hidden=false}
  function open(id){
    select.value=String(plateIndex(id))
    dialog.showModal();dialog.scrollTop=0;compose()
  }
  get('openAlbum').onclick=()=>open()
  select.onchange=compose
  get('saveCard').onclick=()=>{
    const filename=town+'-1900.png'
    card.toBlob(blob=>{
      if(!blob)return
      const link=document.createElement('a')
      link.download=filename;link.href=URL.createObjectURL(blob)
      link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
    })
  }
  return open
}
