let second=null,zones=[],rainAt=2,rocks=[],pads=[],followX=0,followY=0
let shrubs=[],gates=[],countIn=0,train=null,practice=false
const combat={run:6.6,dash:.17,dashCD:3,cool:10,repeatGap:.25,roarRange:9,duration:[1.5,3.3,0,3,2.6,3,3.5,0]}
// Rex, Blaze, Bolt, Shadow, Rocky, Frost, Toxic, Sharky.
// Scale the reach of every fighter equally as the arena contracts.
const reach=[30,24,33,27,36,40,21,18]
// One saved rank per fighter. Match actors snapshot their own rank at spawn.
const upgradePrices=[50,100,175,275]
function safeRank(n){return Number.isInteger(n)&&n>=0&&n<=4?n:0}
function fighterRank(i){return safeRank(save.upgrades?.[i])}
function specialScale(rank){return 1+safeRank(rank)*.05}
function abilityTime(ch,rank){return combat.duration[ch]*([1,3,4].includes(ch)?specialScale(rank):1)}
function throwRange(r,ch=0,rank=0){return reach[ch]*(1+safeRank(rank)*.03)*(r+10)/(arenaSize('solo')+10)}
function arenaSize(mode,n=12){return mode==='duel'?18:Math.max(10,10+4.4*(n-2))}
// radius is the permanent floor. The physical boundary advances independently.
let wallR=null,wallGoal=null,wallDelay=0
function edgeRadius(){return wallR??radius}
function resetWalls(){wallR=wallGoal=radius;wallDelay=0}
function trimArena(){
 const inside=(q,pad)=>q.x*q.x+q.z*q.z<(edgeRadius()-pad)**2
 if(surfaces.length&&!inside(surfaces[0],surfaces[0].r))surfaces=[]
 if(rocks.length&&!inside(rocks[0],rocks[0].r+1.6))rocks=[]
 if(gates.length&&!inside(gates[0],1.7))gates=[]
 if(pads.length&&!inside(pads[0],1.4))pads=[]
 if(shrubs.length&&!inside(shrubs[0],shrubs[0].r))shrubs=[]
}
function moveWalls(dt){
 if(wallR==null||wallR<=wallGoal)return
 if(wallDelay>0){wallDelay=Math.max(0,wallDelay-dt);return}
 wallR=Math.max(wallGoal,wallR-dt*1.4)
 trimArena()
}
function contain(p,margin){
 const limit=edgeRadius()-margin,d=H(p.x,p.z)
 if(d>limit){p.x*=limit/d;p.z*=limit/d}
}
function fuseTime(){
 const base=save.mode==='duel'?5:5+15*((wallGoal??radius)-10)/44
 return Math.max(5,Math.round((base+1e-9)*(save.mode==='crazy'?chaosFactor:1)))
}
let chaosFactor=1
function spot(r,a){return {x:cos(a)*r,z:sin(a)*r}}
let arenaKind=0,surfaces=[]
function assignMap(profile,guest,random=Math.random){
 const all=[0,1,2,3,4]
 let bag=all.filter(i=>profile.mapBag?.includes(i))
 if(!bag.length)bag=all
 if(!guest){
  const candidates=bag.filter(i=>i!==profile.lastMap)
  profile.map=candidates[Math.floor(random()*candidates.length)]
 }
 profile.lastMap=profile.map
 profile.mapBag=bag.filter(i=>i!==profile.map)
}
function layoutArena(map=0){
 arenaKind=map;surfaces=[]

 rocks=[];pads=[];shrubs=[];gates=[]
 const circle=(n,r,offset,fn)=>{for(let j=0;j<n;j++)fn(spot(r*radius,(j+offset)*2*Math.PI/n),j)}
 const [n,d,offset,size]=[[4,.44,.5,2],[5,.4,.25,1.65],[4,.42,.5,1.85],[6,.4,.25,1.65],[3,.42,.25,2.1]][map]
 circle(n,radius===18?.33:d,offset,q=>rocks.push({...q,r:Math.min(size,radius*.095)}))
 if(map===1||map===3)circle(3,.21,map===1?.2:.5,q=>surfaces.push({...q,r:Math.min(3.5,radius*.08)}))
 circle(radius>=28?6:radius>=17?4:2,.61,radius>=28 ? .25 : .5,q=>shrubs.push({...q,r:Math.min(3.1,radius*.14)}))
 if(radius>=17)circle(map===4?6:4,.84,map===4?.25:.5,q=>gates.push(q))
 for(let s of [-1,1])pads.push({x:s*radius*.73,z:0})
 }
