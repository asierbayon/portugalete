import * as THREE from './three.js';

// Yellow-legged gull, gliding. Local +Z points towards the tail.
// The wings are built as overlapping, cambered quills. The flight pose
// integrates a varying bend along their span, preserving the bone lengths.
export function createGull(){
  const model = new THREE.Group();
  const torso = new THREE.Group();
  model.add(torso);
  model.name = 'Larus michahellis';
  const pi = Math.PI, {sin, cos} = Math;
  const mix = (x,y,t)=>x+(y-x)*t;
  const sat = x=>Math.max(0,Math.min(1,x));
  const ease = x=>sat(x)**2*(3-2*sat(x));
  const paper = 0xfffdf3, white = 0xfffefb, pearl = 0xe7edf3;
  const slate = 0x566171, cloud = 0x778290, black = 0x10141c;
  const paint = new THREE.MeshStandardMaterial({
    vertexColors:true, side:THREE.DoubleSide, roughness:.72, metalness:0
  });
  // Fine parallel barbs fan away from a central, slightly brighter shaft.
  // Each feather has its own patch coordinates so the grain follows the wing beat.
  if(typeof document!=='undefined'){
    const surface=document.createElement('canvas')
    surface.width=surface.height=256
    const ctx=surface.getContext('2d'),img=ctx.createImageData(256,256)
    for(let j=0;j<256;j++)for(let i=0;i<256;i++){
      const u=i/255,q=j/127.5-1+.04*sin(3*u),v=Math.abs(q);
      const dir=q>0?1:-1;
      const grain=(u-v*.173-v*v*.11)*488+sin(v*5+u*12)*1.54;
      const barb=sin(grain)+.46*sin(2.8*grain+dir)+.34*sin(2.12*grain-v*4);
      const shaft=(46-21*u)*Math.exp(-v*(24+u*43));
      const notch=Math.pow(Math.max(0,sin(67*u-7*v+sin(19*u))),15)*v**4;
      const edge=ease((v-.62)/.38)*(dir>0?1:.49);
      const glow=ease((u-.87)/.13);
      const b=232+11*barb+10*sin(59*u-v*6)+shaft-49*edge-54*notch-20*(1-u)**4+24*glow;
      img.data.set([sat((b+12*glow)/255)*255,sat(b/255)*255,sat((b-28*glow)/255)*255,255],4*(j*256+i))
    }
    ctx.putImageData(img,0,0);paint.map=new THREE.CanvasTexture(surface)
    paint.map.colorSpace=THREE.SRGBColorSpace
    paint.map.anisotropy=4
  }
  // Short down and bare skin should not carry the stripes or shafts
  // of the much longer flight feathers.
  const smooth=paint.clone();
  smooth.map=null;
  const c = new THREE.Color();
  function builder() {
    const xyz=[], colors=[], indices=[], uv=[];
    function patch(n,m,fn){
      let base=xyz.length/3;
      for(let i=0;i<=n;i++) for(let j=0;j<=m;j++){
        const [x,y,z,color,lum=1,rim=0]=fn(i/n,j/m,i,j);
        xyz.push(x,y,z);uv.push(i/n,j/m);
        c.setHex(color).multiplyScalar(lum);
        // Amber light transmitted through the vanes at grazing incidence.
        colors.push(c.r+rim,c.g+rim*.465,c.b+rim*.124);
        if(i<n && j<m){
          const a=base+i*(m+1)+j, b=a+m+1;
          indices.push(a,b,a+1, a+1,b,b+1);
        }
      }
    }
    // Tapered cross-sections in the longitudinal axis.
    function loft(rows,color,n=24,crown=false){
      patch(rows.length-1,n,(_,v,i)=>{
        const [z,y,w,h,shade=1,x0=0]=rows[i], a=2*pi*v;
        return [x0+w*sin(a),y+h*cos(a),z,
          typeof color==='function'?color(i,cos(a),sin(a)):color,
          shade*(crown?.98-.04*ease((i-4)/5):1),
          crown?.54*ease((cos(a)-.55)/.45)*(1-ease((i-4)/4)):0];
      });
    }
    function oval(x,y,z,w,h,d,color){
      let rows=[];
      for(let i=0;i<=6;i++){
        const a=pi*(i/6-.5);
        rows.push([z+d*sin(a),y,w*cos(a),h*cos(a),1,x]);
      }
      loft(rows,color,8);
    }
    function build(parent,name,material=paint){
      const g=new THREE.BufferGeometry();
      g.setIndex(indices);g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
      g.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
      g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      g.computeVertexNormals();
      const obj=new THREE.Mesh(g,material);
      obj.name=name;
      obj.castShadow=false;obj.receiveShadow=true;
      parent.add(obj);
      return obj;
    }
    return {patch,loft,oval,build};
  }
  // The first rings of the breast curve up into the neck on landing.
  // Each row gives z, y, width and depth in flight, then z, y and
  // inclination on foot. The last ring stays fixed between the wings.
  const rings=[
    [-.342,.067,.045,.045,-.273,.19,1.28],
    [-.315,.061,.062,.062,-.254,.156,1.28],
    [-.282,.043,.067,.069,-.236,.115,1.23],
    [-.246,.022,.074,.076,-.233,.076,1.11],
    [-.208,.007,.084,.087,-.215,.04,.81],
    [-.17,-.004,.095,.097,-.179,.007,.41],
    [-.128,-.01,.102,.103,-.128,-.01,0]
  ];
  const breast=builder(),sides=32;
  breast.loft([...rings.map(row=>row.slice(0,4)),
    [-.046,-.013,.114,.113],
    [.036,-.009,.111,.107],[.115,-.003,.101,.093],[.194,.005,.084,.072],
    [.259,.008,.068,.051],[.325,.01,.052,.033],[.37,.009,.004,.006]
  ],(i,up)=>i>=6 && i<=10 && up>(i===6?.72:.35)?(i===6?cloud:slate):paper,sides);
  const skin=breast.build(torso,'Breast and neck',smooth).geometry;
  skin.boundingSphere=new THREE.Sphere(new THREE.Vector3(),.52);
  skin.attributes.position.setUsage(THREE.DynamicDrawUsage);
  skin.attributes.normal.setUsage(THREE.DynamicDrawUsage);
  const body=builder();
  // A tapered mantle between the wing roots and the white rump.
  body.patch(12,12,(u,v)=>{
    const k=2*v-1;
    return [.097*k*Math.pow(sin(pi*u),.65),
      .086+.018*sin(pi*(u+.13))-.028*k*k-.024*u*u,
      -.15+.376*u-.042*u*k*k, u<.12?cloud:slate,.95+.05*cos(k*pi)];
  });
  // Overlapping scapulars wrap the back and turn into white rump coverts.
  // Stagger the shafts so the feathers interlock along the spine.
  for(let row=0;row<7;row++){
    const n=row===6?5:row===0?6:8;
    for(let i=0;i<n;i++){
      const k=(i-(n-1)*.5+(row%2?-.16:.16))/(n*.5);
      const start=-.169+row*.06-.026*k*k;
      const span=(.117+.008*cos(i*27+row*12))*(1-.14*k*k);
      const shade=[0x727b85,0x68717e,0x5b6574,0x566271,0x697481,0xc8c8c6,0xe0ddd5][row];
      body.patch(5,4,(u,v)=>{
        const z=start+u*span,b=2*v-1,r=ease((z-.04)/.34);
        const width=(.112-.059*r)*(.82+.18*ease((z+.17)/.082));
        const x=k*width*(.76+.12*u)+.022*b*(1-.91*ease((u-.65)/.35));
        const h=.108-.051*r-.023*ease((z-.24)/.11)-.012*ease((-z-.08)/.1);
        return [x,h-.052*(x/width)**2+.009*sin(u*2.65)-.004*b*b,z,
          shade,.67+.29*u-.28*b*b+.08*sin(31*k),.083*ease((u-.82)/.18)];
      });
    }
  }
  body.build(torso,'Mantle');
  const tucked=builder();
  for(const s of [-1,1]){
    tucked.oval(.043*s,-.037,.253,.013,.014,.093,0xd88c29);
    tucked.oval(.047*s,-.037,.336,.018,.008,.044,0xedaa42);
    for(let j=-1;j<=1;j++)
      tucked.oval(.048*s+.012*j,-.036,.361,.005,.006,j===0?.029:.022,0xd88325);
  }
  const tuckedFeet=tucked.build(torso,'Tucked feet');
  const head=builder();
  const skull=[
    [-.413,.061,.003,.012],[-.4,.062,.044,.043],[-.377,.065,.066,.065],
    [-.36,.067,.073,.074],[-.342,.067,.075,.076],[-.325,.067,.074,.075],[-.312,.066,.071,.071],[-.287,.064,.057,.057],
    [-.277,.063,.047,.046],[-.269,.063,.035,.034],[-.261,.062,0,0]
  ];
  const crownSides=28;
  head.loft(skull,white,crownSides,true);
  const bill=[
    [-.511,.033,.001,.002],[-.506,.047,.008,.012],[-.499,.056,.013,.017],
    [-.479,.057,.017,.021],[-.452,.058,.018,.017],[-.409,.062,.024,.021],
    [-.382,.064,.032,.026]
  ];
  head.loft(bill,(i,up)=>i===3 && up<-.3?0xe25325:up<-.2?0xf59c21:0xffc445,16);
  const eyes=builder();
  for(const s of [-1,1]){
    // A slim gape follows the hooked tip of the bill.
    head.patch(bill.length-1,1,(u,v,i)=>{
      const [z,y,w,h]=bill[i];
      return [s*w,y-.2*h+(v-.5)*.003*sin(pi*u),z,0x804221];
    });
    head.oval(.019*s,.064,-.437,.0015,.003,.009,0x7d4930);
    eyes.oval(.071*s,0,0,.006,.015,.015,0xb74a20);
    eyes.oval(.074*s,0,0,.006,.012,.012,0xffce64);
    eyes.oval(.078*s,0,-.002,.004,.0085,.0085,0x0c1724);
    eyes.oval(.082*s,.003,-.005,.0015,.0026,.0026,white);
  }
  const face=head.build(torso,'Head and bill',smooth);
  // Turn around the skull centre. Even at full yaw the top ring of
  // the neck stays inside the head, independent of the bill direction.
  face.geometry.translate(0,-.067,.342);
  // Round the crown across the UV seam and soften the junction with
  // the nape using the same radial normals on both surfaces.
  const radial=new THREE.Vector3(),surface=new THREE.Vector3();
  const crown=face.geometry.attributes;
  for(let i=0;i<skull.length*(crownSides+1);i++){
    radial.fromBufferAttribute(crown.position,i).normalize();
    crown.normal.setXYZ(i,radial.x,radial.y,radial.z);
  }
  const gaze=eyes.build(face,'Eyes',smooth);
  gaze.position.set(0,.01,-.01);
  let lastUpright,lastDX,lastDY,lastDZ;
  function headPose(t,fold,stride,motion,bank,pitch,flap,rest){
    const cycle=t%15;
    const blink=t%6.7;
    gaze.scale.y=1-.95*ease(1-Math.min(Math.abs(blink-2),Math.abs(blink-4.85))/.093);
    const peck=rest*ease(1-Math.abs(cycle-3)*2.4);
    const preen=rest*ease(1-Math.abs(cycle-8)*.61);
    const shake=rest*ease(1-Math.abs(cycle-12)*1.6)*sin(t*34);
    torso.rotation.x-=.69*peck;
    torso.rotation.z+=.2*shake;
    face.rotation.set(-pitch*.081+flap-.12*fold-.47*peck-.41*preen,
      .105*sin(t*1.17)+bank*.17+preen*2.48,-bank*.67,'YXZ');

    const upright=fold-peck;
    // Hold the gaze nearly still as the chest advances over the planted
    // foot, then reach forward. Counter the rise of the shoulders.
    const step=4*pi*stride;
    const dy=fold*motion*(.006*cos(step)+.003*sin(step))-.006*peck-.011*preen;
    const dz=fold*.031*motion*sin(step)-.034*peck+.121*preen;
    const dx=-.062*sin(preen*1.9);
    // During normal flight only the head rotates.
    if(upright===lastUpright && dx===lastDX && dy===lastDY && dz===lastDZ)return;
    lastUpright=upright;lastDX=dx;lastDY=dy;lastDZ=dz;
    const pos=skin.attributes.position;
    for(let i=0;i<rings.length;i++){
      const [z,y,w,h,standZ,standY,tilt]=rings[i];
      const weight=1-ease(i/(rings.length-1));
      const x0=dx*weight,y0=mix(y,standY,upright)+dy*weight;
      const z0=mix(z,standZ,upright)+dz*weight;
      if(i===0)face.position.set(x0,y0,z0);
      const angle=tilt*upright+.44*preen*weight;
      const ry=h*cos(angle),rz=h*sin(angle);
      for(let j=0;j<=sides;j++){
        const a=2*pi*j/sides;
        pos.setXYZ(i*(sides+1)+j,x0+w*sin(a),y0+ry*cos(a),z0+rz*cos(a));
      }
    }
    pos.needsUpdate=true;
    skin.computeVertexNormals();
    const normal=skin.attributes.normal;
    for(let i=0;i<3*(sides+1);i++){
      radial.fromBufferAttribute(pos,i).sub(face.position);
      const blend=ease((.111-radial.length())/.04);
      surface.fromBufferAttribute(normal,i).lerp(radial.normalize(),blend).normalize();
      normal.setXYZ(i,surface.x,surface.y,surface.z);
    }
  }
  const tail=builder();
  for(let i=0;i<12;i++){
    const k=(i-5.5)/5.5;
    tail.patch(11,6,(u,v)=>{
      const a=v*2-1, w=(.018+.012*sin(2.18*u))*(1-.93*ease((u-.872)/.128));
      const x=k*(.042+.157*u)+w*a;
      const y=.019-.018*k*k+.006*u+.008*u*u-.007*a*a-.002*a*k;
      const z=.187+(.363-.035*k*k+.005*sin(i*29))*u-w*a*k*.57;
      const sheen=.6*ease((u-.926)/.074)+.16*ease((Math.abs(a)-.83)/.17);
      return [x,y,z,u<.56?0xb7bdc7:0xedece9,
        .71-.41*Math.abs(a)**2-.27*(1-u)**2+.056*cos(12*k)+.14*u,sheen];
    });
  }
  // Upper tail coverts bridge the flowing mantle and twelve flight feathers.
  for(let i=-4;i<=4;i++){
    const k=i/4;
    tail.patch(7,4,(u,v)=>{
      const a=2*v-1;
      return [k*(.057+.075*u)+.027*a*(1-ease((u-.64)/.36)),
        .052-.021*k*k-.021*u*u-.005*a*a,.234+(.179-.037*k*k)*u,
        0xe5e0d8,.66+.23*u-.29*a*a,.122*ease((u-.8)/.2)];
    });
  }
  const fan=tail.build(torso,'Fan tail');

  // At rest the primaries cross above the tail and the coverts wrap the flanks.
  const folded=builder(),legs=[];
  for(const s of [-1,1]){
    const flank=[
      [-.16,.02,.006,.009,1,s*.077],[-.11,.018,.038,.063,1,s*.088],
      [0,.021,.043,.079,1,s*.093],[.14,.035,.041,.067,1,s*.082],
      [.28,.048,.034,.043,1,s*.066],[.38,.051,.033,.025,1,s*.048],
      [.47,.047,.028,.015,1,s*.031],[.53,.042,.009,.006,1,s*.018]
    ];
    folded.loft(flank,(i,up)=>i===7?white:i>=5?black:up<-.68?pearl:slate);
    // Wrap rows of overlapping feathers around the same oval sections
    // as the folded wing, from white-tipped primaries up to the shoulder.
    for(let row=0;row<3;row++)for(let j=0;j<9;j++){
      const k=j/8;
      const start=[.09,-.044,-.136][row]+.05*k;
      const end=[.514,.303,.117][row]-.115*k+.008*sin(j*16);
      folded.patch(9,4,(u,v)=>{
        const a=2*v-1,z=mix(start,end,u);
        let i=1;
        while(flank[i][0]<z)i++;
        const l=flank[i-1],r=flank[i],q=(z-l[0])/(r[0]-l[0]);
        const angle=.39+1.91*k+.22*u+.24*a*(1-.95*ease((u-.72)/.28));
        const raise=.002+row*.002+.003*sin(pi*u)-.002*a*a;
        const x=mix(l[5],r[5],q)+s*(mix(l[2],r[2],q)+raise)*sin(angle);
        const y=mix(l[1],r[1],q)+(mix(l[3],r[3],q)+raise)*cos(angle);
        const color=row===0?(u>.91?white:z>.308?black:slate):
          u>.95?pearl:row===1?cloud:0x8692a0;
        return [x,y,z,color,.76+.22*u-.23*a*a-.17*k];
      });
    }
    const leg=new THREE.Group();
    leg.position.x=s*.052;
    model.add(leg);
    const upper=builder(),lower=builder(),foot=builder();
    upper.oval(0,-.043,0,.026,.066,.032,paper);
    upper.oval(0,-.105,0,.013,.035,.013,0xe3a431);
    lower.oval(0,-.067,0,.009,.077,.009,0xf5b436);
    foot.oval(0,.014,0,.015,.018,.017,0xe99a25);
    for(let j=-1;j<=1;j++){
      foot.patch(7,6,(u,v)=>{
        const a=2*pi*v,r=.006*(1-.5*u);
        return [j*.043*u+r*cos(a),.008+r*sin(a),-u*(j?.081:.105),0xf7b12e];
      });
    }
    foot.patch(4,6,(u,v)=>[.041*u*(2*v-1),.006+.005*(1-u),
      -u*(.076+.024*(1-Math.abs(2*v-1))-.018*Math.abs(sin(2*pi*v))),0xe99922]);
    legs.push({leg,upper:upper.build(leg,'Thigh',smooth),lower:lower.build(leg,'Shin',smooth),foot:foot.build(leg,'Webbed foot',smooth)});
  }
  const back=folded.build(torso,'Folded wings');
  // The town's shadow map is static. Fade a small contact shadow out to the
  // edge of an ellipse so the feet stay readable against pale paving.
  const disk=new THREE.CircleGeometry(1,32);
  disk.rotateX(-pi/2);
  const tint=new Float32Array(disk.attributes.position.count*4);
  tint[3]=.46;
  disk.setAttribute('color',new THREE.BufferAttribute(tint,4));
  const shade=new THREE.Mesh(disk,new THREE.MeshBasicMaterial({
    transparent:true,vertexColors:true,depthWrite:false
  }));
  shade.scale.set(.21,1,.45);
  shade.position.y=-.314;
  shade.userData.gpu=true;
  model.add(shade);
  function walkPose(fold,stride,motion){
    const weight=fold*motion*sin(2*pi*stride);
    const bob=-.009*motion*cos(4*pi*stride);
    torso.position.x=-.012*weight;
    torso.position.y=fold*bob;
    torso.rotation.x=.135*fold;
    torso.rotation.z=.035*weight;
    tuckedFeet.visible=fold<.45;
    back.visible=fold>0;
    shade.visible=fold===1;
    back.scale.x=.64+.36*fold;
    for(const [i,{leg,upper,lower,foot}] of legs.entries()){
      leg.visible=fold>0;
      if(!leg.visible)continue;
      // Each foot stays planted for half a stride, then lifts and swings forward.
      const cycle=(stride+i*.5)%1, swing=Math.max(0,2*cycle-1);
      // Cancel a full stride during the swing, including the forward
      // travel of the body, so the next contact has no position jump.
      const z=.025+(i?1:-1)*.026*(1-motion)+.42*motion*(cycle-.25-ease(swing));
      const lift=.05*motion*sin(pi*swing);
      foot.rotation.x=-.21*motion*sin(2*pi*swing);
      leg.scale.y=fold;
      leg.position.y=-.08*(1-fold);
      foot.position.set(0,-.32+lift,z);
      const hip=-.08+bob,ankle=foot.position.y+.018;
      const dy=ankle-hip,dz=z-.02;
      // Solve the two equal-length segments with the hock pointing backwards.
      const bend=Math.sqrt(Math.max(0,.138**2/(dy*dy+dz*dz)-.25));
      const kneeY=hip+dy*.5+dz*bend,kneeZ=.02+dz*.5-dy*bend;
      upper.position.set(0,hip,.02);
      lower.position.set(0,kneeY,kneeZ);
      upper.rotation.x=Math.atan2(.02-kneeZ,hip-kneeY);
      lower.rotation.x=Math.atan2(kneeZ-z,kneeY-ankle);
    }
  }

  const wing=builder();
  // Outer remiges bend back from the elbow and narrow into the tip.
  function feather(x,z,X,Z,w,lift,primary=-1){
    const dx=X-x,dz=Z-z, len=Math.hypot(dx,dz);
    const seq=primary>=0?[0,.16,.35,.49,.58,.65,.69,.72,.78,.84,.86,.9,.94,.95,.98,1]:
                            [0,.22,.46,.65,.74,.82,.86,.94,.98,1];
    wing.patch(seq.length-1,6,(_,v,i)=>{
      const u=seq[i], a=v*2-1;
      const emargination=primary<5?0:((primary-4)/5)*.32*ease((u-.58)/.22);
      let width=w*(.84+.16*sin(3.6*u))*(1-.96*ease((u-.856)/.144))*(1-emargination);
      let off=width*a+.015*sin(pi*u);
      const r=x+dx*u+off*dz/len;
      const h=z+dz*u-off*dx/len;
      let tone=primary>=0?slate:0x7a838c;
      if(primary>=3 && u>.86-.094*(primary-3)) tone=black;
      if(primary>7 && u>.70 && u<.87 && Math.abs(a)<.86) tone=0xe9e4d8;
      if(u>(primary<3?.86:.94)) tone=0xebe6de;
      const rim=(primary<3?.42:.86)*ease((u-.947)/.053)+.118*ease((a-.73)/.27)*u*u;
      const liftTip=Math.max(0,primary-4)*.0019*u**4;
      return [r,lift+.016*sin(pi*u)-.014*u*u-.006*a*a+liftTip,
              h,tone,.84-.42*Math.abs(a)**2+.045*cos(20*r)-.22*(1-u),rim];
    });
  }
  for(let i=0;i<12;i++){
    const f=i/11;
    feather(.078+.442*f,-.036-.03*f,.136+.588*f,.274+.034*sin(1.36*pi*f)-.077*f,
      .043,.026-.005*f);
  }
  const tips=[
    [.777,.163],[.833,.165],[.89,.174],[.948,.19],[1.001,.211],
    [1.054,.243],[1.103,.268],[1.155,.287],[1.193,.265],[1.212,.211]
  ];
  tips.forEach(([X,Z],i)=>feather(.53+.022*i,-.058-.0122*i,X,Z,.048,.021-.001*i,i));
  // Rounded airfoil at the shoulder, elbow, carpal joint and outer hand.
  const profile=[
    [.046,-.14,.16,.055],[.11,-.138,.155,.051],[.197,-.111,.148,.048],
    [.29,-.09,.134,.044],[.363,-.099,.109,.043],[.482,-.151,.05,.039],
    [.595,-.205,.006,.036],[.652,-.224,-.005,.034],[.695,-.222,-.02,.031],
    [.765,-.196,-.037,.028],[.843,-.156,-.027,.024],[.932,-.096,.009,.02],
    [1.024,-.022,.061,.017],[1.087,.039,.101,.014],[1.146,.111,.149,.011],
    [1.195,.183,.198,.005],[1.206,.207,.209,.001]
  ];
  wing.patch(profile.length-1,24,(_,v,i)=>{
    const [x,z1,z2,thick]=profile[i], angle=pi*2*v;
    const u=.5-.5*cos(angle), up=sin(angle);
    const tone=up<0?pearl:x>1.19?white:x>1.02?black:
      u<.024?0xffdfad:u>.82?slate:cloud;
    const edge=(1-ease(u/.14))*(x>1.02?.77:1.49);
    return [x,.025+thick*up*(1.21-.67*u)+.01*sin(u*pi),
        mix(z1,z2,u),tone,.87-.26*u-.13*ease((x-.74)/.35),edge];
  });
  // Greater, median and lesser coverts. Follow the curved airfoil through
  // the wrist, and let the outer shafts fan into the swept hand.
  function foil(x,u){
    let i=1;
    while(i<profile.length-1&&x>profile[i][0])i++;
    const a=profile[i-1],b=profile[i],q=sat((x-a[0])/(b[0]-a[0]));
    const z=mix(mix(a[1],b[1],q),mix(a[2],b[2],q),u);
    const h=mix(a[3],b[3],q);
    const height=.025+h*2*Math.sqrt(sat(u)*(1-sat(u)))*(1.21-.67*sat(u))+.01*sin(sat(u)*pi);
    return [height,z];
  }
  for(let layer=0;layer<3;layer++){
    const count=[21,28,32][layer];
    for(let i=0;i<count;i++){
      const j=(i+(layer===1?.5:0))/count;
      const x0=.079+.866*j, bend=ease((x0-.4)/.55);
      const len=[.648,.437,.296][layer]+.032*cos(i*23);
      const base=[.51,.298,.102][layer];
      const tint=[0x606c79,0x717c87,0x858d98][layer];
      wing.patch(layer===0?6:5,4,(u,v)=>{
        const a=v*2-1;
        const width=.78/count*(1-.965*ease((u-.65)/.35));
        const x=x0+width*a+u*(.031+.161*bend)*len;
        const t=base+len*u, [h,z]=foil(x,Math.min(.942,t));
        const tip=ease((t-.942)/.22);
        const arch=ease(u/.28);
        const y=h+(.006+.0037*layer)*arch+.005*sin(pi*u)-.005*a*a-.006*tip;
        const crest=layer===2?(.43+.154*sin(i*15))*(1-ease((t-.176)/.132)):0;
        return [x,y,z+.053*tip,tint,.82+.115*u-.35*a*a+.064*cos(i*12.87+layer),
          .046*ease((u-.78)/.22)+crest];
      });
    }
  }
  const right=wing.build(torso,'Right wing');
  const left=wing.build(torso,'Left wing');
  left.scale.x=-1;
  // A little extra light through the sun-facing margin.
  const edgeColors=left.geometry.attributes.color;
  for(let i=0;i<edgeColors.count;i++){
    if(edgeColors.getX(i)>.38){
      edgeColors.setX(i,edgeColors.getX(i)*1.21);
      edgeColors.setY(i,edgeColors.getY(i)*1.085);
    }
  }
  const rest=right.geometry.attributes.position.array.slice();
  const normal=right.geometry.attributes.normal.array.slice();
  const n=96, step=1.24/n;
  const bx=new Float32Array(n+1), by=bx.slice(), cs=bx.slice(), sn=bx.slice();
  for(const mesh of [left,right]){
    mesh.geometry.boundingSphere=new THREE.Sphere(new THREE.Vector3(),1.4);
    mesh.geometry.attributes.position.setUsage(THREE.DynamicDrawUsage);
    mesh.geometry.attributes.normal.setUsage(THREE.DynamicDrawUsage);
  }
  function pose(mesh,t,f,bank,phase){
    const side=mesh.scale.x;
    for(let i=0;i<=n;i++){
      const r=i/n;
      const wrist=ease((r-.425)/.2);
      const natural=.16-.31*wrist+.13*ease((r-.81)/.19)
        +.035*sin(t*1.83-2*r)+side*bank*(.07+.147*r);
      const beat=sin(phase-.6*r-1.17*wrist);
      const bend=natural+f*(.65*beat+.17+.17*wrist*beat)-.104*f*wrist;
      cs[i]=cos(bend); sn[i]=sin(bend);
      if(i){
        bx[i]=bx[i-1]+step*.5*(cs[i]+cs[i-1]);
        by[i]=by[i-1]+step*.5*(sn[i]+sn[i-1]);
      }
    }
    const {position:p,normal:q}=mesh.geometry.attributes;
    const a=p.array, b=q.array, sweep=f*.084*(.5+.5*sin(phase-.38));
    for(let k=0;k<a.length;k+=3){
      const x=rest[k], y=rest[k+1], z=rest[k+2], j=Math.round(x/step);
      const d=x-step*j, C=cs[j], S=sn[j];
      a[k]=bx[j]+d*C-y*S;
      a[k+1]=by[j]+d*S+y*C;
      a[k+2]=z+sweep*x*x;
      b[k]=normal[k]*C-normal[k+1]*S;
      b[k+1]=normal[k]*S+normal[k+1]*C;
    }
    p.needsUpdate=q.needsUpdate=true;
  }
  let previousTime=0,activity=0;
  function update(t,flapStrength=0,bank=0,pitch=0,fold=0,stride=0,speed=0,swimming=false){
    const f=sat(flapStrength), phase=t*15.9;
    // Ease out of long idle gestures instead of snapping the head
    // through a half turn on the first moving frame.
    const dt=t-previousTime;
    previousTime=t;
    const moving=speed>0?1:0;
    activity=dt<=0?moving:mix(activity,moving,1-Math.exp(-dt*16));
    const motion=sat(speed/.72);
    walkPose(fold,stride,motion);
    if(swimming){
      shade.visible=false
      for(const {leg} of legs)leg.visible=false
      torso.rotation.x=.02
    }
    right.visible=left.visible=fold<1;
    right.scale.x=1-.93*fold;left.scale.x=-right.scale.x;
    right.rotation.y=-1.12*fold;left.rotation.y=-right.rotation.y;
    if(fold<1){
      pose(right,t,f,bank,phase); pose(left,t,f,bank,phase);
    }
    headPose(t,fold,stride,motion,bank,pitch,.009*sin(phase)*f,fold*(1-activity));
    fan.rotation.x=-pitch*.21+.027*sin(t*2.6)+f*.048*cos(phase)-.036*fold;
    fan.rotation.y=.18*bank;
    fan.scale.x=(1+.19*Math.abs(bank)+.18*pitch)*(1-.64*fold);
  }
  update(0);
  return {model,update};
}
