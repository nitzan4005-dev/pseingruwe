function skills(){return save.he?['שאגה','טורבו','שיגור','היעלמות','מגן','הקפאה','שובל ריר','זינוק כפול']:['Roar','Turbo','Teleport','Vanish','Shield','Freeze','Slime trail','Double dash']}
function modeList(){return {
 solo:[L('Solo','יחיד'),L('Last player standing','האחרון שנשאר מנצח')],
 duo:[L('Duo','זוגות'),L('Six pairs • allies in blue','שישה זוגות • בני הברית בכחול')],
 trio:[L('Trio','שלשות'),L('Four trios • allies in blue','ארבע שלשות • בני הברית בכחול')],
 double:[L('Double Boom','פיצוץ כפול'),L('One knockout bomb and one shockwave share the timer','שעון אחד לשתי פצצות. השחורה מדיחה והכתומה יוצרת גל הדף')],
 crazy:[L('Crazy Bomb','פצצה משוגעת'),L('Random fuse • scales with arena','זמן אקראי לפי גודל הזירה')],
 team:[L('Team Rush','קרב קבוצות'),L('6 vs 6 • allies in blue','שש מול שש • בני הברית בכחול')],
 rain:[L('Bomb Rain','גשם פצצות'),L('Avoid red zones or get stunned','התרחקו מהסימונים האדומים כדי לא להיתקע בפיצוץ')],
 duel:[L('1 VS 1','אחד על אחד'),SERVER?L('5 seconds • bot or private room','5 שניות • נגד בוט או בחדר פרטי'):L('5 seconds • against a bot','5 שניות • נגד בוט')]
}}
function setMode(m){save.mode=m;save.duo=m==='duo';menu();modes()}
function modes(){
 let all=modeList()
 panel(L('Game modes','מצבי משחק'),'<div class="modeGrid"><div class="choices">'+Object.keys(all).map(k=>btn(all[k][0],"setMode('"+k+"')",k===save.mode?'gold':'')).join('')+'</div><p>'+all[save.mode][1]+'</p><div class="modeTools">'+btn(L('Map guide','מדריך המפות'),'pickMap()')+btn(L('Bots · ','בוטים · ')+levelText(),'save.level=(save.level+1)%3;persist();modes()')+btn(L('Free practice','אימון חופשי'),'training()')+(SERVER?btn(L('Private room','חדר פרטי'),'social()'):'')+btn(L('Play','לשחק'),'closePanel();document.getElementById(\'play\').click()','gold')+btn(L('Back','חזרה'),'closePanel()')+'</div></div>',false)
 $('panel').scrollTop=0
}
const mapIcons=['🌋','❄️','🌃','🏝️','🪐']
function mapTitle(i){return L(maps[i],['אי הלבה','ממלכת הקרח','עיר הניאון','חוף הפיראטים','תחנת החלל'][i])}
function mapTip(i){return L(['Basalt towers • Harmless lava','Ice patches boost speed','Watch for the express train','Soft sand slows you down','Three pairs of linked portals'][i],['מגדלי בזלת ולבה שלא מזיקה','משטחי קרח נותנים תאוצה','זהירות מהרכבת המהירה','חול עמוק מאט את התנועה','שלושה זוגות של שערי שיגור'][i])}
function pickMap(){
 panel(L('Map draw','הגרלת מפה'),'<p>'+L('Five maps in random order. The host draws for the whole room.','חמש מפות בסדר אקראי. בחדר פרטי המארח מגריל לכולם.')+'</p>'+maps.map((n,i)=>'<p><b>'+mapIcons[i]+' '+mapTitle(i)+'</b><br>'+mapTip(i)+'</p>').join('')+btn(L('Back','חזרה'),'modes()'),false)
}
function tier(){
 let levels=milestones,i=levels.filter(v=>v<=save.trophies).length-1
 return (save.he?['ארד','כסף','זהב','יהלום','מאסטר','אלוף עולמי']:['Bronze','Silver','Gold','Diamond','Master','World champion'])[i]+(i===5?'':' · '+save.trophies+'/'+levels[i+1])
}
function seasonCheck(){
 passSeason()
 let date=new Date(),key=day().slice(0,7)
 if(save.season!==key){save.season=key;save.score=0;save.seasonPrize=false}
 const week=Math.floor((date.getTime()/86400000+3)/7)
 if(save.week!==week){save.week=week;save.weekCount=0;save.weekPrize=false}
 save.mode??=save.duo?'duo':'solo';save.streak??=0;save.boxes??=0
}
function recordMatch(cups){
 seasonCheck();save.score=Math.max(0,save.score+cups);save.weekCount++;save.streak=won?save.streak+1:0;save.bestStreak=Math.max(save.bestStreak??0,save.streak)
 if(won||save.matches%3===0)save.boxes++
 const peak=save.peak??(save.trophies-cups)
 save.boxes+=milestones.filter(n=>n>peak&&n<=save.trophies).length
 save.peak=Math.max(peak,save.trophies)
}
function autoPrizes(){
 let coins=0
 if(!save.claim){save.claim=true;coins+=25}
 if(save.today>=3&&!save.bonus){save.bonus=true;coins+=50}
 if(save.weekCount>=7&&!save.weekPrize){save.weekPrize=true;save.boxes+=2}
 if(save.score>=100&&!save.seasonPrize){save.seasonPrize=true;save.boxes+=3}
 save.coins+=coins
 return coins
}
function chest(){
 if(save.boxes<1)return panel(L('Prizes','פרסים'),L('No chests yet. Keep playing to earn more.','אין כרגע תיבות לפתיחה. אפשר להמשיך לשחק ולצבור פרסים.'))
 save.boxes--
 let amount=30+Math.floor(R()*6)*10;save.coins+=amount
 menu();sound(290,.48,1170);panel(L('Treasure!','האוצר שלך'),'<div class="treasure">🎁</div>+'+amount+icon('coin'))
}
function price(i){return [0,100,100,100,250,500][i]}
function guideText(){
 return '<p>'+L('Only the black bomb eliminates. Every 4 seconds a random player gets a single-use power bomb. Tap a rival to throw. The timed bomb goes first.','רק הפצצה השחורה מדיחה. בכל 4 שניות שחקן אקראי מקבל פצצת כוח חד־פעמית. געו ביריב לזריקה. אם יש לכם גם פצצה עם שעון, היא נזרקת קודם.')+'</p><p>'+L('❄ Freeze · ➤ Push · 🧲 Pull · ☣ Slow · ⚡ Delay dash and power. Dodge or shield to avoid a hit.','❄ הקפאה · ➤ הדיפה · 🧲 משיכה · ☣ האטה · ⚡ עיכוב זינוק וכוח מיוחד. אפשר להתחמק בזינוק או להתגונן במגן.')+'</p>'+'<p>'+L('Bushes hide you and your bomb from opponents and their radar. Watch for the train in Neon City! Portals of the same color connect. After each blast the walls push everyone inward and the next fuse gets shorter.','שיחים מסתירים אתכם ואת הפצצה מהיריבים גם במפה הקטנה. בעיר הניאון היזהרו מהרכבת! שערים באותו צבע מחוברים. אחרי כל פיצוץ הקירות דוחפים את כולם פנימה והזמן לפצצה הבאה מתקצר.')+'</p>'+'<p>'+L('Tap the winged star for your power. Dash into a bomb at the last moment to return it. Cyan pads launch you across the arena.','לחצו על כוכב הכנפיים להפעלת הכוח. זנקו מול הפצצה ברגע האחרון להחזרה. העיגולים בטורקיז מקפיצים לצד השני.')+'</p>'+'<hr>'
}
const twin=bombModel(),pool=[],terrainPieces=group(),tracks=group()
let stageKey='',winnerSprite=null,winKey='',beat=-1
function decorations(){
 let key=[save.map,radius,rocks.length,pads.length].join('_')
 if(key===stageKey)return
 stageKey=key;clearGeo(terrainPieces)
 let [edge,floor,sea,glow,rock]=palettes[save.map]
 for(let q of rocks){
 const {x,z,r}=q
 cyl(terrainPieces,edge,x+.2,.031,z+.16,1.15*r,.02,12)
 if(save.map===1){
  cyl(terrainPieces,edge,x,.4,z,r,.8,6)
  for(let j=-1;j<=1;j++)cyl(terrainPieces,j?0x65ddff:0xe7ffff,x+j*r*.53,1.1,z,r*.49,j?1.8:3,5,.08)
  continue
 }
 if(save.map===3){
  box(terrainPieces,0xbb642d,x,.87,z,r*1.56,1.74,r*1.56)
  for(let h of [.18,1.58])box(terrainPieces,rock,x,h,z,r*1.61,.23,r*1.61)
  for(let sign of [-1,1])box(terrainPieces,0xffbf61,x,1.77,z,r*1.95,.1,.24).rotation.y=sign*.785
  continue
 }
 if(save.map===4){
  cyl(terrainPieces,rock,x,.65,z,r,1.3,8)
  cyl(terrainPieces,white,x,1.28,z,r*.92,.18,8)
  ball(terrainPieces,0x878dff,x,1.3,z,r*.74,1.11,r*.74)
  for(let k=0;k<8;k++){let a=k*PI/4;box(terrainPieces,glow,x+r*cos(a),.74,z+r*sin(a),.1,.68,.24).rotation.y=-a}
  continue
 }
 if(save.map===2){
  cyl(terrainPieces,rock,x,.85,z,r,1.7,12)
  for(let h of [.24,1.41])cyl(terrainPieces,glow,x,h,z,r*1.02,.14,12)
  cyl(terrainPieces,save.map===4?white:0xff48ca,x,1.78,z,r*.81,.17,12)
  cyl(terrainPieces,edge,x,1.9,z,r*.59,.15,12)
  continue
 }
 cyl(terrainPieces,rock,x,.68,z,r,1.36,8,.88)
 cyl(terrainPieces,glow,x,1.26,z,r*.93,.13,8)
 cyl(terrainPieces,edge,x,1.46,z,r*.98,.32,8)
 for(let i=0;i<5;i++){let a=i*tau/5;box(terrainPieces,rock,x+cos(a)*r*.67,1.72,z+sin(a)*r*.67,r*.45,.24,r*.36).rotation.y=-a}
 }
 for(let q of pads){
 cyl(terrainPieces,0x183657,q.x,.09,q.z,1,.13)
 ring(terrainPieces,0x18fff9,q.x,.19,q.z,.83,.11)
 for(let s of [-1,1])box(terrainPieces,white,q.x,.19,s*.185,.68,.04,.15).rotation.y=s*Math.sign(q.x)*-.62
 }
 if(terrainPieces.children.length)merge(terrainPieces)
}
function showExtras(match){
 world.scale.setScalar(match?Math.max(1,radius/15):1);world.position.y=match?(world.scale.y-1)*1.32:0;terrainPieces.visible=match;tracks.visible=match;twin.visible=false
 if(!match){music.playbackRate=1;return}
 decorations()
 let danger=clock<=5&&running&&!paused,blink=danger&&sin(now*21)>0
 $('clock').classList.toggle('danger',danger)
 music.playbackRate=danger?1.16:1
 if(danger&&Math.floor(clock*2)!==beat){beat=Math.floor(clock*2);sound(95,.12,52)}
 for(let o of [twin,bomb]){o.material=flashMat(blink)}
 if(second&&players[second.holder].live){
 let p=players[second.holder],f=second.flight
 placeBomb(twin,p,f)
 }
 let i=0
 for(let q of zones){
 let m=pool[i]
 if(!m){
 let g=group(tracks),circle=ring(g,white,0,.1,0,1,.048),fill=cyl(g,white,0,.072,0,1,.03),drop=bombModel();g.add(drop)
 fill.material=new T.MeshBasicMaterial({transparent:true,opacity:.3,depthWrite:false})
 circle.material=new T.MeshBasicMaterial()
 m=pool[i]={g,circle,fill,drop}
 }
 i++;m.g.visible=true;m.g.position.set(q.x,0,q.z)
 let c=q.k==='ice'?0x40eaff:q.k==='goo'?0x81ff07:0xff1d35
 m.circle.material.color.setHex(c);m.fill.material.color.setHex(c)
 m.circle.scale.setScalar(q.r);m.fill.scale.set(q.r,.03,q.r)
 m.drop.visible=q.k==='rain';m.drop.position.y=.4+q.t*4
 }
 for(;i<pool.length;i++)pool[i].g.visible=false
}
let bright
function flashMat(on){
 if(!on)return mats.v
 if(!bright){bright=mats.v.clone();bright.emissive.setHex(0xff3700)}
 return bright
}
function podium(){
 const c=$('celebrate');if(!c||ending===null)return
 let b=players[won?me:ending],key=b.ch+'-'+b.skin
 if(key!==winKey||!winnerSprite){winKey=key;winnerSprite=software().sprite(model(b.ch,b.skin,true),key,320)}
 let x=c.getContext('2d');x.clearRect(0,0,260,170)
 for(let i=0;i<54;i++){x.fillStyle=['#ffcf20','#ff7397','#51fddd'][i%3];x.fillRect(i*51%260+sin(now*4+i)*9,(now*65+i*37)%166,2+4*Math.abs(cos(now*5+i)),6)}
 x.fillStyle='#b05513';x.fillRect(66,133,128,25);x.fillStyle='#ffda24'
 for(let y of [157,132]){x.beginPath();x.ellipse(130,y,64,11,0,0,tau);x.fill()}
 x.save();x.translate(130,75-Math.abs(sin(now*5))*13);x.rotate(sin(now*5)*.12);x.drawImage(winnerSprite,-78,-78,156,156);x.restore();celebration(x);if(won&&save.victoryAnim!=null&&save.animations.includes(save.victoryAnim))victoryFX(x,save.victoryAnim,now)
}

