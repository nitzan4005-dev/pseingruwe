const $=id=>document.getElementById(id)
function phoneClient(nav){
 if(nav.userAgentData?.mobile===true)return true
 if(/iPhone|iPod|Android.*Mobile|Windows Phone/i.test(nav.userAgent))return true
 return nav.maxTouchPoints>0&&!/Windows NT|Macintosh|iPad|X11|CrOS|Android/i.test(nav.userAgent)
}
let save={name:'Rush'+Math.floor(1000+R()*9000),ch:0,skin:0,map:0,coins:0,trophies:0,matches:0,wins:0,passes:0,friends:[],skins:[0],sound:true,haptics:true,he:Platform.hebrew(),il:false,duo:false,dance:0,secret:crypto.randomUUID(),...Platform.load()}
const persist=()=>Platform.store(save),L=(a,b)=>save.he?b:a
const icons={
 shop:'<path fill="#a2faff" d="M4 11H28V29H4Z"/><path fill="#264b91" d="M8 17H16V29H8ZM19 17H25V24H19Z"/><path fill="#ff4c55" d="M5 3H27L31 11Q29 17 24 13Q20 17 16 13Q12 17 8 13Q3 17 1 11Z"/><path fill="#ffe977" d="M10 3H14L12 13H6ZM18 3H22L26 13H20Z"/>',
 trophy:'<path fill="#ff9200" d="M6 6H1Q1 16 11 16H21Q31 16 31 6H26V9H28Q27 13 22 13H10Q5 13 4 9H6ZM14 19V25H9V29H23V25H18V19"/> <path fill="#ffcf21" d="M6 3H26Q26 21 16 22Q6 21 6 3"/><path fill="#fff399" d="M10 5H13L14 16Q10 13 10 5"/>',
 coin:'<circle cx="16" cy="16" r="14" fill="#ffdb3e"/><circle cx="16" cy="16" r="10" fill="#ff9910"/><path fill="#fff145" d="M16 6L23 16L16 26L9 16Z"/>',
 play:'<path fill="#151638" d="M6 3Q6 0 10 2L30 14Q33 16 30 18L10 30Q6 32 6 29Z"/>',
 skin:'<path fill="#59e5ff" d="M10 3Q16 12 22 3L31 9L26 17L23 15V29H9V15L6 17L1 9Z"/><path fill="#207fff" d="M9 21L23 13V19L9 27Z"/>',
 gift:'<path fill="#fe5072" d="M4 13H28V29H4Z"/><path fill="#ff8ba8" d="M2 8H30V15H2Z"/><path fill="#ffe34e" d="M13 9Q1 3 10 1Q14 0 16 7Q19 -1 23 1Q30 4 19 9V29H13Z"/>',
 friends:'<circle cx="22" cy="11" r="6" fill="#ffc31c"/><path d="M13 28Q15 8 31 21V28" fill="#ffac12"/><circle cx="11" cy="10" r="7" fill="#91fffb"/><path fill="#53c7ff" d="M1 28Q1 18 11 18Q22 18 22 28Z"/>',
 tasks:'<rect x="5" y="4" width="22" height="26" rx="4" fill="#fdf7e5"/><rect x="10" y="1" width="12" height="7" rx="3" fill="#ffb820"/><path stroke="#00c78c" stroke-width="4" fill="none" d="M9 17L14 22L23 12"/>',
 bomb:'<circle cx="14" cy="19" r="12" fill="#0c1129" stroke="#fff"/><circle cx="9" cy="14" r="3" fill="white"/><path stroke="orange" stroke-width="4" d="M19 9L26 2"/><circle cx="26" cy="4" r="4" fill="yellow"/>',
 settings:'<g fill="white">'+[0,45,90,135].map(a=>'<rect x="13" y="1" width="6" height="30" transform="rotate('+a+' 16 16)"/>').join('')+'<circle cx="16" cy="16" r="12"/></g><circle cx="16" cy="16" r="6" fill="#393e82"/>',
 rank:'<path fill="#60ecff" d="M1 14H10V29H1Z"/><path fill="#ffcf16" d="M11 5H21V29H11Z"/><path fill="#ff7246" d="M22 18H31V29H22Z"/>'
}
const icon=k=>'<svg viewBox="0 0 32 32">'+icons[k]+'</svg>'
// Brand emblem — same artwork as assets/logo.svg: blue crest, gold rush bolt.
function emblem(){
 return '<svg viewBox="0 0 64 64" class="emblem"><defs><linearGradient id="emCrest" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#67DAFF"/><stop offset=".5" stop-color="#2E92F4"/><stop offset="1" stop-color="#1A48B6"/></linearGradient><linearGradient id="emBolt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF68F"/><stop offset=".5" stop-color="#FFD32E"/><stop offset="1" stop-color="#FF9B0C"/></linearGradient></defs>'+
 '<g transform="rotate(-6 32 32)"><path d="M32 4.5 55 12.4V31.5C55 45.4 45.2 55.4 32 60.2 18.8 55.4 9 45.4 9 31.5V12.4Z" fill="url(#emCrest)" stroke="#0B1030" stroke-width="3.4" stroke-linejoin="round"/>'+
 '<path d="M37.5 14.5 20.6 36.4h9.6L25.6 51l18.4-23.4H33.6Z" fill="url(#emBolt)" stroke="#0B1030" stroke-width="2.2" stroke-linejoin="round"/></g></svg>'
}
const btn=(label,action,cl='')=>'<button class="'+cl+'" onclick="'+action+'">'+label+'</button>'
let running=false,paused=false,players=[],me=0,holder,flight,clock,radius,elapsed,fx=[],items=[],wait,shake=0,joy=[0,0],aim=[0,-1],ctx,last=0,now=0,toast=0,room='',host=false,online=false,watch=false,won=false
let music=new Audio('assets/music.mp3');music.loop=true;music.volume=.24
function audio(){ctx??=new AudioContext();ctx.resume();if(save.sound)music.play().catch(()=>{})}
function sound(f,d=.1,end=f/2,type='sine'){
 if(!ctx||!save.sound)return
 let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.type=type;o.frequency.value=f;o.frequency.exponentialRampToValueAtTime(end,t+d);g.gain.value=.12;g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ctx.destination);o.start();o.stop(t+d)
}
function closePanel(){resetInput();choosingFighter=false;$('modal').hidden=true;paused=false;focusGame()}
function panel(title,body,back=true){$('modal').hidden=false;$('panel').dir=save.he?'rtl':'ltr';$('panel').innerHTML='<h2>'+title+'</h2>'+body+(back?btn(L('Back','חזרה'),'closePanel()'):'')}
function day(){return new Date().toISOString().slice(0,10)}
function daily(){if(save.date!==day()){save.date=day();save.claim=false;save.today=0;save.bonus=false}}
$('modal').addEventListener('click',e=>{
 if(e.target===$('modal')&&$('fighterSheet'))closePanel()
})
async function enterGameDisplay(){
 try{
  if(document.fullscreenElement||!document.fullscreenEnabled||window.matchMedia?.('(display-mode: fullscreen)').matches)return
  await document.documentElement.requestFullscreen({navigationUI:'hide'})
 }catch{
  // Keep the game playable if the browser declines fullscreen.
 }
}
function setupPlayer(edit=false){
 const he=save.he
 $('menu').hidden=true
 panel('BOMB <span>RUSH</span>',`${edit?'':'<section class="rulesIntro"><strong>'+L('How to play','איך משחקים?')+'</strong>'+L('Hit a rival with the bomb before time runs out. A miss sends it back. Whoever holds it at zero is out. Walls close in after each blast. Be the last one standing!','פגעו ביריב עם הפצצה לפני שהזמן נגמר. פספסתם? הפצצה חוזרת אליכם. מי שמחזיק בה בזמן הפיצוץ מודח. אחרי כל פיצוץ הקירות סוגרים עליכם. האחרון שנשאר מנצח!')+'</section>'}<form id="joinForm" novalidate>
 <label for="nickname">${L('Player name','שם שחקן')}</label>
 <input id="nickname" dir="auto" autocomplete="off" maxlength="12" required placeholder="${L('Choose a nickname','בחרו כינוי')}" value="${clean(save.name)}">
 <div id="instruction" aria-live="polite">${L('Drag to move · Tap ⚡ to dash · ✦ for power · Tap a rival to throw','גררו את העיגול לתנועה • ⚡ לזינוק • ✦ לכוח מיוחד • געו ביריב לזריקה')}</div>
 <button class="gold" type="submit">${edit?L('Save','שמירה'):L('Continue','המשך')}</button>
 <button class="language" type="button">${he?'English':'עברית'}</button></form>`,false)
 const f=$('joinForm'),nick=$('nickname'),hint=$('instruction')
 f.querySelector('.language').onclick=()=>{
 const n=nick.value;save.he=!he;setupPlayer(edit)
 $('nickname').value=n
 }
 f.onsubmit=e=>{
 e.preventDefault()
 const n=nick.value.trim()
 if(!n||n!==clean(n)){hint.textContent=L('Use 1–12 letters, numbers, - or _ without spaces','בחרו 1–12 אותיות, ספרות, מקף או קו תחתון, בלי רווחים');nick.focus();return}
 save.name=n;save.named=true;nick.blur();if(!edit)enterGameDisplay();closePanel();$('menu').hidden=false;menu();followInvite()
 }
}
function settings(){panel(L('Settings','הגדרות'),btn(L('Edit name','עריכת שם')+' · '+clean(save.name),'setupPlayer(true)')+btn(save.he?'English':'עברית','save.he=!save.he;menu();settings()')+btn(L('Audio','שמע')+(save.sound?' ✓':' ×'),'save.sound=!save.sound;save.sound?audio():music.pause();menu();settings()')+btn(L('Vibration','רטט')+(save.haptics===false?' ×':' ✓'),"save.haptics=save.haptics===false;persist();Platform.haptic('medium');settings()")+(SERVER?btn(L('Israel leaderboard','דירוג ישראל')+(save.il?' ✓':' ×'),'save.il=!save.il;menu();settings()'):'')+btn(L('How to play','איך משחקים'),'help()')+btn(L('Privacy','פרטיות'),'privacy()'))}
async function privacy(){
 panel(L('Privacy','פרטיות'),'<div id="policy">…</div>',false);$('panel').insertAdjacentHTML('beforeend',btn(L('Back','חזרה'),'settings()'))
 const page=new DOMParser().parseFromString(await (await fetch('privacy.html')).text(),'text/html')
 if($('policy'))$('policy').innerHTML=page.getElementById(save.he?'he':'en').innerHTML
}
function clean(n){return String(n).replace(/[^a-zA-Z0-9א-ת_-]/g,'').slice(0,12)}
function help(){panel(L('How to play','איך משחקים'),L('Pass the bomb before it explodes! A miss returns it to you. The fuse keeps burning, even in flight.','מסרו את הפצצה לפני הפיצוץ! פספוס מחזיר אותה אליכם. הזמן ממשיך לרוץ גם באוויר.')+'<p>'+L('Move with the circle, dash with ⚡ and tap a rival to throw.','גררו את העיגול לתנועה, לחצו על ⚡ לזינוק וגעו ביריב לזריקה.')+'</p>'+guideText()+powerNames().join(' · '))}
function cycle(d){let i=(8+save.ch+d)%8;if(!owned(i))return fighter(i);save.ch=i;menu();sound(440)}
function menu(){
 if(!owned(save.ch))save.ch=0
 const pending=nextHero(),unlock=pending>=0&&readyFor(pending)
 save.level??=1;seasonCheck();daily();autoPrizes();
 persist();if(hero)scene.remove(hero);hero=model(save.ch,0,true);scene.add(hero)
 $('menu').innerHTML='<div class="top"><div class="row"><button class="pill badge" onclick="playerCard()">'+emblem()+clean(save.name)+'</button><button class="pill" onclick="fighter('+ (pending<0?0:pending) +')">'+icon('trophy')+save.trophies+(pending<0?'':unlock?' ✦':' / '+goals[pending])+'</button><span class="pill">'+icon('coin')+save.coins+'</span></div>'+'<div class="row">'+btn('💎 '+(save.gems??0),'shopX=0;storePanel()','pill')+btn('BOMB PASS <small>'+Math.floor((save.passGames??0)/3)+'/30</small>','bombPass()','ticket')+btn(icon('settings'),'settings()')+'</div>'+'</div><div id="logo"><div>BOMB</div><div>RUSH</div></div><div class="side left">'+btn(icon('shop')+L('Shop','חנות'),'shopX=0;storePanel()')+btn(icon('gift')+L('Prizes','פרסים')+' '+save.boxes,'chest()')+btn(icon('rank')+L('Ranks','דירוג'),'ranks()')+'</div><div class="side right">'+(SERVER?btn(icon('friends')+L('Friends','חברים'),'social()'):'')+btn(icon('tasks')+L('Modes','מצבים'),'modes()')+btn(icon('bomb')+L('Guide','מדריך'),'help()')+'</div><button id="heroInfo" aria-label="'+names[save.ch]+' · '+L('Fighters','דמויות')+'" onclick="collection()" ></button><div class="bottom"><button id="name" class="'+(unlock?'earned':'')+'" onclick="'+(unlock?'fighter('+pending+')':'collection()')+'">'+(unlock?'✦ '+L('Reveal ','לפתיחת ')+names[pending]:names[save.ch].toUpperCase()+' <small>· '+L('Power','כוח')+' '+(1+fighterRank(save.ch))+'</small>')+'</button>'+btn(modeList()[save.mode][0]+'  •  '+L('Random map','מפה בהגרלה')+'  ▾','modes()')+'<button class="gold" id="play" onclick="start()">'+icon('play')+L('PLAY','לשחק')+'</button></div>'
 lobbyReady()
}
function resetScene(){
 for(let a of actors)scene.remove(a.o,a.s,a.a);actors=[];$('tags').innerHTML=''
 for(let p of [...fx,...items])scene.remove(p.o);fx=[];items=[]
}
const botNames=['Mochi','Ziggy','Pip','Kiki','Mango','Pixel','Nori','Boba','Jax','Sushi','Echo','Kai']
function start(roster=null){if(adActive)return;ending=null;if(!online){me=0}lastRoom=false;
 audio();closePanel();resetScene();assignMap(save,online&&!host);persist();terrain(save.map);daily();running=true;won=watch=false;elapsed=0;followX=followY=0;zones=[];rainAt=2;supply={at:.6,last:-1};radius=arenaSize(save.mode);resetXL();resetWalls();layoutArena(save.map);shake=0;aim=[0,-1];$('menu').hidden=true;$('hud').hidden=false;$('pads').hidden=false
 players=Array.from({length:12},(_,i)=>{let a=(i-me)*tau/12,r=save.mode==='duel'?9:i%2?38:30,u=roster?.[i]||(!i&&!online?save:null)
 return {i,rank:u===save?fighterRank(save.ch):safeRank(u?.look?.rank),tag:u?.tag,x:save.mode==='duel'?0:r*sin(a),z:save.mode==='duel'?(i?-9:9):r*cos(a),ch:u?.ch??(i+save.ch)%8,skin:u?0:i%4,n:u?.name||botNames[i],human:!!u,live:save.mode!=='duel'||i<2,skill:0,drop:0,cd:0,dash:0,dx:0,dz:-1,speed:0,shield:0,hide:0,super:0,vx:0,vz:0,think:R(),walk:0,passes:0}})
 players.forEach(p=>{pushOut(p,1);p.concealed=inBush(p)});focusGame();setupActors();nextBomb();items=[];for(let j=0;j<Math.max(2,Math.floor(edgeRadius()/9));j++)pickup();announce(L('DODGE & SURVIVE','התחמקו ושרדו'));sound(230,.4,770)
}
function setupActors(){for(let p of players){let o=model(p.ch,p.skin),s=shadow(),a=ring(scene,0x24cfff,0,.09,0,.75,.06),tag=document.createElement('div');tag.className='tag';$('tags').append(tag);scene.add(o);actors.push({o,s,a,tag})}}
function announce(msg){$('notice').textContent=msg;toast=now+1.35}
function live(){return players.filter(p=>p.live)}
function nextBomb(){let l=live();holder=l[Math.floor(R()*l.length)].i;clock=fuseTime();if(l.length===players.length)clock=Math.round(clock*.65);flight=null;wait=.75;players[holder].hide=0
 second=null
 if(save.mode==='double'&&l.length>2){
 let other=l.filter(b=>b.i!==holder)
 let b=other[Math.floor(R()*other.length)];b.hide=0;second={holder:b.i,flight:null,wait:.75}
 }}