function inBush(p){return !p.air&&shrubs.some(q=>H(q.x-p.x,q.z-p.z)<q.r)}
function spotted(viewer,p){return !p.concealed||p.reveal>0||!!(viewer?.live&&H(viewer.x-p.x,viewer.z-p.z)<3.5)}
function visibleToMe(p){return p.live&&(p.i===me||ally(me,p.i)||(!p.hide&&spotted(typeof players==='undefined'?null:players[me],p)))}
function stageTick(){
 let t=elapsed%19
 train=arenaKind===2&&edgeRadius()>=17&&t>10?{x:(t-12)/7*(radius*2+14)-radius-7,z:-radius*.11,warning:t<12}:null
}
function hazards(p,dt){
 for(let k of ['warp','stunLock','emoteTime'])p[k]=Math.max(0,(p[k]||0)-dt)
 if(p.air)return
 if(!p.warp){
 let j=gates.findIndex(q=>H(q.x-p.x,q.z-p.z)<1.35)
 if(j>=0){Object.assign(p,gates[(j+gates.length/2)%gates.length]);p.warp=2.5;sound(270,.24,980)}
 }
 if(p.dash||p.shield||p.stunLock)return
 if(surfaces.some(q=>H(q.x-p.x,q.z-p.z)<q.r)){
  if(arenaKind===1)p.speed=Math.max(p.speed||0,.55)
  if(arenaKind===3)p.slow=Math.max(p.slow||0,.12)
 }
 let hit=false
 if(train&&!train.warning&&Math.abs(train.z-p.z)<1.3&&Math.abs(train.x-p.x)<5.2){p.vx=64;hit=true}
 if(hit){p.freeze=.5;p.stunLock=1.6;burst(p.x,p.z,0xff7520,6)}
}
function blocked(p,b){
 let dx=b.x-p.x,dz=b.z-p.z
 return rocks.some(q=>{
 let t=Math.min(1,Math.max(0,((q.x-p.x)*dx+(q.z-p.z)*dz)/(dx*dx+dz*dz||1)))
 return H(q.x-p.x-t*dx,q.z-p.z-t*dz)<q.r+.25
 })
}
function pushOut(p,margin){
 for(let q of rocks){
 let d=H(p.x-q.x,p.z-q.z)
 if(d<q.r+margin){let a=Math.atan2(p.z-q.z,p.x-q.x);p.x=q.x+cos(a)*(q.r+margin);p.z=q.z+sin(a)*(q.r+margin)}
 }
}
function carrying(i){return holder===i?0:second?.holder===i?1:-1}
function throwBomb(p,x,z){
 let idx=carrying(p.i),f=idx===1?second:{flight,wait}
 if(idx<0)return castPower(p,x,z)
 if(f.flight||f.wait>0||!p.live||!H(x,z))return
 let d=H(x,z),shot={x:p.x,z:p.z,dx:x/d,dz:z/d,back:false,dist:0}
 shot.wind=typeof clock==='number'?Math.min(.17,Math.max(.035,clock*.2)):.17
 p.reveal=1.2;p.motion={kind:'throw',t:0,wind:shot.wind,x:shot.dx,z:shot.dz}
 if(idx)second.flight=shot;else flight=shot
 sound(790,.2,154);if(p.i===me)Platform.haptic('medium')
}
function receiveBomb(p,f){
 p.motion={kind:'catch',t:0,x:f.dx,z:f.dz}
}
function stepBomb(slot,dt,l){
 let f=slot.flight,h=players[slot.holder]
 if(!f)return
 if(f.wind>0){
  f.wind=Math.max(0,f.wind-dt);f.x=h.x;f.z=h.z
  if(f.wind>0)return
 }
 if(f.back){
 let d=H(h.x-f.x,h.z-f.z)
 if(d<.63){receiveBomb(h,f);slot.flight=null;slot.wait=.12;return}
 f.dx=(h.x-f.x)/d;f.dz=(h.z-f.z)/d
 }
 const limit=throwRange(edgeRadius(),h.ch,h.rank)
 let v=dt*(edgeRadius()>20?(f.back?64:34):(f.back?43:24))
 if(!f.back)v=Math.min(v,Math.max(0,limit-f.dist))
 f.x+=f.dx*v;f.z+=f.dz*v;f.dist+=v
 if(f.back)return
 let wall=rocks.find(q=>H(q.x-f.x,q.z-f.z)<q.r+.22);if(wall){f.back=true;return}
 for(let b of l)if(b!==h&&!ally(b.i,h.i)&&carrying(b.i)<0&&!b.shield&&H(b.x-f.x,b.z-f.z)<.92){
 if(b.dash){
 if(b.dash>.09){f.back=true;h.freeze=.48;b.parries=(b.parries||0)+1;burst(b.x,b.z,0x4effff,10);if(b.i===me)announce(L('PERFECT RETURN','החזרה מושלמת'));return}
 continue
 }
 receiveBomb(b,f);slot.holder=b.i;b.hide=0;h.passes++;slot.wait=.45;slot.flight=null;burst(b.x,b.z,gold,8);sound(370,.16,1020);if(b.i===me)announce(L('THROW IT!','לזרוק!'));return
 }
 if(f.dist>=limit||H(f.x,f.z)>edgeRadius())f.back=true
}
function explode(p){
 if(!p.live)return
 p.place=live().length;p.live=false;burst(p.x,p.z,0xff4118,45);burst(p.x,p.z,gold,32);burst(p.x,p.z,0xfff2a9,18);shake=.44;sound(155,.69,22,'sawtooth')
 if(p.i===me)watch=true
 if(live().length>1){wallGoal=arenaSize(save.mode,live().length);wallDelay=1}
}
function afterBlast(victim){
 let a=live()
 if(a.length===1||a.every(p=>ally(a[0].i,p.i))){finish(a[0].i);return}
 announce(victim.n+' ×');nextBomb()
}
function roar(p,l){
 for(const b of l){
  if(p===b||!b.live||ally(p.i,b.i)||p.pushed.includes(b.i))continue
  const dx=b.x-p.x,dz=b.z-p.z,d=H(dx,dz)
  const scale=specialScale(p.rank)
  if(d>combat.roarRange*scale)continue
  p.pushed.push(b.i)
  b.vx=(d?dx/d:1)*60*scale;b.vz=(d?dz/d:0)*60*scale
  burst(b.x,b.z,0xffdf61,5)
 }
}
function skill(p,l){
 if(!p.live||p.skill>0||p.freeze>0)return
 p.skill=combat.cool

 switch(p.ch){
 case 0:p.roar=combat.duration[0];p.pushed=[];roar(p,l);break
 case 1:p.speed=abilityTime(1,p.rank);break
 case 2:p.x+=p.dx*6*specialScale(p.rank);p.z+=p.dz*6*specialScale(p.rank);pushOut(p,.62);break
 case 3:if(carrying(p.i)>=0){p.skill=0;if(p.i===me)announce(L('Pass first','קודם מסרו את הפצצה'));return}p.hide=abilityTime(3,p.rank);break
 case 4:p.shield=abilityTime(4,p.rank);break
 case 5:zones.push({x:p.x,z:p.z,r:4*specialScale(p.rank),k:'ice',t:combat.duration[5],owner:p.i});break
 case 6:p.slime=combat.duration[6];p.drop=0;break
 case 7:p.cd=0;dash(p,p.dx,p.dz,true);p.repeat=combat.repeatGap;break
 }
 burst(p.x,p.z,0x50ffdd,12);sound(320,.28,900)
 if(p.i===me)announce(skills()[p.ch])
}
function environment(dt,l){
 moveWalls(dt);stageTick(dt,l)
 for(const b of l)if(b.motion){
  const m=b.motion
  m.t+=dt
  if(m.t>=(m.kind==='throw'?m.wind+.29:.43))b.motion=null
 }
 for(const p of l)if(p.roar>0){p.roar=Math.max(0,p.roar-dt);if(p.roar)roar(p,l)}
 if(second)second.wait-=dt
 if(save.mode==='rain'&&elapsed>=rainAt){
 rainAt=elapsed+2.35
 for(let i=0;i<3;i++){
 let b=l[Math.floor(R()*l.length)]
 zones.push({x:b.x+R()-.5,z:b.z+R()-.5,k:'rain',r:2.35,t:1.6})
 }
 }
 for(let q of zones){
 q.t-=dt
 if(q.t<=0&&q.k==='rain'){
 burst(q.x,q.z,0xff7740,25);sound(92,.27,27)
 for(let b of l)if(!b.shield&&!b.dash&&H(q.x-b.x,q.z-b.z)<q.r){b.freeze=.8;b.vx=25*(b.x-q.x);b.vz=25*(b.z-q.z)}
 }
 }
 zones=zones.filter(q=>q.t>0)
}
function movementEffects(p,dt){
 hazards(p,dt)
 if(p.repeat>0){p.repeat-=dt;if(p.repeat<=0){p.cd=0;dash(p,p.dx,p.dz,true)}}
 if(p.slime>0){p.drop-=dt;if(p.drop<=0){p.drop=.28;zones.push({x:p.x,z:p.z,k:'goo',r:1.35*specialScale(p.rank),t:2.7,owner:p.i})}}
 if(!p.shield&&!p.air)for(let q of zones)if(q.owner!==p.i&&!ally(q.owner,p.i)&&H(q.x-p.x,q.z-p.z)<q.r){
 if(q.k==='ice'&&!p.iceLock){p.freeze=.7;p.iceLock=3.5}
 if(q.k==='goo')p.slow=Math.max(p.slow||0,.45)
 }
}
function steer(p,x,z){
 for(let q of rocks){
 let dx=p.x-q.x,dz=p.z-q.z,d=H(dx,dz)
 if(d<q.r+2&&dx*x+dz*z<0){
 let s=dx*z-dz*x>=0?1:-1
 x-=s*dz*3;z+=s*dx*3
 }
 }
 for(let q of zones)if(q.k==='rain'&&H(q.x-p.x,q.z-p.z)<q.r+.5){x+=(p.x-q.x)*8;z+=(p.z-q.z)*8}
 return [x,z]
}
function padCheck(p){
 if(!p.air)pushOut(p,.58)
 if(!p.launchCD&&pads.some(q=>H(p.x-q.x,p.z-q.z)<.88)){
 p.air=p.arc=1.05;p.launchCD=3.2;p.jump=-2*p.x/p.air;p.dash=0
 sound(220,.25,1120)
 }
}

