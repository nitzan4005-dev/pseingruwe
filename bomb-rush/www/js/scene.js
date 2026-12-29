const HERO=["assets/hero-0.webp","assets/hero-1.webp","assets/hero-2.webp","assets/hero-3.webp","assets/hero-4.webp","assets/hero-5.webp","assets/hero-6.webp","assets/hero-7.webp"];
const T=THREE,PI=Math.PI,tau=2*PI,{cos,sin,random:R,hypot:H}=Math,scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.1,200),gl=document.createElement("canvas").getContext("webgl2")?new T.WebGLRenderer({antialias:true,alpha:true}):software();
document.body.prepend(gl.domElement);gl.setPixelRatio(Math.min(devicePixelRatio,1.65));
scene.add(new T.HemisphereLight(0xfff9ff,0xb4afff,1.75))
let sun=new T.DirectionalLight(0xffebc9,2.05);sun.position.set(-7,11,5);scene.add(sun)
let rim=new T.DirectionalLight(0x96ffff,1.7);rim.position.set(4,3,-5);scene.add(rim)
function group(parent=scene){let g=new T.Group();parent.add(g);return g}
const geo={},mats={},white=0xfff8e8,ink=0x161637,gold=0xffb000
function mesh(g,geometry,c,x,y,z,a,b,d){
 let o=new T.Mesh(geometry,c.isMaterial?c:mats[c]??=new T.MeshStandardMaterial({color:c,roughness:.68}));o.position.set(x,y,z);o.scale.set(a,b,d);g.add(o);return o
}
const ball=(g,c,x,y,z,a,b=a,d=a)=>mesh(g,geo.s??=new T.SphereGeometry(1,14,10),c,x,y,z,a,b,d)
const box=(g,c,x,y,z,a,b,d)=>mesh(g,geo.b??=new T.BoxGeometry(),c,x,y,z,a,b,d)
const cyl=(g,c,x,y,z,r,h,n=48,k=1)=>mesh(g,geo[n+'_'+k]??=new T.CylinderGeometry(k,1,1,n),c,x,y,z,r,h,r)
const ring=(g,c,x,y,z,r,w)=>{let o=mesh(g,geo['r'+w/r]??=new T.TorusGeometry(1,w/r,8,64),c,x,y,z,r,r,r);o.rotation.x=PI/2;return o}
function merge(g){
 let pos=[],nor=[],col=[],v=new T.Vector3()
 for(let o of g.children){o.updateMatrix();let m=new T.Matrix3().getNormalMatrix(o.matrix),a=o.geometry.attributes,ix=o.geometry.index,c=o.material.color
 for(let i=0;i<(ix?ix.count:a.position.count);i++){let j=ix?ix.getX(i):i;v.fromBufferAttribute(a.position,j).applyMatrix4(o.matrix);pos.push(v.x,v.y,v.z);v.fromBufferAttribute(a.normal,j).applyMatrix3(m).normalize();nor.push(v.x,v.y,v.z);col.push(c.r,c.g,c.b)}}
 g.clear();let b=new T.BufferGeometry();for(let [name,data] of Object.entries({position:pos,normal:nor,color:col}))b.setAttribute(name,new T.Float32BufferAttribute(data,3))
 mesh(g,b,mats.v??=new T.MeshStandardMaterial({vertexColors:true}),0,0,0,1,1,1)
}
const names=['Rex','Blaze','Bolt','Shadow','Rocky','Frost','Toxic','Sharky'],colors=[0x55df36,0xff4521,0xffbe00,0x8030db,0x66566a,0x209ded,0x6ad020,0x3689ce],cache={}
const gripCenter=new T.Vector3(-1.15,1.12,.63)
function gripPose(o,holding){
 const arm=o.getObjectByName('throwArm')
 o.getObjectByName('fingers').visible=holding
 arm.rotation.z=holding?-.19:0
 arm.position.set(holding?-.17:0,holding?.08:0,holding?.24:0)
 o.userData.holding=holding
}
// Coordinates are in the fighter's local frame. Both renderers share the same poses.
function passPose(m){
 const V=(x,y,z)=>new T.Vector3(x,y,z)
 const ease=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
 const left=V(-.69,.68,.19),right=V(.69,.68,.19)
 const {t,x,z}=m
 if(m.kind==='throw'){
  const u=t/m.wind,back=ease(u/.55),send=ease((u-.55)/.45),recover=ease((t-m.wind)/.29)
  const release=V(x*1.12,1.55-z*.74,.97+z*.33)
  const ball=gripCenter.clone().lerp(V(-1.17-x*.32,2.15+z*.25,.34),back).lerp(release,send)
  const hand=ball.clone().add(V(-.07,-.44,.13)).lerp(left,recover)
  right.lerp(V(1.1,.96,.42),back*(1-recover))
  return {ball,hands:[hand,right],lean:(back*.22-send*.42)*(1-recover),close:0}
 }
 const reach=ease(t/.1),pull=ease((t-.06)/.16),settle=ease((t-.22)/.21)
 const ball=V(-x*.65,1.05+z*.26,1.07).lerp(V(0,.83,.98),pull).lerp(gripCenter,settle)
 const gap=.93-.36*reach
 left.lerp(ball.clone().add(V(-gap,-.1,.24)),.65+.35*reach).lerp(V(-1,.65,.78),settle)
 right.lerp(ball.clone().add(V(gap,-.1,.24)),(.65+.35*reach)*(1-settle))
 return {ball,hands:[left,right],lean:-.15*x*sin(PI*t/.43),close:reach*(1-settle)}
}
function passArms(o,b,holding){
 const m=b.motion,active=!!m&&(m.kind==='throw'||holding)
 gripPose(o,holding&&!active)
 o.getObjectByName('throwArm').visible=o.getObjectByName('catchArm').visible=!active
 let rig=o.getObjectByName('passRig')
 if(rig)rig.visible=active
 o.userData.pose=null
 o.rotation.z=0
 if(!active)return
 const heading=o.rotation.y
 const pose=o.userData.pose=passPose({...m,x:m.x*cos(heading)-m.z*sin(heading),z:m.z*cos(heading)+m.x*sin(heading)})
 o.rotation.z=pose.lean
 if(gl.sprite)return
 if(!rig){
  rig=group(o);rig.name='passRig'
  for(let side of [-1,1]){
   ball(rig,colors[b.ch],0,0,0,1)
   ball(rig,colors[b.ch],0,0,0,1)
   ball(rig,0x232845,0,0,0,.29,.28,.27)
   for(let j=0;j<3;j++)ball(rig,0x626e9b,0,0,0,.1,.117,.105)
  }
 }
 for(let j=0;j<2;j++){
  const side=j?1:-1,hand=pose.hands[j],base=j*6
  const shoulder=new T.Vector3(side*.42,.96,0)
  const elbow=shoulder.clone().lerp(hand,.5).add(new T.Vector3(side*.16,-.17,.04))
  for(let k=0;k<2;k++){
   const a=k?elbow:shoulder,c=k?hand:elbow,obj=rig.children[base+k]
   obj.position.lerpVectors(a,c,.5);obj.scale.set(.18,.18,a.distanceTo(c)*.5+.13)
   obj.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),c.clone().sub(a).normalize())
  }
  rig.children[base+2].position.copy(hand)
  for(let k=0;k<3;k++)rig.children[base+3+k].position.set(hand.x-side*(.1+pose.close*.08),hand.y+(k-1)*.14,hand.z+.21)
 }
}
function model(i,skin=0,holding=false){
 if(holding){
  const pose=model(i,skin)
  gripPose(pose,true)
  const prop=displayBomb.clone();prop.visible=true
  prop.position.copy(gripCenter);prop.rotation.z=.42;prop.scale.setScalar(1.24)
  pose.add(prop);return pose
 }
 let key=i+'_'+skin;if(cache[key])return cache[key].clone()
 let g=new T.Group(),head=group(g),body=group(g),c=colors[i],accent=[0xff4426,0x05e4ff,0xff48bd,0xffbc00,0x03ffd2,0xffcd15][skin],dark=0x202046
 head.position.y=1.68
 ball(body,c,0,.8,0,i===4?.74:.52,.62,.48)
 ball(body,i===3?ink:white,0,.72,.26,.39,.45,.27)
 if(i===0||i===7){ball(body,c,0,.56,-.56,.27,.26,.6).rotation.x=.3;cyl(body,c,0,.75,-1,.19,.46,7,0)}
 if(i===7||i===3)ball(body,dark,0,.81,0,.56,.52,.52)
 ring(body,accent,0,1.14,0,.49,.107);box(body,accent,-.45,1.1,-.47,.66,.17,.19).rotation.z=.3
 ball(head,c,0,.07,0,.84,.81,.78)
 if(i===4)box(head,c,0,0,0,1.38,1.18,1.1)
 if(i===0)for(let j=0;j<5;j++){let a=j*.47-.13;cyl(head,accent,0,.07+.84*cos(a),-.84*sin(a),.2,.44,6,0).rotation.x=-a}
 if(i===7)cyl(head,c,0,.88,-.15,.32,.73,5,0).rotation.x=-.38
 if(i===2){box(head,c,0,0,0,1.45,1.19,1.19);ball(head,ink,0,.02,.46,.81,.52,.34);cyl(head,ink,0,.92,0,.04,.4);ball(head,accent,0,1.13,0,.15)}
 if(i===6){ball(head,c,0,-.23,0,.95,.63,.83);ball(head,c,.22,.79,0,.23);ball(head,c,.49,1.08,0,.11)}
 if(i===3)ball(head,ink,0,.05,.39,.81,.47,.42)
 if(i===5||i===1||i===7)ball(head,white,0,-.23,.46,.7,.5,.34)
 const catchArm=new T.Group();catchArm.name='catchArm'
 const throwArm=new T.Group();throwArm.name="throwArm"
 for(let s of [-1,1]){
 let foot=group(g);foot.position.set(s*.31,.19,0);ball(foot,dark,0,.05,0,.275,.225,.34);ball(foot,white,0,-.07,.04,.28,.125,.36);box(foot,accent,0,.11,.29,.31,.084,.09);merge(foot)
 const arm=s<0?throwArm:catchArm
 if(i===4)for(let k=-1;k<=1;k++)box(arm,0xff8720,s*.725+k*.15,.645,.438,.066,.254,.065).rotation.z=s*.3
 ball(arm,c,s*.54,.84,0,.21,.34,.24).rotation.z=s*.55
 ball(arm,i===4?c:dark,s*.675,.64,.18,i===4?.38:.24,i===4?.39:.26,.265)
 ball(arm,accent,s*.645,.77,.115,.246,.13,.25).rotation.z=s*.4
 if(i===1||i===3){cyl(head,c,s*.56,.75,0,.34,.86,5,0).rotation.z=-s*.32;cyl(head,0xff8b86,s*.565,.78,.16,.19,.52,4,0).rotation.z=-s*.32}
 if(i===2||i===4)ball(head,accent,s*.78,0,0,.155,.29,.27)
 if(i===5)ball(head,white,s*.3,.12,.53,.345,.44,.23)
 if(i===0){ball(head,c,s*.365,.29,.39,.39,.49,.385);ball(head,white,s*.35,.26,.61,.296,.363,.202)}
 ball(head,i===2?0x00faff:ink,s*.316,.19,.77,.114,.203,.082)
 ball(head,white,s*.316-.027,.27,.841,.044)
 if(i!==2&&i!==5)ball(head,ink,s*.37,.435,.749,.213,.055,.059).rotation.z=s*.34
 }
 if(i===0){
 ball(head,0xffeeac,0,-.36,.55,.652,.34,.514)
 ball(head,0x461937,0,-.255,.636,.671,.285,.538)
 ball(head,0xff585a,0,-.396,1.04,.32,.108,.122)
 ball(head,c,0,-.054,.747,.702,.306,.511)
 for(let s of [-1,1]){ball(head,0x157831,s*.187,.042,1.211,.06,.063,.037);cyl(head,white,s*.432,-.26,1.08,.086,.224,10,0).rotation.z=PI;for(let j=0;j<3;j++)ball(head,0x219934,s*(.675-j*.044),-.033+j%2*.08,.8+j*.095,.046)}
 }else if(i===5)cyl(head,gold,0,-.13,.902,.18,.34,6,0).rotation.x=PI/2
 else if(i===1||i===3)ball(head,i===1?ink:0xff4c72,0,-.07,.826,.12,.08,.069)
 else {ball(head,ink,0,-.19,.78,.29,.123,.068);for(let s of [-1,1])box(head,white,s*.09,-.14,.847,.167,.088,.03)}
 // Silhouettes, gear and back details, also visible while running away.
 const ice=0x61faff,fire=0xff8720,rose=0xff368b,steel=0x344066
 const shard=(parent,color,x,y,z,r,h,tilt=0)=>{const m=cyl(parent,color,x,y,z,r,h,5,.04);m.rotation.z=tilt;return m}
 if(i===0){
  for(let j=0;j<3;j++){
   ball(body,0xf53b35,-.35-j*.22,1.07+j*.045,-.57-j*.26,.19,.12,.36).rotation.y=.63
   shard(body,accent,0,.81,-.66-j*.22,.105,.25)
  }
  for(let s of [-1,1])for(let k=0;k<3;k++)ball(head,0x2cb548,s*(.74-k*.11),.02+k*.14,-.28-k*.15,.10-k*.017)
 }
 if(i===1){
  ball(body,c,.39,.78,-.74,.35,.35,.78).rotation.x=.63
  ball(body,white,.39,1.19,-1.25,.31,.29,.42).rotation.x=.64
  for(let j=-1;j<=1;j++)shard(head,j?fire:0xffd44e,j*.15,.88,.22,.175,j?.48:.74,j*.28)
  for(let s of [-1,1]){
   shard(head,white,s*.55,-.17,.48,.22,.62,-s*1.22)
   ball(head,white,s*.31,.425,.738,.23,.069,.07).rotation.z=s*.39
   ball(head,0xe52b26,s*.47,.05,-.59,.17,.35,.1).rotation.z=-s*.34
  }
 }
 if(i===2){
  box(head,ink,0,.075,.695,1.42,.59,.27)
  box(head,ice,0,.095,.845,1.21,.22,.045)
  box(head,white,0,.178,.871,1.12,.04,.02)
  box(body,steel,0,.74,-.47,.75,.63,.22)
  for(let j=-1;j<=1;j++)box(body,ice,0,.76+.13*j,-.593,.52,.06,.03)
  for(let s of [-1,1]){
   ball(head,steel,s*.81,.07,0,.225,.43,.4)
   ball(head,ice,s*.909,.07,0,.183,.343,.315)
   box(head,ink,s*.38,.12,-.75,.31,.45,.08)
   for(let k=-1;k<=1;k++)box(head,ice,s*.38,.12+k*.12,-.805,.22,.045,.05)
  }
  box(head,ice,0,.745,0,1.52,.099,.21)
 }
 if(i===3){
  ring(head,rose,0,.54,0,.747,.102)
  for(let s of [-1,1]){
   box(head,rose,s*.28,.53,.612,.66,.165,.14).rotation.y=s*.28
   box(head,rose,.84,.58+.1*s,-.56,.72,.16,.13).rotation.z=s*.48
   for(let k=0;k<2;k++)box(head,0xe3acff,s*.79,-.07-.119*k,.589,.55,.027,.027).rotation.z=s*(.18-k*.28)
   ball(head,0x75faff,s*.314,.157,.833,.123,.135,.055)
  }
 }
 if(i===4){
  for(let s of [-1,1]){
   ball(body,c,s*.71,1,0,.35,.37,.46)
   box(head,0x3c334b,s*.302,.134,.716,.567,.334,.133).rotation.z=s*.23
   ball(head,0xffad20,s*.31,.14,.815,.136,.115,.051)
   shard(body,fire,s*.76,1.25,-.18,.2,.48,-s*.44)
   for(let k=0;k<3;k++)box(head,fire,s*(.25+.075*(k%2)),.32-k*.215,-.749,.051,.264,.051).rotation.z=s*(k%2?-.43:.43)
  }
 }
 if(i===5){
  for(let s of [-1,1]){
   ball(head,gold,s*.333,.539,.542,.334,.223,.129)
   ball(head,0x36cfff,s*.333,.554,.592,.262,.16,.109)
   ball(head,white,s*.333-.065,.604,.695,.093,.031,.018)
  }
  ring(head,0x7a4261,0,.48,0,.756,.075)
  for(let j=-1;j<=1;j++)shard(head,ice,j*.133,.951,0,.115,.435,-j*.44)
 }
 if(i===6){
  ring(body,0x8c23fe,0,1,0,.574,.163)
  for(let j=0;j<9;j++){
   const a=j*2.4,y=.34*sin(a*2)+.11
   ball(head,0xb9ff5a,.745*cos(a),y,.745*sin(a),.069+j%3*.026)
  }
  ball(head,white,-.37,.584,.48,.158,.082,.064).rotation.z=.51
  ball(head,white,-.58,.385,.533,.057)
 }
 if(i===7){
  ball(head,0xff7020,0,.074,-.218,.983,.92,.738)
  const hood=ring(head,0xff852b,0,.034,.241,.813,.081);hood.rotation.x=0
  for(let s of [-1,1]){
   shard(head,white,s*.18,-.25,.842,.087,.175).rotation.x=PI
   for(let k=0;k<4;k++)ball(body,gold,s*(.05+.098*k),.631+.096*k,.55-.02*k,.066)
   for(let j=0;j<3;j++)box(head,ink,.2*j-.2,.08,-.969,.12,.34,.05).rotation.z=-.38
  }
 }
 if(skin===5){
 cyl(head,gold,0,.9,0,.51,.22,12)
 for(let j=0;j<6;j++)cyl(head,gold,.42*cos(j*PI/3),1.15,.42*sin(j*PI/3),.14,.42,5,0)
 ball(head,0xff1f51,0,.97,.5,.12)
 }
 if(skin===4)for(let s of [-1,1]){ball(head,0x7426fa,s*.796,.12,0,.19,.35,.31);ball(head,accent,s*.93,.12,0,.13,.22,.2)}
 for(let s of [-1,1]){box(body,accent,s*.18,.6,.53,.13,.1,.04).rotation.z=s*.5}
 g.add(throwArm,catchArm);merge(catchArm);merge(head);merge(body);merge(throwArm)
 const fingers=group(g);fingers.name='fingers'
 ball(fingers,dark,-1,.58,.81,.38,.19,.31)
 for(let j=0;j<3;j++){
  ball(fingers,0x465079,-1.25+j*.18,.68,.99,.115,.158,.146).rotation.z=.28
 }
 ball(fingers,i===4?c:accent,-.75,.78,1,.14,.22,.15).rotation.z=-.45
 merge(fingers);fingers.visible=false
 cache[key]=g;return g.clone()
}
function bombModel(){let g=group();ball(g,0x15152f,0,0,0,.5);cyl(g,0x584675,0,.48,0,.176,.16);cyl(g,gold,.054,.65,0,.038,.27).rotation.z=-.45;ball(g,0xff4810,.12,.8,0,.135);ball(g,0xffef3a,.12,.83,.06,.093);ring(g,0xff9348,0,0,0,.494,.018).rotation.z=.45;ball(g,0xffdf31,0,.018,.493,.169,.169,.036);box(g,ink,0,.025,.526,.055,.235,.027).rotation.z=-.55;ball(g,white,-.236,.217,.374,.071,.098,.04);merge(g);return g}
const bomb=bombModel(),stage=group(),world=group(),ground=group(),deck=group(),displayBomb=bombModel()
const maps=['Lava Island','Frozen Kingdom','Neon City','Pirate Beach','Space Station']
const palettes=[
 [0x73344e,0xa45046,0xff592d,0xffd053,0x352043,'#531764','#ff9d65'],
 [0x72c9f0,0xb4f4ff,0x308acb,0xfaffff,0x18326c,'#4252b4','#8dfff4'],
 [0x352677,0x463c9d,0xfd3fc5,0x22ffe7,0x160e42,'#130f51','#be4aea'],
 [0xd08a3a,0xecb865,0x04aecc,0xfffcda,0x673752,'#287cec','#63fff2'],
 [0x414771,0x536492,0x100f35,0x5efff0,0x242147,'#080e35','#878dff']
]
function inlay(i,edge,floor,sea,glow,rock){
 const plate=(x,z,w,d,c,a=0,h=.007)=>{box(ground,c,x,h,z,w,.004,d).rotation.y=-a}
 for(let j=0;j<48;j++){
  let a=j*PI/24,u=cos(a),v=sin(a)
  plate(u*9.05,v*9.05,.29,.093,j%3?edge:glow,a+.36)
  if(j%2===0)plate(u*1.41,v*1.41,.145,.032,glow,a,.025)
 }
 ring(ground,glow,0,.024,0,1.2,.021)
 for(let j=0;j<2;j++)plate(j?.12:-.12,j?-.23:.23,.25,.74,glow,.55,.032)
 if(i===0){
  // irregular basalt tiles and glowing seams
  for(let j=-7;j<=7;j++)for(let k=-7;k<=7;k++){
   let x=(j+.5*(k&1))*1.26,z=k*1.095,r=H(x,z)
   if(r>8.57||r<2.1)continue
   cyl(ground,[0xae5345,0xb05b50,0xb95e4f][Math.abs(j+k)%3],x,.004,z,.709,.008,6)
   if((j+2*k)%5===0)plate(x+.63,z,.043,.48,0xff9950,0,.013)
  }
 }else if(i===1){
  for(let j=0;j<12;j++){
   const a=j*PI/6
   plate(5*cos(a),5*sin(a),6,.041,0x96ddfa,a)
   for(let k of [-1,1]){
    let b=a+k*.71
    plate(5*cos(a)+cos(b),5*sin(a)+sin(b),2,.07,0xe2fcff,b)
   }
  }
 }else if(i===2){
  for(let j=-8;j<=8;j++){
   const l=Math.sqrt(76-j*j)*2
   plate(j,0,.023,l,0x6050ae);plate(0,j,l,.023,0x6050ae)
   if(j%3===0)for(let s of [-1,1])plate(j,s*l*.37,.043,.77,j%2?sea:glow,0,.013)
  }
 }else if(i===3){
  for(let j=0;j<94;j++){
   let a=j*.19,r=2.2+j*.065
   plate(r*cos(a),r*sin(a),.38,.062,0xe9b35e,a+1.5)
   if(j%9===0)for(let t of [-.78,.78])plate(-r*cos(a),r*sin(a),.42,.072,0xce8446,t)
  }
 }else{
  for(let k=0;k<3;k++){
   let r=2.5+k*2.23
   ring(ground,edge,0,.006,0,r,.057)
   for(let j=0;j<16;j++){
    const a=j*PI/8+k*.25
    plate(r*cos(a),r*sin(a),.16,.53,rock,a,.012)
    plate(r*cos(a),r*sin(a),.063,.36,j%2?glow:0x878dff,a,.018)
    if(k<2)plate((r+1.12)*cos(a),(r+1.12)*sin(a),2,.022,edge,a)
   }
  }
 }
}
function clearGeo(g){g.traverse(o=>{if(o.geometry&&!Object.values(geo).includes(o.geometry))o.geometry.dispose()});g.clear()}
function terrain(i){
 for(let g of [world,ground,deck,stage])clearGeo(g)
 let [edge,floor,sea,glow,rock,sky,haze]=palettes[i]
 document.body.style.setProperty('--aura','#'+glow.toString(16).padStart(6,'0'))
 document.body.style.background='linear-gradient('+sky+','+haze+' 68%)'
 scene.fog=new T.FogExp2(haze,.020)
 cyl(world,sea,0,-1.53,0,89,.4,96)
 for(let j=0;j<440;j++){let a=R()*tau,r=5+R()*36;box(world,glow,r*cos(a),-1.29,r*sin(a),i===4?.16:R()*2+.1,.035,i===4?.16:R()*.3+.03).rotation.y=R()*.5}
 function palm(g,x,y,z,s){
 for(let j=0;j<7;j++)cyl(g,0x9c4725,x+j*j*.009*s,y+j*.36*s,z,s*(.26-j*.013),s*.42,7,.82)
 for(let j=0;j<9;j++){let a=j*2.4;let l=ball(g,j%2?0x33ae35:0x92da17,x+s*(.39+.81*cos(a)),y+s*(2.4+j%2*.3),z+s*.81*sin(a),s*1.26,s*.14,s*.36);l.rotation.order='YXZ';l.rotation.y=-a;l.rotation.z=j%2?.27:-.22}
 }
 function island(g,x,z,s){
 cyl(g,rock,x,-.78,z,2*s,1.45,9,.84)
 if(i===0){cyl(g,rock,x,1.2*s,z,1.85*s,2.65*s,9,.44);cyl(g,sea,x,2.46*s,z,.963*s,.44*s,9,.84);cyl(g,glow,x,2.7*s,z,.78*s,.06*s);for(let j=0;j<6;j++){let a=j*tau/6;let o=box(g,sea,x+1.13*s*cos(a),1.65*s,z+1.13*s*sin(a),.19*s,1.96*s,.12*s);o.rotation.order='YXZ';o.rotation.y=-a;o.rotation.z=.39}}
 if(i===1)for(let j=-1;j<=1;j++)cyl(g,j?0x98efff:white,x+j*s,s,z,.97*s,(j?3:5)*s,5,0)
 if(i===4){
  cyl(g,0x50509f,x,-.09,z,1.22*s,.65,8)
  ball(g,0x878dff,x,.33*s,z,.72*s,.81*s,.72*s)
  ring(g,glow,x,.21*s,z,.94*s,.082)
 }
 if(i===2)for(let j=-1;j<=1;j++){let h=s*(2+R()*4);box(g,rock,x+j*s,h*.5,z,s*.9,h,s);for(let k=1;k<5;k++)box(g,glow,x+j*s,h-k*.4,z+s*.51,s*.68,.08,.04)}
 if(i===3)palm(g,x,0,z,s*1.45)
 }
 for(let j=0;j<(i===4?6:20);j++){let a=j*2.4,r=20+R()*6;island(world,r*cos(a),r*sin(a),.64+R())}
 for(let j=0;j<60;j++){let a=R()*tau,r=17+R()*8;cyl(world,rock,r*cos(a),-1,r*sin(a),.3+R(),R()*2,6,.69)}
 cyl(ground,rock,0,-.78,0,10.32,1.36,48,.985);cyl(ground,edge,0,-.16,0,10.14,.29,48);cyl(ground,floor,0,-.095,0,9.33,.18,64)
 for(let j=0;j<48;j++){let a=tau*j/48;box(ground,j%3?rock:glow,9.77*cos(a),-.08,9.77*sin(a),.69,.2,1.17).rotation.y=-a}
 for(let r of [3,8.65,9.33])ring(ground,r===9.33?glow:edge,0,.001,0,r,.048)
 for(let j=0;j<8;j++){let a=j*PI/4;box(ground,edge,5.84*cos(a),0,5.84*sin(a),5.6,.01,.038).rotation.y=-a}
 for(let j=0;j<125;j++){let r=3+R()*5.6,a=j*2.4;cyl(ground,edge,r*cos(a),0,r*sin(a),.04+R()*.091,.012,5)}
 cyl(ground,edge,0,0,0,1.59,.018);box(ground,edge,1.21,.015,-1.24,.91,.02,.63).rotation.y=.8
 inlay(i,edge,floor,sea,glow,rock)
 for(let j=0;j<24;j++){
  const a=j*PI/12
  box(deck,j%3?glow:white,2.27*cos(a),-.021,2.27*sin(a),.12,.045,.29).rotation.y=-a
  if(j%2===0)box(deck,glow,2.431*cos(a),-.404,2.431*sin(a),.045,.123,.42).rotation.y=-a
 }
 cyl(deck,rock,0,-.44,0,2.44,.72,24);cyl(deck,glow,0,-.24,0,2.46,.095,24);cyl(deck,edge,0,-.09,0,2.38,.15,24);cyl(deck,floor,0,-.045,0,2.14,.09,32);ring(deck,glow,0,0,0,1.96,.039)
 cyl(stage,sea,0,-1.34,0,69,.2,80)
 for(let j=0;j<250;j++)box(stage,glow,R()*32-16,-1.23,-R()*18,R()*1.9+.12,.02,.065)
 for(let s of [-1,1]){island(stage,s*6,-8,1.59);island(stage,s*12,-13,2.1)
 if(i===3){palm(stage,s*4,-1.25,-2,1.52);palm(stage,s*7,-.8,-2,1.14)}
 for(let j=0;j<33;j++){let x=s*(3.5+R()*11),z=-R()*4;cyl(stage,rock,x,-.98,z,.35+R()*.68,R()*1.2,6,.82)}
 }
 for(let sign of [-1,1]){
 if(i===4){
  let px=sign*22,pz=sign*6
  ball(world,sign>0?0x5f75fb:0xe66197,px,1.5,pz,3.32)
  let orbit=ring(world,sign>0?glow:0xffad48,px,1.5,pz,4.68,.21)
  orbit.rotation.x=1.05;orbit.rotation.z=sign*.65
  ball(world,white,px+4.7,1.7,pz-.78,.58)
  continue
 }
 for(let k=-6;k<=6;k++){
 let x=k*.85,z=sign*17
 box(world,0xa35a34,x,-.38,z,.78,.22,2.1)
 if(k%2===0)for(let s of [-1,1])cyl(world,rock,x,-.38,z+s, .12,1.8,6)
 }
 for(let s of [-1,1]){
 let x=sign*17,z=7*s
 cyl(world,rock,x,-.68,z,2.7,1.5,8)
 box(world,edge,x,1,z,2.5,2,2.5);cyl(world,glow,x,2.42,z,2.2,1.15,4,.06).rotation.y=PI/4
 for(let j of [-1,1])box(world,white,x+j*.64,1.17,z+1.26,.45,.7,.04)
 if(i===0||i===3)palm(world,x-sign*1.9,0,z,1)
 else for(let j=0;j<4;j++)cyl(world,i===1?white:glow,x+cos(j)*1.8,.42,z+sin(j)*1.8,.45,1.4,5,0)
 }
 }
 for(let j=0;j<2;j++){
  const x=j?9:-9
  if(i===4){ball(stage,j?0xff744a:0x657bfa,x,4,-17,j?1.9:2.62);ring(stage,glow,x,4,-17,3.12,.13).rotation.z=.31}
  if(i===3){
   cyl(stage,rock,x,1.75,-11,.12,5,8)
   box(stage,0xff394f,x+.95,3.71,-11,1.88,1.13,.15)
   ball(stage,white,x+.95,3.71,-10.9,.34,.34,.07)
  }
  if(i===1)for(let k=-1;k<=1;k++){
   cyl(stage,0x73c4ff,x+k*1.5,1,-14,1.11,5,8)
   cyl(stage,white,x+k*1.5,4,-14,1.23,2.6,8,0)
  }
 }
 for(let j=0;j<38;j++)ball(stage,i===4?0xfefafa:white,R()*58-29,3+R()*5,-20-R()*8,i===4?.09:1.8,i===4?.09:.83,1)
 for(let g of [stage,world,deck,ground])merge(g)
}
const shade=new T.MeshBasicMaterial({color:0x200e36,transparent:true,opacity:.32})
function shadow(){return cyl(scene,shade,0,.034,0,.66,.012,24)}
let bigShadow=shadow(),hero,marker=ring(scene,0x24ff9c,0,.05,0,.79,.087),actors=[]
function faceTravel(o,b,dt){
 const run=b.freeze?0:b.dash?1:b.walk||0
 // Positive Z is the character's nose. Turn along the shortest arc.
 if(run>0||b.air){
  const angle=b.air?Math.sign(b.jump)*PI/2:Math.atan2(b.dx,b.dz)
  const delta=angle-o.rotation.y
  o.rotation.y+=Math.atan2(sin(delta),cos(delta))*Math.min(1,dt*26)
 }
 o.rotation.order='YXZ'
 o.rotation.x=-.13
 o.userData.stride=((o.userData.stride||0)+dt*(b.dash?23:15)*run)%tau
 animate(o,now,run)
}
function animate(o,t,speed){
 const phase=o.userData.stride||0,step=sin(phase)*speed
 const [head,body]=o.children
 body.rotation.y=.09*step
 head.rotation.z=.028*sin(t*3)*(1-speed)
 head.position.y=1.68+.032*sin(t*4)*(1-speed)+.04*Math.abs(step)
 for(let j=2;j<=3;j++){
  const f=o.children[j],stride=(j===2?1:-1)*step
  f.position.z=.29*stride;f.position.y=.19+.164*Math.max(0,cos(phase)*(j===2?1:-1))*speed
  f.rotation.x=-.27*stride
 }
 const left=o.getObjectByName('throwArm'),right=o.getObjectByName('catchArm')
 left.rotation.x=o.userData.holding?0:-.27*step
 right.rotation.x=.27*step
}
// Rasterize static layers and actor poses to transparent sprite textures on devices without WebGL.
displayBomb.visible=false
function software(){
 let domElement=document.createElement('canvas'),ctx=domElement.getContext('2d'),w,h,cache=new Map(),proj=new T.Matrix4(),sunDir=new T.Vector3(-7,11,5).normalize()
 function setSize(x,y){w=domElement.width=x;h=domElement.height=y;cache.clear()}
 function raster(root,W,H,matrix){
 let c=document.createElement('canvas');c.width=W;c.height=H
 let cx=c.getContext('2d'),img=cx.createImageData(W,H),pixels=img.data,depth=new Float32Array(W*H).fill(2),v=new T.Vector3(),n=new T.Vector3()
 root.updateMatrixWorld(true)
 root.traverseVisible(o=>{
 if(!o.geometry)return
 let m=matrix.clone().multiply(o.matrixWorld),nm=new T.Matrix3().getNormalMatrix(o.matrixWorld),a=o.geometry.attributes,idx=o.geometry.index,pts=[]
 for(let j=0;j<a.position.count;j++){
 v.fromBufferAttribute(a.position,j).applyMatrix4(m);n.fromBufferAttribute(a.normal,j).applyMatrix3(nm).normalize()
 let l=Math.sqrt(.63+.53*Math.max(0,n.dot(sunDir))+.14*n.y),co=a.color?new T.Color().fromBufferAttribute(a.color,j):o.material.color
 pts.push([(v.x+1)*W*.5,(1-v.y)*H*.5,v.z,l,255*Math.sqrt(co.r),255*Math.sqrt(co.g),255*Math.sqrt(co.b)])
 }
 for(let j=0;j<(idx?idx.count:pts.length);j+=3){
 let A=pts[idx?idx.getX(j):j],B=pts[idx?idx.getX(j+1):j+1],C=pts[idx?idx.getX(j+2):j+2]
 if(Math.max(A[2],B[2],C[2])>1)continue
 let [x,y,z]=A,u=B[0]-x,b=B[1]-y,f=C[0]-x,g=C[1]-y,d=u*g-b*f
 if(d>=-.00001)continue
 let x0=Math.max(0,Math.floor(Math.min(x,B[0],C[0]))),x1=Math.min(W,Math.ceil(Math.max(x,B[0],C[0]))),y1=Math.min(H,Math.ceil(Math.max(y,B[1],C[1])))
 for(let Y=Math.max(0,Math.floor(Math.min(y,B[1],C[1])));Y<y1;Y++)for(let X=x0;X<x1;X++){
 let s=((X-x)*g-(Y-y)*f)/d,t=((Y-y)*u-(X-x)*b)/d,r=1-s-t
 if(s<0||t<0||r<0)continue
 let k=Y*W+X,Z=r*z+s*B[2]+t*C[2];if(depth[k]<Z)continue;depth[k]=Z
 let l=r*A[3]+s*B[3]+t*C[3];k*=4;pixels[k]=A[4]*l;pixels[k+1]=A[5]*l;pixels[k+2]=A[6]*l;pixels[k+3]=255
 }
 }
 });cx.putImageData(img,0,0);return c
 }
 function sprite(o,key,size=128){
 if(!cache.has(key)){const walking=key.startsWith("run:")
 if(walking&&cache.size>164){for(const k of cache.keys())if(k.startsWith('run:')){cache.delete(k);break}}
 let camera=new T.OrthographicCamera(-2,2,2,-2,.1,30);camera.position.set(walking?0:2,walking?5:3,10);camera.lookAt(0,1.37,0);camera.updateMatrixWorld();let obj=o.clone();obj.position.setScalar(0);
 if(walking){
  // Cache only a neutral torso, draw stride-dependent boots each frame.
  obj.children[2].visible=obj.children[3].visible=false
  obj.children[0].rotation.z=obj.children[1].rotation.y=0
  obj.getObjectByName('throwArm').rotation.x=obj.getObjectByName('catchArm').rotation.x=0
 }
 obj.rotation.set(0,walking?Number(key.split(":")[1])*PI/4:key.startsWith("spin")?o.rotation.y:0,0);obj.scale.setScalar(1);cache.set(key,raster(obj,size,size,new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)))}
 return cache.get(key)
 }
 function ellipse(x,y,a,b,c,line=0){ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,tau);if(line){ctx.strokeStyle=c;ctx.lineWidth=line;ctx.stroke()}else{ctx.fillStyle=c;ctx.fill()}}
 function render(){
 cam.updateMatrixWorld();proj.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
 let match=ground.visible,key='bg'+save.map+match+radius+'_'+stageKey
 if(!cache.has(key)){
 for(let k of cache.keys())if(k.startsWith('bg'))cache.delete(k)
 let view=proj
 if(match){
 let c=cam.clone();c.zoom=1;c.clearViewOffset();c.updateMatrixWorld();view=new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
 }
 const factor=match?Math.max(1,Math.min(3,2048/w,1152/h)):1
 const W=Math.round(w*factor),H=Math.round(h*factor)
 let bg=raster(match?world:stage,W,H,view)
 const bgCtx=bg.getContext('2d')
 bgCtx.drawImage(raster(match?ground:deck,W,H,view),0,0)
 if(match)bgCtx.drawImage(raster(terrainPieces,W,H,view),0,0)
 cache.set(key,bg)
 }
 ctx.clearRect(0,0,w,h);ctx.fillStyle='#'+palettes[save.map][2].toString(16).padStart(6,'0');ctx.fillRect(0,match?0:h*.4,w,h);ctx.save();if(match)ctx.translate(shake*15*(R()-.5),shake*15*(R()-.5));ctx.drawImage(cache.get(key),match?w*(1-cam.zoom)/2-cam.view.offsetX:0,match?h*(1-cam.zoom)/2-cam.view.offsetY:0,w*cam.zoom,h*cam.zoom)
 function draw(o,k,x,y,s,step=0){ellipse(x,y,s*.175,s*.048,'#220f3466');ctx.save();ctx.translate(x,y-1-s*.34);ctx.rotate(.049*sin(now*3)+step*.023*sin(now*15));ctx.drawImage(sprite(o,k,match?150:k.startsWith("spin")?256:480),-s/2,-s/2-step*3*Math.abs(sin(now*9)),s,s);ctx.restore()}
 function orb(x,y,s){ctx.drawImage(sprite(bomb,'orb',480),x-s/2,y-s*.84,s,s)}
 if(!match){let s=Math.min(w*.73,h*(cam.aspect<1?.48:.632));const frame=Math.round(spinAngle*24/tau)%24
 if(frame&&cache.size>48)for(const k of cache.keys()){if(k.startsWith('spin')){cache.delete(k);break}}
 draw(hero,frame?'spin'+save.ch+'_'+frame:'hero'+save.ch,w/2,h*(cam.aspect<1?.632:.739),s,0)}
 else{
 let unit=projectPoint(1,0,0)[0]-projectPoint(0,0,0)[0]
 for(let q of zones){
 let [x,y]=projectPoint(q.x,.1,q.z),r=q.r*unit,c=q.k==='ice'?'#40eaff':q.k==='goo'?'#81ff07':'#ff1d35'
 ellipse(x,y,r,r*.8,c+'55');ellipse(x,y,r,r*.8,c,3)
 if(q.k==='rain')orb(...projectPoint(q.x,.4+q.t*4,q.z),unit*4)
 }
 for(let q of items){let [x,y]=projectPoint(q.x,.25,q.z);ellipse(x,y,unit*.53,unit*.43,'#'+pc[q.k].toString(16).padStart(6,'0'));ellipse(x,y,unit*.53,unit*.43,'white',2)}
 for(let b of [...players].sort((a,b)=>a.z-b.z)){
 let {o,a}=actors[b.i];if(!o.visible)continue;let [x,y]=projectPoint(b.x,b.air?3*sin(PI*b.air/b.arc):0,b.z)
 if(b.i===me||a.visible)ellipse(x,y,unit*1.1,unit*.83,a.visible?'cyan':'#26ff8f',4)
 const pose=o.userData.pose
 if(x<-unit*3||x>w+unit*3||y<-unit*3||y>h+unit*4)continue
 const facing=(Math.round(o.rotation.y*4/PI)%8+8)%8
 const key='run:'+facing+':'+b.ch+'_'+b.skin+(pose?'_reach':o.userData.holding?'_held':'')
 if(o.userData.holding){
  if(!cache.has(key))sprite(model(b.ch,b.skin,true),key,148)
  const scale=unit*o.scale.x
  ellipse(x,y-scale*.18,scale*1.18,scale*.7,clock<5&&sin(now*21)>0?'#ff4600':'#ffcf21',3)
 }
 const stride=b.freeze?0:b.walk*Math.sin(o.userData.stride||0)
 for(const side of [-1,1]){
  const u=side*(.29*cos(o.rotation.y)+.33*stride*sin(o.rotation.y)),v=side*(.33*stride*cos(o.rotation.y)-.29*sin(o.rotation.y))
  const boot=unit*o.scale.x,heel=y+boot*(v*.55-.15-Math.max(0,cos(o.userData.stride||0)*side)*b.walk*.13)
  ellipse(x+u*boot,heel+boot*.095,boot*.282,boot*.153,'#fff6d1')
  ellipse(x+u*boot,heel,boot*.284,boot*.18,'#242044')
 }
 draw(o,key,x,y,unit*4*o.scale.x,b.freeze?0:b.walk)
 if(pose){
  const scale=unit*o.scale.x,c=cos(pose.lean),sn=sin(pose.lean)
  const at=v=>{const dx=v.x*c-v.y*sn,a=o.rotation.y
    return [x+(dx*cos(a)+v.z*sin(a))*scale,y-(v.y*c+v.x*sn-.32*(v.z*cos(a)-dx*sin(a)))*scale]}
  const skin='#'+colors[b.ch].toString(16).padStart(6,'0')
  for(let j=0;j<2;j++){
   const side=j?1:-1,[u,v]=at(pose.hands[j])
   ctx.lineCap='round';ctx.beginPath();ctx.moveTo(x+side*.4*scale,y-.96*scale)
   ctx.quadraticCurveTo((x+u)/2+side*.4*scale,(y+v)/2-.21*scale,u,v)
   ctx.strokeStyle='#222242';ctx.lineWidth=.46*scale;ctx.stroke()
   ctx.strokeStyle=skin;ctx.lineWidth=.35*scale;ctx.stroke()
  }
  const slot=carrying(b.i)
  if(slot>=0){
   const shot=slot?second.flight:flight
   if(!shot||shot.wind>0){
    const [u,v]=at(pose.ball)
    ellipse(u,v,scale*.77,scale*.77,clock<5?'#ff5800':'#ffe43c')
    orb(u,v,scale*5.6)
   }
  }
  for(let j=0;j<2;j++){
   const [u,v]=at(pose.hands[j])
   ellipse(u,v,scale*.31,scale*.28,'#19213f')
   for(let k=-1;k<=1;k++)ellipse(u+(j?-1:1)*scale*.125,v+k*scale*.126,scale*.125,scale*.08,'#737dad')
  }
 }
 }
 for(let o of [bomb,twin])if(o.visible&&o.userData.inFlight){let [x,y]=projectPoint(...o.position.toArray());let size=unit*o.scale.x;ellipse(x,y,size*.56,size*.56,clock<5&&sin(now*21)>0?'#ff3d00':'#ffdb5a');orb(x,y,size*4)}
 for(let f of fx)ellipse(...projectPoint(...f.o.position.toArray()),4,4,'#'+f.o.material.color.getHexString())
 }
 ctx.restore()
 }
 return {domElement,setSize,setPixelRatio(){},render,sprite}
}