function ally(i,j){return save.mode==='trio'?Math.floor(i/3)===Math.floor(j/3):save.mode==='team'?i%2===j%2:save.duo&&Math.floor(i/2)===Math.floor(j/2)}
function dash(p,x,z,ultimate=false){if(!p.live||p.cd>0)return;let d=H(x,z);p.dx=d?x/d:p.dx;p.dz=d?z/d:p.dz;p.dashScale=ultimate?specialScale(p.rank):1;p.dash=p.super>0?.29:combat.dash;p.super=0;p.cd=combat.dashCD;if(p.i===me){sound(320,.2,50,'triangle');Platform.haptic('light')}}
function toss(p,x,z){throwBomb(p,x,z)}
function burst(x,z,c,n=16){for(let j=0;j<n;j++){let a=R()*tau,v=2+R()*6;fx.push({o:box(scene,c,x,1,z,.16,.16,.16),x:v*cos(a),z:v*sin(a),y:R()*8,t:.4+R()*.42})}}
const powerNames=()=>save.he?['⚡ מהירות','◆ מגן','◌ היעלמות','✦ שיגור','➤ זינוק','✊ אגרוף']:['⚡ Speed','◆ Shield','◌ Invisible','✦ Teleport','➤ Super dash','✊ Punch']
const pc=[0xffd000,0x00bfff,0xde88ff,0xfa47dd,0x3aff8d,0xff5e32]
function pickup(q){let a=R()*tau,r=(edgeRadius()-1)*Math.sqrt(R()),k=q?.k??Math.floor(R()*6),o=group(),tag=document.createElement('div');tag.className='tag';tag.textContent=powerNames()[k].split(' ')[0];$('tags').append(tag);cyl(o,pc[k],0,.15,0,.49,.25,8);ring(o,white,0,.3,0,.41,.04);let item={x:q?.x??r*cos(a),z:q?.z??r*sin(a),k,o,tag};pushOut(item,.65);items.push(item)}
function power(p,q){
 switch(q.k){case 0:p.speed=4;break;case 1:p.shield=3;break;case 2:if(carrying(p.i)<0)p.hide=3;break;case 3:p.x*=-.94;p.z*=-.94;break;case 4:p.super=7;p.cd=0;break;case 5:for(let b of live())if(b!==p&&H(b.x-p.x,b.z-p.z)<5){b.vx=(b.x-p.x)*7;b.vz=(b.z-p.z)*7}}
 if(p.i===me){announce(powerNames()[q.k]);sound(500,.22,1190)}burst(q.x,q.z,pc[q.k],7);scene.remove(q.o);q.tag.remove();items.splice(items.indexOf(q),1)
}
function input(){return [...joy,...aim]}
function tick(dt){
 if(countIn>0){countIn=Math.max(0,countIn-dt);return}
 elapsed+=dt;let l=live(),h=players[holder];wait-=dt
 environment(dt,l);let prev=Math.ceil(clock);clock-=dt
 if(practice){clock=45;if(elapsed%10<dt){holder=me;flight=null;wait=0}}
 if(clock<=0){
 if(second)shockWave(players[second.holder],l)
 explode(h)
 afterBlast(h);return
 }
 if(prev!==Math.ceil(clock)&&clock<5)sound(700,.08,660)
 if(items.length<Math.max(2,Math.floor(edgeRadius()/9))&&R()<dt*.43)pickup()
 for(let p of l){
 for(let k of ['cd','dash','speed','shield','hide','super','air','launchCD','skill','freeze','slow','slime','iceLock'])p[k]=Math.max(0,(p[k]||0)-dt)
 movementEffects(p,dt)
 let x=0,z=0
 if(p.human){
 let u=p.i===me?input():remote[p.i]||[0,0,0,-1];[x,z]=u
 if(u[8]){p.emote=u[8];p.emoteTime=2;u[8]=0}if(u[7]){skill(p,l);u[7]=0}if(u[4]){dash(p,x,z);u[4]=0}if(u[5]){toss(p,u[2],u[3]);u[5]=0}
 }else{
 let a=p.i*3.7+elapsed*(.7+.24*sin(p.i)),d=H(p.x-h.x,p.z-h.z)
 x=cos(a)-p.x/edgeRadius();z=sin(a)-p.z/edgeRadius()
 let own=carrying(p.i)
 if(!p.skill&&R()<dt*.45&&((spotted(p,h)&&d<6)||own>=0))skill(p,l)
 if(own>=0){
 let b=l.filter(v=>carrying(v.i)<0&&!ally(p.i,v.i)&&!v.hide&&spotted(p,v)).sort((a,b)=>H(a.x-p.x,a.z-p.z)+a.shield*3+12*blocked(p,a)-H(b.x-p.x,b.z-p.z)-b.shield*3-12*blocked(p,b))[0]
 if(b){x=b.x-p.x;z=b.z-p.z;let r=H(x,z);p.think-=dt
 if(!(own?second.flight:flight)&&!blocked(p,b)&&(own?second.wait:wait)<=0&&(p.think<=0||clock<1)&&r<=throwRange(edgeRadius(),p.ch,p.rank)*(clock<2?1:.92)){
 let err=()=>r*(R()-.5)*([.36,.18,.08][save.level]??.18);toss(p,x+b.dx*b.walk*r*.11+err(),z+b.dz*b.walk*r*.11+err());p.think=.32+R()*.55}
 }
 }else{
 if(second&&spotted(p,players[second.holder])&&H(p.x-players[second.holder].x,p.z-players[second.holder].z)<5){x+=p.x-players[second.holder].x;z+=p.z-players[second.holder].z}
 if(spotted(p,h)&&d<5){x+=(p.x-h.x)*.56;z+=(p.z-h.z)*.56}
 if(flight&&!flight.back){let f=flight,dx=p.x-f.x,dz=p.z-f.z;if(dx*f.dx+dz*f.dz>0&&H(dx,dz)<3.7&&Math.abs(dx*f.dz-dz*f.dx)<.87&&R()<dt*3.4)dash(p,-f.dz,f.dx)}
 }
 }
 if(!p.human)[x,z]=steer(p,x,z)
 let m=H(x,z);p.walk=Math.min(1,m)
 if(!p.dash&&m){p.dx=x/m;p.dz=z/m}
 let v=p.freeze?0:p.dash?20*(p.dashScale||1):p.walk*(p.human?combat.run:([4,5.4,6.4][save.level]??5.4))*(p.speed?1.5:1)*(p.slow?.4:1)
 p.x+=dt*(p.air?p.jump:p.dx*v+p.vx);p.z+=dt*(p.air?0:p.dz*v+p.vz);p.vx*=.87;p.vz*=.87
 for(let b of l)if(b!==p){let dx=p.x-b.x,dz=p.z-b.z,d=H(dx,dz)||.01;if(d<1.19){p.x+=dx/d*(1.19-d)*.38;p.z+=dz/d*(1.19-d)*.38}}
 padCheck(p);contain(p,.59)
 for(let q of items){if(H(q.x,q.z)>edgeRadius()-.45){contain(q,.85);pushOut(q,.65)}if(H(q.x-p.x,q.z-p.z)<.81)power(p,q)}
 }
 for(let p of l){contain(p,.59);p.reveal=Math.max(0,(p.reveal||0)-dt);p.concealed=inBush(p)}
 let main={holder,flight,wait};stepBomb(main,dt,l);({holder,flight,wait}=main)
 if(second)stepBomb(second,dt,l)
 stepPowers(dt,l)
}
let result='',remote={},ending=null
function bankMatch(victory){
 daily()
 won=victory;let p=players[me],coins=10+p.passes*3+(won?40:0),cups=payout(p,won)
 save.matches++;save.today++;save.passes+=p.passes;save.coins+=coins;save.trophies+=cups;if(won)save.wins++
 recordMatch(cups);coins+=autoPrizes()
 const reward=advancePass()
 persist()
 post('score',{score:save.score}).catch(()=>{})
 return {coins,cups,reward}
}
function skipSpectating(restart){
 if(!running||!watch||players[me].live)return
 running=false
 if(online&&host)post('handoff',{state:state()}).catch(()=>{})
 bankMatch(false)
 home()
 if(restart)start()
}
function finish(w){
 if(!running)return
 running=false;ending=w
 const {coins,cups,reward}=bankMatch(w===me||ally(me,w))
 const champs=players.filter(p=>p.i===w||ally(w,p.i)).map(p=>clean(p.n)).join(' · ')
 result='<section class=spotlight><h3>'+(won?L('VICTORY!','ניצחון!'):L('Game over','המשחק נגמר'))+'</h3><div class=podium><canvas id=celebrate width=260 height=170></canvas></div><b>🏆 '+champs+'</b></section><section class=score><strong>'+placementText(players[me],won,cups)+'</strong><div>+'+coins+icon('coin')+' · '+tier()+' · 🔥 '+save.streak+'</div>'
 result+='<small dir="ltr">BOMB PASS · '+(reward?passLabel(reward):save.passGames>=90?'30/30 ✓':save.passGames%3+'/3')+'</small></section>'
 lastRoom=online
 slowTill=now+1.25
 setTimeout(()=>{if(ending===w&&!running)showResult()},1300)
 Platform.haptic(won?'success':'medium')
 music.playbackRate=1;sound(won?440:210,.6,won?1320:80);if(online&&host)sendEnd();online=false
}
function home(){if(party){save.mode='solo';save.duo=false;party=false}practice=false;$('again').hidden=true;watch=false;me=0;host=false;online=false;room='';ending=null;running=false;resetScene();closePanel();$('menu').hidden=false;$('hud').hidden=true;menu();music.pause()}
function pauseGame(){if(!running)return;if(paused)return closePanel();resetInput();paused=!online;panel(online?L('Match is live','משחק פעיל'):L('Paused','הפסקה'),btn(L('Resume','להמשיך'),'closePanel()','gold')+(!online?btn(L('Restart','להתחיל מחדש'),watch?'skipSpectating(true)':'start()'):'')+btn(L('Exit','יציאה'),watch?'skipSpectating(false)':'home()'),false)}
$('pause').onclick=pauseGame
let v3=new T.Vector3(),ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0)
function projectPoint(x,y,z){v3.set(x,y,z).project(cam);return [(v3.x+1)*viewW/2,(1-v3.y)*viewH/2]}
function placeBomb(o,p,f){
 o.visible=p.live&&((!!f&&!(f.wind>0))||visibleToMe(p))
 o.userData.inFlight=!!f&&!(f.wind>0)
 if(o.userData.inFlight){
  o.position.set(f.x,1.34,f.z);o.rotation.set(0,0,0)
 }else{
  const actor=actors[p.i].o
  actor.localToWorld(o.position.copy(actor.userData.pose?.ball||gripCenter))
  o.rotation.set(-.38,0,.42)
 }
 o.scale.setScalar((f?1.58:1.42)+.055*sin(now*15))
}
function label(tag,x,y,z){let [u,v]=projectPoint(x,y,z);tag.style.left=u+'px';tag.style.top=v+'px'}
let sideways=false,viewW=0,viewH=0,moveId=null
const stick=$('move')
function clearStick(){
 const old=moveId;moveId=null
 if(old!==null&&stick.hasPointerCapture(old))stick.releasePointerCapture(old)
 stick.firstChild.style.transform='';joy=[0,0]
}
function resetInput(){clearStick()}
function gamePoint(e){
 return sideways?[e.clientY,viewH-e.clientX]:[e.clientX,e.clientY]
}
function target(x,y){
 const p=players[me]
 ray.setFromCamera({x:2*x/viewW-1,y:1-2*y/viewH},cam)
 if(ray.ray.intersectPlane(plane,v3))aim=[v3.x-p.x,v3.z-p.z]
}
function action(i){if(countIn>0||!running||!$('modal').hidden)return;let p=players[me],u=input();if(online&&!host)flags[i]=1;else if(i===7)skill(p,live());else if(i===4)dash(p,u[0],u[1]);else toss(p,...aim)}
gl.domElement.tabIndex=-1
gl.domElement.style.outline='none'
function focusGame(){if(running&&$('modal').hidden)gl.domElement.focus({preventScroll:true})}
function inactive(){resetInput();if(running&&!online&&!paused)pauseGame()}
onblur=inactive
document.addEventListener('visibilitychange',()=>{if(document.hidden)inactive()})
gl.domElement.onpointerdown=e=>{
 if(e.button>0||countIn>0||!running||!$('modal').hidden||watch)return
 focusGame();let [x,y]=gamePoint(e)
 let best=Math.min(44,Math.max(22,viewW*.06)),found=false
 for(let b of live()){
 if(b.i===me||ally(me,b.i)||!visibleToMe(b))continue
 let [u,v]=projectPoint(b.x,(b.air?3*sin(PI*b.air/b.arc):0)+1.4,b.z-.96),d=H(x-u,y-v)
 if(d<best){best=d;found=true;aim=[b.x-players[me].x,b.z-players[me].z]}
 }
 if(!found)target(x,y)
 action(5)
}
function drag(e){
 if(e.pointerId!==moveId)return
 const r=stick.getBoundingClientRect(),dx=e.clientX-r.x-r.width/2,dy=e.clientY-r.y-r.height/2
 let x=sideways?dy:dx,z=sideways?-dx:dy,d=Math.max(H(x,z),r.width*.34)
 x/=d;z/=d;if(H(x,z)<.13)x=z=0
 stick.firstChild.style.transform='translate('+x*60+'%,'+z*60+'%)';joy=[x,z]
}
stick.onpointerdown=e=>{if(moveId!==null||e.button>0)return;moveId=e.pointerId;stick.setPointerCapture(moveId);drag(e)}
stick.onpointermove=drag
stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(e.pointerId===moveId)clearStick()}
$('dash').onpointerdown=e=>{if(!e.button)action(4)}
let powerPress=-Infinity
function usePower(){
 if(!running||watch||!$('modal').hidden)return
 const p=players[me]
 if(countIn>0)return
 if(p.freeze>0)return announce(L('Frozen','קפאת לרגע'))
 if(p.skill>0)return announce(L('Charging','בטעינה')+' · '+Math.ceil(p.skill))
 if(p.ch===3&&carrying(me)>=0)return announce(L('Pass first','קודם מסרו את הפצצה'))
 action(7)
}
$('skillButton').onpointerdown=e=>{
 if(e.pointerType!=='touch'&&e.pointerType!=='pen')return
 powerPress=e.timeStamp;e.preventDefault?.();usePower()
}
$('skillButton').onclick=e=>{if(e.timeStamp-powerPress>550)usePower()}
function updatePower(p){
 let b=$('skillButton'),t=Math.ceil(p.skill||0),name=skills()[p.ch],label=$('powerLabel')
 b.classList.toggle('cooling',t>0)
 let value=t?String(t):''
 if(label.textContent!==value)label.textContent=value
 let text=name+(t?' · '+t+' '+L('seconds','שניות'):'')
 if(b.title!==text){b.title=text;b.setAttribute('aria-label',text)}
 b.style.setProperty('--fill',(100-Math.round((p.skill||0)*10))+'%')
}
// Lay out the same landscape interface when orientation locking is unavailable.
const layoutCSS=$('layoutCSS'),normalCSS=layoutCSS.textContent
const sidewaysCSS=normalCSS
 .replace(/(\d)(d?v)(w|h)\b/g,(_,n,u,k)=>n+u+(k==='w'?'h':'w'))
 .replace(/@media[^{]+/g,m=>m.replace('orientation:landscape','orientation:portrait')
  .replace(/(min|max)-(width|height)/g,(_,mode,k)=>mode+'-'+(k==='width'?'height':'width'))
  .replace(/(min|max)-aspect-ratio:\s*(\d+)\/(\d+)/g,(_,mode,n,d)=>(mode==='min'?'max':'min')+'-aspect-ratio:'+d+'/'+n))
 .replace(/safe-area-inset-(left|right|top|bottom)/g,(_,k)=>'safe-area-inset-'+({left:'top',right:'bottom',top:'right',bottom:'left'})[k])
async function lockWide(){
 try{await window.screen.orientation.lock('landscape')}catch{}
}
if(phoneClient(navigator)){
 lockWide()
 // Standard mobile tabs require an activated gesture. Installed apps already start fullscreen.
 if(navigator.userActivation?.isActive)enterGameDisplay()
 document.addEventListener('pointerup',enterGameDisplay,{capture:true,once:true})
}
document.addEventListener('fullscreenchange',()=>{if(document.fullscreenElement)lockWide();requestAnimationFrame(resize)})
function resize(){
 const turn=(phoneClient(navigator)||navigator.maxTouchPoints>0)&&innerHeight>innerWidth
 const w=turn?innerHeight:innerWidth,h=turn?innerWidth:innerHeight
 if(!w||!h||w===viewW&&h===viewH&&turn===sideways)return
 clearStick();viewW=w;viewH=h
 if(turn!==sideways){
  sideways=turn
  layoutCSS.textContent=turn?sidewaysCSS:normalCSS
 }
 const style=document.body.style
 style.width=w+'px';style.height=h+'px';style.transformOrigin='0 0'
 style.transform=turn?'translateX('+h+'px) rotate(90deg)':'none'
 gl.setPixelRatio(Math.min(devicePixelRatio,1.75,Math.sqrt(3200000/(w*h))))
 gl.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()
}
onresize=resize;window.visualViewport?.addEventListener('resize',resize);resize()
function render(dt){
 let match=running||ending!==null
 stage.visible=deck.visible=hero.visible=bigShadow.visible=!match
 world.visible=ground.visible=bomb.visible=match;marker.visible=false
 if(!match){
 cam.near=.1;cam.far=200;cam.zoom=1;if(cam.view?.enabled)cam.clearViewOffset();scene.fog.density=.020;let tall=cam.aspect<1,dist=tall?Math.max(11.5,5.9/cam.aspect):10.1
 cam.position.set(0,3.45,dist);cam.lookAt(0,tall?1.26:1.45,0)
 hero.scale.setScalar(1.18);hero.rotation.y=spinAngle+.31+(draggingHero?0:.22*sin(now*1.4));hero.position.y=-.015+.035*sin(now*3)
 animate(hero,now,0)
 }else{
 shake=Math.max(0,shake-dt);let span=Math.max(radius+.28,6.25),dist=span*Math.max(2.84,3.02/cam.aspect),p=players[me]
 let shift=cam.aspect<.94?Math.min(.078,(.94-cam.aspect)*.26):0
 let track=p.live?p:players[holder],ease=countIn>0?1:1-Math.exp(-dt*7),zoom=cam.aspect<.85?Math.min(2.95,Math.max(1,radius/15)):Math.max(1,span/20)
 // Tall screens push the camera beyond 200 units. Keep the entire arena
 // within the depth range and retain precision for its thin floor markings.
 cam.near=dist*.08;cam.far=dist*2.5
 zoom*=Math.min(1.85,Math.sqrt(radius/edgeRadius()))
 // Keep the opening view independent of arena radius. Ease the extra
 // close-up out as the walls approach, before fitting both finalists.
 if(cam.aspect>=1)zoom*=1+.24*Math.min(1,Math.max(0,(edgeRadius()-14)/18))

 const finalists=cam.aspect>=1?players.filter(b=>b.live):[]
 const rival=finalists.length===2&&finalists.find(b=>b!==track&&visibleToMe(b))
 if(rival){
  const dx=Math.abs(rival.x-track.x),dz=Math.abs(rival.z-track.z)
  zoom=Math.min(zoom*1.22,span*1.39/(dz*.84+6.6),span*cam.aspect*1.55/(dx+4))
  ease=1-Math.exp(-dt*12)
  if(countIn>0)ease=1
 }
 else if(cam.aspect>=1)zoom*=1+(.25+.23*Math.min(1,Math.max(0,(edgeRadius()-10)/22)))*Math.min(1,420/viewH)
 zoom*=1.15
 cam.zoom=zoom
 cam.position.set(0,dist*.819,dist*.574);cam.lookAt(0,.35,cam.aspect<1?0:radius*.13);cam.updateMatrixWorld();cam.clearViewOffset()
 // Bias the framing toward a visible duel opponent, without tracking hidden players.
 let ndc=v3.set(rival?(track.x+rival.x)/2:track.x,0,rival?(track.z+rival.z)/2:track.z).project(cam)
 followX+=(ndc.x*.5*(rival?1:1-.5/zoom)-followX)*ease;followY+=(-ndc.y*.5*(rival?1:1-.5/zoom)-(rival?.089:cam.aspect>=1?.085:0)-followY)*ease
 cam.setViewOffset(viewW,viewH,viewW*followX,viewH*(shift+followY),viewW,viewH)
 cam.position.set(shake*(R()-.5),dist*.819,dist*.574);cam.lookAt(0,.35,cam.aspect<1?0:radius*.13);cam.updateMatrixWorld()
 scene.fog.density=.44/dist;ground.scale.set(radius/10,1,radius/10)
 let h=players[holder]
 marker.scale.setScalar(1.07);marker.visible=p.live;marker.position.set(p.x,.059,p.z)
 for(let b of players){
 let {o,s,a,tag}=actors[b.i],show=visibleToMe(b);o.visible=s.visible=show;a.visible=show&&(b.shield>0||ally(me,b.i)&&me!==b.i);tag.hidden=!show
 if(!show)continue
 let sc=(b.hide?.87:b.dash?.96:1.04)*(finalists.length===2?1.15:1)
 o.scale.setScalar(sc);o.position.set(b.x,(b.air?3*sin(PI*b.air/b.arc):0)+.053+Math.abs(sin(o.userData.stride||0))*.085*(b.freeze?0:b.walk),b.z);faceTravel(o,b,dt)
 s.scale.set(.91,.012,.91);a.scale.setScalar(1.04);s.position.set(b.x+.12,.043,b.z+.11);a.position.set(b.x,.13,b.z)
 let has=carrying(b.i)>=0
 const shot=b.i===holder?flight:second?.flight
 const holding=has&&(!shot||shot.wind>0)
 passArms(o,b,holding)
 label(tag,b.x,o.position.y+2.18*sc,b.z-2.68*sc)
 tag.hidden=(viewW<600||viewH<510)&&!has&&b.i!==me&&!ally(me,b.i)&&!b.shield&&!b.speed;tag.textContent=(has?(b.i===holder?'💣 ':'➤ '):'')+(b.i===me?save.name:b.n)+(b.freeze?' ❄':b.slow?' ↓':b.shield?' ◆':b.speed?' ⚡':b.hide?' ◌':'');tag.classList.toggle('bombTag',has&&b.i===holder);tag.style.color=has?'#ffca25':b.i===me?'#42ffab':ally(me,b.i)?'#68ecff':'white'
 }
 placeBomb(bomb,h,flight)
 for(let q of items){q.o.position.set(q.x,.08+.07*sin(now*4),q.z);q.o.rotation.y=now;label(q.tag,q.x,.81,q.z)}
 for(let f of [...fx]){f.y-=dt*21;f.o.position.addScaledVector(v3.set(f.x,f.y,f.z),dt);f.o.rotation.x+=dt*8;f.t-=dt;if(f.t<0){scene.remove(f.o);fx.splice(fx.indexOf(f),1)}}
 $('clock').textContent=(second?'💣➤ ':'💣 ')+Math.max(0,clock).toFixed(1);$('clock').style.color=clock<4?'#ff5964':'white';$('left').textContent='♟ '+live().length+(save.mode==='duel'?'/2':'/12')
 $('notice').hidden=now>toast;$('pads').hidden=watch

 let again=$('again')
 if(running&&watch&&again.hidden){
 resetInput();again.hidden=false
 again.innerHTML='<span class=pill>'+placementText(p,false,payout(p,false))+'</span>'+btn(online?L('Play vs bots','משחק מול בוטים'):L('PLAY AGAIN','לשחק שוב'),'skipSpectating(true)','gold')+btn(L('Menu','תפריט'),'skipSpectating(false)')
 }else if(!watch||!running)again.hidden=true
 $('hint').hidden=watch
 $('emojiBtn').hidden=watch;$('skillButton').hidden=watch||countIn>0
 updatePower(p)
 $('dash').classList.toggle('cooling',p.cd>0)
 $('move').dataset.caption=L('MOVE','תנועה');$('dash').dataset.caption=L('DASH','זינוק')
 $('dash').textContent=p.cd?p.cd.toFixed(1):'⚡'
 $('hint').classList.toggle('closing',wallR>wallGoal)
 $('hint').textContent=wallR>wallGoal?L('⚠ Walls closing!','⚠ הקירות נסגרים!'):watch?L('Spectating','צפייה'):carrying(me)>=0?(holder===me?'💣 ':elementName(1)+' · ')+L('Tap a rival to throw','געו ביריב לזריקה'):p.orb!=null?elementName(p.orb)+' · '+L('Tap a rival','געו ביריב'):L('Dodge the bomb','התחמקו מהפצצה')
 }
 showExtras(match);gl.render(scene,cam);drawXL(match);podium()
}
function loop(t){
 now=t*.001;let dt=Math.min(.28,now-last);last=now
 if(running&&!paused&&(!online||host)){let n=Math.ceil(dt*65);for(let i=0;i<n&&running;i++)tick(dt/n)}
 render(now<slowTill?dt*.26:dt);requestAnimationFrame(loop)
}
bootRush()
let flags={},members=[],busy=false,seq=0,lastSeq={},session=crypto.randomUUID(),seen=0
async function post(op,data={}){
 if(!SERVER)throw Error('Offline')
 let {name,secret,ch,skin,il}=save
 let r=await fetch(SERVER+'/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,name,secret,ch,skin,il,room,session,...data})})
 if(!r.ok)throw Error('Offline');let v=await r.json();if(v.error)throw Error(v.error);return v
}
function records(){
 const rows=[[L('Trophies','גביעים'),save.trophies],[L('Season score','ניקוד העונה'),save.score],[L('Matches','משחקים'),save.matches],[L('Wins','ניצחונות'),save.wins],[L('Win rate','אחוז ניצחונות'),save.matches?Math.round(save.wins/save.matches*100)+'%':'–'],[L('Win streak','רצף ניצחונות'),save.streak],[L('Best streak','שיא רצף'),save.bestStreak??save.streak],[L('Bomb passes','מסירות'),save.passes]]
 panel(L('My records','השיאים שלי'),'<p><b>'+tier()+'</b></p><div class="records">'+rows.map(([k,v])=>'<div><b>'+v+'</b><small>'+k+'</small></div>').join('')+'</div>')
}
async function ranks(il=false){
 if(!SERVER)return records()
 panel(L('Season','עונה')+' '+day().slice(0,7),'<div class="row">'+btn(L('Global','עולמי'),'ranks(false)',il?'':'gold')+btn(L('Israel','ישראל'),'ranks(true)',il?'gold':'')+'</div><p id="board">…</p>')
 try{let data=await post('ranks',{il});if($('board'))$('board').innerHTML=data.map((u,i)=>'#'+(i+1)+'　'+clean(u.name)+'　'+Number(u.score)+icon('trophy')).join('<br>')||L('Finish a match to join','השלימו משחק כדי להצטרף')}
 catch{if($('board'))$('board').textContent=L('Offline · Your score ','ללא חיבור · הניקוד שלך ')+(save.score||0)}
}
async function connect(create,squad=false,direct=''){
 invited.clear()
 audio();room=create?crypto.randomUUID().slice(0,8).toUpperCase():direct||clean($('code').value).toUpperCase()
 if(room.length!==8)return panel(L('Enter an 8-digit code','יש להזין 8 תווים'),btn(L('Rooms','חדרים'),'social()'))
 host=create;remote={};lastSeq={};flags={};session=crypto.randomUUID()
 try{
 let d=await post(create?'create':'join',{rank:fighterRank(save.ch),limit:squad?3:save.mode==='duel'?2:12});party=d.party;members=d.members;me=d.me
 roomPanel()
 lobby();return true
 }catch{failure()}
}
function failure(){home();panel(L('Room unavailable','החדר לא זמין'),L('Check the code and connection, or start a bot match.','בדקו את הקוד והחיבור או התחילו משחק מול בוטים.'))}
async function lobby(){
 let code=room;if(!room||running)return
 try{let d=await post('lobby');if(code!==room||running)return;members=d.members;me=d.me;showParty()
 if(d.state&&!host){online=true;save.map=d.state.map;save.duo=d.state.duo;save.mode=d.state.mode||'solo';start(members);apply(d.state);seen=now;return}
 setTimeout(()=>{if(room===code)lobby()},650)
 }catch{if(room===code&&!running)failure()}
}
async function launch(){try{if(running||!host)return
 const code=room,d=await post('launch')
 if(code!==room||running)return
 members=d.members;me=d.me
 if(d.party){save.mode=partyMode(members.length);save.duo=members.length===2}
 online=true;seen=now;start(members)}catch{failure()}}
function state(){return {supply,wallR,wallGoal,wallDelay,countIn,train,chaosFactor,players,clock,holder,radius,flight,ending,elapsed,second,zones,wait,rainAt,mode:save.mode,map:save.map,duo:save.duo,items:items.map(({x,z,k})=>({x,z,k}))}}
function apply(s){
 if(s.elapsed<elapsed&&elapsed>0)return
 ;({countIn,train,chaosFactor}=s)
 if(s.supply)supply=s.supply
 if(s.wallGoal<wallGoal){shake=.4;sound(145,.5,24,'sawtooth');let b=players.find(p=>p.live&&!s.players[p.i].live);if(b)burst(b.x,b.z,gold,35)}
 if(holder!==s.holder)sound(290,.1,780)
 ;({players,clock,holder,radius,flight,elapsed,second,zones }=s)
 ;({wallR=radius,wallGoal=radius,wallDelay=0}=s);trimArena();watch=!players[me].live
 for(let p of players)p.n=clean(p.n)
 if(JSON.stringify(s.items)!==JSON.stringify(items.map(({x,z,k})=>({x,z,k})))){for(let q of items){scene.remove(q.o);q.tag.remove()}items=[];s.items.forEach(pickup)}
 if(s.ending!==null)finish(s.ending)
}
function sendEnd(){post('frame',{state:state()}).catch(()=>{})}
async function sync(){
 if(!online||busy||!running)return
 busy=true;let code=room
 try{
 let u=[...input(),flags[4]||0,flags[5]||0,++seq,flags[7]||0,flags[8]||0];flags={}
 let d=host?await post('frame',{state:state()}):await post('input',{u})
 if(!online||code!==room)return
 if(host){for(let [i,v] of d.inputs.entries())if(i!==me&&v&&v[6]!==lastSeq[i]){remote[i]=v;lastSeq[i]=v[6]}seen=now}
 else if(d.state&&(d.state.elapsed>elapsed||d.takeover||d.state.countIn<countIn||d.state.ending!==null)){
 seen=now;apply(d.state)
 if(d.takeover&&running){host=true;wait=d.state.wait??0;rainAt=d.state.rainAt??elapsed+2;remote={};lastSeq={}}
 }
 }catch{}finally{busy=false;if(online&&now-seen>12)failure()}
}
setInterval(sync,100)
// An optional host adapter can resolve rewarded() with true after completed viewing.
let adActive=false
async function replay(){
 if(adActive)return
 if(save.matches%4===0&&window.rushAds?.interstitial&&!running){
 adActive=true;try{await window.rushAds.interstitial()}catch{}finally{adActive=false}
 }
 home();start()
}