// Power bombs are single-use projectiles. They never own or reset the match fuse.
const elements=[
 ['❄','Ice','קרח','#55eaff'],
 ['➤','Blast','הדף','#ff8b34'],
 ['🧲','Magnet','מגנט','#f256bd'],
 ['☣','Slime','ריר','#9ade31'],
 ['⚡','Shock','חשמל','#bc87ff']
]
let supply={at:.6,last:-1}
function elementName(k){
 const [symbol,en,he]=elements[k]
 return symbol+' '+L(en,he)
}
function distributePower(l){
 if(elapsed<supply.at)return
 let pool=l.filter(p=>carrying(p.i)<0&&p.orb==null&&!p.orbShot)
 if(!pool.length)return
 const fewest=Math.min(...pool.map(p=>p.drops||0))
 pool=pool.filter(p=>(p.drops||0)===fewest)
 const p=pool[Math.floor(R()*pool.length)]
 const k=(supply.last+1+Math.floor(R()*(elements.length-(supply.last>=0?1:0))))%elements.length
 supply={at:elapsed+4,last:k}
 p.orb=k;p.drops=(p.drops||0)+1;p.useAt=elapsed+.55+R()*.45
 if(p.i===me){announce(elementName(k));sound(440,.23,940)}
}
function castPower(p,x,z){
 const d=H(x,z)
 if(!p.live||!d||p.orb==null||p.orbShot||carrying(p.i)>=0)return
 const dx=x/d,dz=z/d
 p.orbShot={k:p.orb,x:p.x,z:p.z,dx,dz,wind:.17,dist:0}
 p.orb=null;p.hide=0
 p.reveal=1.2;p.motion={kind:'throw',t:0,wind:.17,x:dx,z:dz}
 sound(640,.16,230)
}
function affectRival(b,k,dx,dz){
 b.impact={k,t:.65}
 if(k===0)b.freeze=Math.max(b.freeze||0,.9)
 if(k===1||k===2){
  const speed=k===1?58:-48
  b.vx=dx*speed;b.vz=dz*speed
 }
 if(k===3)b.slow=Math.max(b.slow||0,2.5)
 if(k===4){b.cd=Math.max(b.cd||0,2);b.skill=Math.max(b.skill||0,2)}
 if(b.i===me)announce(elementName(k))
 burst(b.x,b.z,parseInt(elements[k][3].slice(1),16),14)
 sound(310,.19,75)
}
function shockWave(center,l){
 for(const b of l){
  const dx=b.x-center.x,dz=b.z-center.z,d=H(dx,dz)
  if(d<=6&&!b.shield&&!b.dash)affectRival(b,1,d?dx/d:1,d?dz/d:0)
 }
}
function stepPowers(dt,l){
 distributePower(l)
 for(const p of l){
  if(p.impact&&(p.impact.t-=dt)<=0)p.impact=null
  if(!p.human&&p.orb!=null&&carrying(p.i)<0&&elapsed>=p.useAt){
   p.useAt=elapsed+.22
   let target,nearest=throwRange(edgeRadius(),p.ch,p.rank)
   for(const b of l){
    const d=H(b.x-p.x,b.z-p.z)
    if(b!==p&&!ally(p.i,b.i)&&spotted(p,b)&&!b.hide&&!b.shield&&d<nearest&&!blocked(p,b)){target=b;nearest=d}
   }
   if(target)castPower(p,target.x-p.x,target.z-p.z)
  }
  const f=p.orbShot
  if(!f)continue
  if(f.wind>0){f.x=p.x;f.z=p.z;f.wind-=dt;if(f.wind>0)continue}
  const limit=throwRange(edgeRadius(),p.ch,p.rank),v=Math.max(0,Math.min(dt*30,limit-f.dist))
  f.dist+=v;f.x+=v*f.dx;f.z+=v*f.dz
  if(H(f.x,f.z)>edgeRadius()||rocks.some(q=>H(q.x-f.x,q.z-f.z)<q.r+.2)){p.orbShot=null;continue}
  const victim=l.find(b=>b!==p&&!ally(p.i,b.i)&&!b.dash&&H(b.x-f.x,b.z-f.z)<1.06)
  if(victim){
   if(!victim.shield)affectRival(victim,f.k,f.dx,f.dz)
   else burst(victim.x,victim.z,0x42eeff,6)
   p.orbShot=null
  }else if(f.dist>=limit)p.orbShot=null
 }
}
