import {round} from './market.js'

// These small, imagined possessions belong to the activities already
// described in the guide. Keep the order stable in saved collections.
const brass=0xd19c48,oak=0x87542d,iron=0x403931,cream=0xffecbc
const sides=[-1,1]
export const riverFinds=[
  ['Rodete de tela','Santurce · A media altura en la rampa de las sardineras',-628,-1274,({b})=>{
    for(let i=0;i<18;i++){
      const a=i*Math.PI/9
      b(.141*Math.sin(a),.018,.141*Math.cos(a),.073,.086,.084,i%3?0x974637:cream,a)
    }
    b(.184,.009,.118,.176,.02,.063,0xa85439,-.9)
  }],
  ['Pesas de mercado','Barakaldo · Junto a los puestos de la plaza de Vilallonga',830,3628,({add,disk,b})=>{
    b(0,0,0,.37,.067,.21,oak)
    for(const s of sides)b(0,.044,s*.093,.37,.072,.022,0xb0834f)
    for(let i=0;i<3;i++){
      const x=-.104+.114*i,r=.12-.019*i
      add(disk,x,.076,0,r,.097,brass)
      add(disk,x,.14,0,.045,.054,iron)
      add(disk,x,.161,0,.067,.036,brass)
    }
  }],
  ['Balón de cuero','Leioa · En la boca de la portería más alejada de la Vidriera',812.94,941.02,({add,b})=>{
    add(round,0,.092,0,.258,.258,.258,0x98562d)
    b(0,.208,0,.151,.016,.034,0x623620)
    for(let i=-2;i<=2;i++)b(i*.024,.218,0,.009,.009,.058,cream)
  }],
  ['Tabla de lavar','Erandio · Frente al lado abierto del lavadero de Tartanga',1952.7,3331.5,({b})=>{
    b(0,0,0,.346,.052,.57,oak)
    for(const s of sides)b(.162*s,.036,0,.034,.057,.585,0xbd814b)
    for(let i=-8;i<=5;i++)b(0,.033,.026*i,.302,.027,.014,0xc28b5b)
    b(-.054,.058,.206,.122,.061,.071,0xf4dd9e,-.15)
  }],
  ['Libro con marcapáginas','Deusto · Al pie de la escalinata de la Universidad',2007.53,8457.14,({b})=>{
    for(const s of sides){
      b(s*.136,.008,0,.272,.058,.377,0x683728,0,s*.035)
      b(s*.132,.046,0,.261,.048,.367,cream,0,s*.035)
      for(let j=0;j<12;j++)b(s*.134,.074,.025*j-.133,j%4?.18:.12,.004,.006,0x75604a)
    }
    b(-.023,.074,.096,.018,.009,.282,0x9d3027)
  }],
  ['Bolsa de calderilla','Bilbao · Junto a la caseta del Perro Chico del lado del Ayuntamiento',2433.28,9686.25,({add,b,disk})=>{
    add(round,0,.059,0,.25,.186,.202,0x985733)
    add(disk,0,.157,0,.105,.065,0x854227)
    add(disk,0,.163,0,.113,.021,cream)
    b(.08,.159,0,.085,.012,.02,cream,.28)
    for(const i of [-1,0,1])add(disk,.173+.013*i,-.023,i*.088,.072,.018,.072,0xbf7845)
  }],
  ['Velas de romería','Begoña · En el rellano de arriba, frente a la puerta del santuario',2832.9,10604.17,({add,disk,b})=>{
    for(const s of sides){
      add(disk,.042*s,.01,0,.073,.464,.073,cream,0,0,Math.PI/2)
      b(.042*s,.01,.247,.008,.008,.041,iron)
    }
    add(disk,0,.07,0,.073,.464,.073,cream,0,0,Math.PI/2)
    for(const s of sides)b(0,.039,.096*s,.165,.146,.018,0xa44c2b)
  }]
]