function powerInfo(i,rank=0){
 const duration=rank?+abilityTime(i,rank).toFixed(2):[0,3.3,0,3,2.6][i]
 return (save.he?[
 'גל הדף עוקב אחריך במשך שנייה וחצי ודוחף כל יריב שנכנס למעגל פעם אחת.',
 'רץ מהר ב־50% למשך '+duration+' שניות. שימושי כדי לסגור מרחק לפני מסירה.',
 'משתגר קדימה בכיוון התנועה האחרון. אפשר לעבור כך לצד השני של סלע.',
 'נעלם מהיריבים ל־'+duration+' שניות. אם הפצצה אצלך צריך למסור אותה קודם.',
 'המגן מונע קבלת פצצה למשך '+duration+' שניות. הוא לא עוצר פצצה שכבר אצלך.',
 'יוצר משטח קרח ל־3 שניות. יריב שנכנס אליו קופא ל־0.7 שניות.',
 'משאיר שובל במשך 3.5 שניות. כל שלולית נשארת 2.7 שניות ומאטה יריבים ב־60%. כדאי להפעיל בזמן בריחה.',
 'מזנק פעמיים ברצף בכיוון התנועה. אפשר לשנות כיוון בין הזינוקים.'
 ]:[
 'A shockwave follows you for 1.5 seconds, pushing each nearby rival away once.',
 'Run 50% faster for '+duration+' seconds to catch up before a throw.',
 'Blink forward in your last movement direction, even across a rock.',
 'Disappear for '+duration+' seconds. Pass the bomb first if you have it.',
 'Block incoming bombs for '+duration+' seconds. Your own fuse keeps burning.',
 'Create an ice patch for 3 seconds. Rivals freeze for 0.7 seconds.',
 'Leave slime for 3.5 seconds. Each puddle lasts 2.7 seconds and slows rivals by 60%. Use it during a chase.',
 'Dash twice in a row. Change direction between dashes.'
 ])[i]
}
const goals=[0,10,25,50,90,150,230,350]
function owned(i){return i===0||!!(goals[i]<=save.trophies&&save.unveiled?.includes(i))}
function readyFor(i){return goals[i]<=save.trophies&&!owned(i)}
function nextHero(){return goals.findIndex((_,i)=>!owned(i))}
function fighter(i){
 const ownedNow=owned(i),ready=readyFor(i),cost=goals[i]
 let action=ownedNow?btn(L('Choose ','בחירה ב־')+names[i],'save.ch='+i+';menu();closePanel()','gold'):ready?btn('✦ '+L('Reveal ','פתיחת ')+names[i]+' ✦','reveal('+i+')','gold'):('<b>'+L('Earn ','עוד ')+(cost-save.trophies)+L(' more trophies',' גביעים לפתיחה')+'</b><div class="progress"><div style="width:'+100*save.trophies/cost+'%"></div></div>')
 panel(L('Trophy road','מסלול הגביעים')+' · '+save.trophies+' 🏆','<div class="choices roster">'+names.map((n,j)=>btn('<span>'+n+'</span><small>'+(owned(j)?'✓':readyFor(j)?L('Reveal!','לפתיחה!'):goals[j]+' 🏆')+'</small>','fighter('+j+')',i===j?'gold':readyFor(j)?'earned':'')).join('')+'</div><h3>'+names[i]+'</h3><div class="heroAction">'+action+'</div><small>'+L('Unlocking costs no trophies.','פתיחת דמות לא מורידה גביעים.')+'</small>')
}
function reveal(i){
 if(running||!readyFor(i))return
 const portrait=software().sprite(model(i,0,true),'unlock'+i,384)
 save.unveiled??=[];save.unveiled.push(i);save.ch=i;persist()
 const after=ending!==null
 if(!after)menu()
 const stars=Array.from({length:18},(_,k)=>'<i style="--a:'+k*20+'deg;--r:'+(65+k%4*12)+'px">✦</i>').join('')
 panel(L('New fighter!','דמות חדשה!'),'<div class="reveal"><div class="rays"></div>'+stars+'<div id="portrait"></div></div><section class="intro"><h2>'+names[i]+'</h2>'+btn(after?L('Continue','המשך'):L('Play now','לשחק עכשיו'),after?'showResult()':'start()','gold')+(after?'':btn(L('Menu','תפריט'),'closePanel()'))+'</section>',false)
 $('portrait').append(portrait)
 $('panel').scrollTop=0
 sound(180,.45,810)
 setTimeout(()=>{if($('portrait')&&!$('modal').hidden)sound(770,.36,1230)},580)
}
const milestones=[0,50,150,350,700,1200]
const placementCups=[12,9,7,5,4,3,2,1,0,-1,-2,-3]
function payout(p,victory){
 if(save.mode==='duel'&&!victory)return 0
 const delta=placementCups[(victory?1:p.place)-1]??0
 return Math.max(delta,Math.min(0,500-save.trophies))
}
function signedCups(n){return '<bdi dir="ltr" style="color:'+(n<0?'#ff9999':n>0?'#76ffbb':'#fff')+'">'+(n>0?'+':'')+n+' 🏆</bdi>'}
function placementText(p,victory,cups){
 return L('Place ','מקום ')+(victory?1:p.place)+' · '+signedCups(cups)
}
function passReward(t){
 if(t%10===0)return {type:'gems',amount:5}
 if(t%5===0)return {type:'animation',id:(t-5)/10}
 if(t%10===3||t%10===8)return {type:'boxes',amount:t>20?2:1}
 return {type:'coins',amount:25+25*Math.floor(t/10)}
}
function passSeason(){
 const key=day().slice(0,7)
 if(save.passMonth!==key){save.passMonth=key;save.passGames=0;save.passDuplicates=[]}
 save.gems??=0;save.animations??=[];save.passDuplicates??=[]
}
function advancePass(){
 passSeason()
 if(save.passGames>=90)return null
 save.passGames++
 if(save.passGames%3)return null
 const t=save.passGames/3
 let reward=passReward(t)
 if(reward.type==='animation'){
  if(save.animations.includes(reward.id)){
   save.passDuplicates.push(t);reward={type:'coins',amount:100}
  }else{
   save.animations.push(reward.id)
   if(save.victoryAnim==null)save.victoryAnim=reward.id
   return reward
  }
 }
 save[reward.type]+=reward.amount
 return reward
}
function wallet(){return save.gems??0}
function goods(){
 return [[5,'🤩 🤯 🥳'],[10,'👻 👽 🤖'],[15,L('✨ Star shower','✨ גשם כוכבים')],[20,L('🎆 Fireworks','🎆 זיקוקים')]]
}
function storePanel(msg=''){
 bazaar(msg)
}
function order(i,confirmed=false){
 let [cost,title]=goods()[i]
 save.goods??=[]
 if(!save.goods.includes(i)){
 if(wallet()<cost)return storePanel(L('Still needed ','חסרים עוד ')+(cost-wallet())+' 💎')
 if(!confirmed)return panel(title,L('Balance after purchase ','יתרה אחרי קנייה ')+(wallet()-cost)+' 💎'+btn(L('Buy for ','קנייה תמורת ')+cost+' 💎','order('+i+',true)','gold')+btn(L('Back','חזרה'),'storePanel()'),false)
 save.gems-=cost;save.goods.push(i)
 }
 if(i>=2)save.effect=save.effect===i?null:i
 persist();if(typeof menu==='function')menu();storePanel()
}
function celebration(x){
 if(!won||save.effect==null)return
 x.save()
 for(let j=0;j<24;j++){
 let t=(now*.72+j%3/3)%1,a=j*2.4
 x.fillStyle=['#ffee66','#56fbff','#ff90dc'][j%3]
 if(save.effect===2){x.font='16px Arial';x.fillText('★',j*73%250,(now*78+j*43)%180)}
 else x.fillRect([40,130,220][j%3]+Math.cos(a)*t*54,48+Math.sin(a)*t*54+26*t*t,4,4)
 }
 x.restore()
}

function rangeLabel(distance){
 if(distance<24)return L('Short range','טווח קטן')
 if(distance<33)return L('Medium range','טווח בינוני')
 return L('Long range','טווח גדול')
}
function heroInfo(i=save.ch){
 const duel=save.mode==='duel',rank=fighterRank(i),range=throwRange(arenaSize('solo'),i,rank)
 const sec=n=>'<bdi>'+Number(n.toFixed(2))+'</bdi> '+L('s','שנ׳')
 const units=n=>'<bdi>'+Number(n.toFixed(1))+'</bdi> '+L('units','יחידות')
 const stat=(key,val)=>'<div><dt>'+key+'</dt><dd>'+val+'</dd></div>'
 const tile=(key,val)=>'<section><h3>'+key+'</h3><dl>'+val+'</dl></section>'
 const duration=i===7?sec(combat.repeatGap+combat.dash):combat.duration[i]?sec(abilityTime(i,rank)):L('Instant','מיידי')
 const portrait='<span id="fighterFace"></span>'
 const title='<div class="bioHead">'+portrait+'<div><bdi>'+names[i]+'</bdi><small>'+L('Power level ','רמת כוח ')+(rank+1)+'/5</small><small>'+L('Movement','מהירות תנועה')+' · '+units(combat.run)+L('/s',' לשנייה')+'</small></div></div>'
 const skill='<section class="bioSkill"><h3><span aria-hidden="true">✦</span> '+skills()[i]+'</h3><p>'+powerInfo(i,rank)+'</p><dl>'+stat(L('Duration','משך הכוח'),duration)+stat(L('Cooldown','טעינה מחדש'),sec(combat.cool))+'</dl></section>'
 const meter='<div aria-hidden="true" class="reachMeter">'+reach.map((_,n)=>'<i'+(n<reach.filter(v=>v<=range).length?' class="lit"':'')+'></i>').join('')+'</div>'
 const bombStats=tile(icon('bomb')+L('Throw range','טווח זריקה'),stat(L('Compared to others','ביחס לדמויות אחרות'),rangeLabel(range)+(rank?' <bdi>+'+rank*3+'%</bdi>':'')+meter+(duel?'':'<small>'+L('Shortens as walls close in','מתקצר כשהקירות נסגרים')+'</small>')))
 const dashStats=tile('⚡ '+L('Dash','זינוק'),stat(L('Duration','משך'),sec(combat.dash))+stat(L('Cooldown','טעינה'),sec(combat.dashCD)))
 panel(title,'<div id="fighterSheet">'+skill+'<div class="bioStats">'+bombStats+dashStats+'</div></div><div class="bioHint">'+L('Tap outside to close','לסגירה, געו מחוץ לחלון')+'</div>',false)
 $('fighterFace').innerHTML='<img class="heroArt" alt="" src="'+HERO[i]+'">'
 $('panel').scrollTop=0
}
