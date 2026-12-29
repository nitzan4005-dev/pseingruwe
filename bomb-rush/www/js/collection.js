const crests=["M4 18 1 7l9 5L16 2l6 10 9-5-3 11-12 11z","M15 1q2 9-7 13l-1-5Q-4 25 15 30l-2-7 6-8 2 14Q37 21 23 8l-2 5z","M16 1 3 19h10l-2 12 18-21H18l4-9z","M26 2Q4 2 3 16t26 9Q9 19 26 2","M16 1 3 6v11q3 8 13 14 10-6 13-14V6z","M16 0l3 10 10-3-7 9 7 9-10-3-3 10-3-10-10 3 7-9-7-9 10 3z","M16 1Q-9 29 16 31 41 29 16 1","M1 27Q15 16 10 2q16 6 16 21l5 4-15-2z"],paints=["89F93E","FF6546","FFD322","C584FF","FFB574","68E4FF","BCFF23","5BA8FF"]
function insignia(i){
 return '<svg aria-hidden="true" viewBox="-3 -3 38 38"><path d="'+crests[i]+'" fill="#'+paints[i]+'" stroke="#100c35" stroke-width="2" stroke-linejoin="round"/><path d="M12 14L16 10 20 14 16 18Z" fill="white" opacity=".86"/></svg>'
}
// Reuse the game's own meshes for cards and the splash cast.
let painter,spinAngle=0,draggingHero=false,slide=0,lastTab='all',query='',shopX=0,choosingFighter=false
function portraitAt(el,i){
 const image=new Image()
 image.alt='';image.className='heroArt'
 image.onerror=()=>{painter??=software();image.replaceWith(painter.sprite(model(i,0,true),'face'+i,256))}
 image.src=HERO[i]
 el.append(image)
}
function slideControl(el,onMove){
 let start,id,origin,moved=false
 el.style.touchAction='none'
 el.onpointerdown=e=>{
  if(id!=null)return
  id=e.pointerId;start=gamePoint(e)[0];moved=false
  origin=onMove?spinAngle:el.scrollLeft
 }
 el.onpointermove=e=>{
  if(e.pointerId!==id)return
  const dx=gamePoint(e)[0]-start
  if(!moved&&Math.abs(dx)<6)return
  if(!moved)el.setPointerCapture(id)
  moved=true
  if(onMove){draggingHero=true;onMove(origin+dx*7/viewH)}
  else el.scrollLeft=origin-dx
 }
 el.onpointerup=el.onpointercancel=e=>{if(e.pointerId===id){id=null;draggingHero=false}}
 el.addEventListener('click',e=>{if(moved&&e.detail){e.stopImmediatePropagation();e.preventDefault()}},true)
}
function lobbyReady(){
 installSlots()
 $('name').insertAdjacentHTML('afterbegin',insignia(save.ch))
 $('skillButton').querySelector('svg').outerHTML=insignia(save.ch)
 $('menu').style.setProperty('--hero','#'+paints[save.ch])
 spinAngle=0
 slideControl($('heroInfo'),a=>spinAngle=a)
}
function collection(reset=true){
 if(reset){slide=0;lastTab='all';query=''}
 const count=names.filter((_,i)=>owned(i)).length
 const filters=[['all',L('All','הכול')],['owned',L('Mine','שלי')],['fav','♥']]
 panel('',`<div class="vault"><header>${btn('‹ '+L(choosingFighter?'Profile':'Lobby',choosingFighter?'פרופיל':'לובי'),choosingFighter?'playerCard()':'closePanel()')}<b>${L('Fighters','דמויות')} · ${count}/8</b>
 <input type="search" id="lookup" maxlength="18" placeholder="${L('Search','חיפוש')}" aria-label="${L('Search','חיפוש')}">
 ${filters.map(([k,t])=>btn(t,"filterCrew('"+k+"')",k===lastTab?'gold':'')).join('')}</header>
 <div class="rail" id="crew" dir="ltr"></div></div>`,false)
 $('lookup').value=query
 $('lookup').oninput=e=>{query=e.target.value;slide=0;drawCrew()}
 slideControl($('crew'));drawCrew()
}
function filterCrew(k){lastTab=k;slide=0;collection(false)}
function drawCrew(){
 const rail=$('crew'),he=['רקס','בלייז','בולט','שאדו','רוקי','פרוסט','טוקסיק','שארקי']
 const list=names.map((_,i)=>i).filter(i=>(lastTab==='all'||(lastTab==='owned'?owned(i):save.faves?.includes(i)))&&(names[i]+' '+he[i]).toLowerCase().includes(query.trim().toLowerCase()))
 const groups=[
  ['mine',L('My fighters','הדמויות שלי'),list.filter(owned)],
  ['ready',L('Ready to reveal','מוכנות לפתיחה'),list.filter(readyFor)],
  ['locked',L('Locked fighters','דמויות נעולות'),list.filter(i=>!owned(i)&&!readyFor(i))]
 ]
 const lock='<svg aria-hidden="true" viewBox="0 0 24 26"><path d="M6 12V8a6 6 0 0 1 12 0v4" fill="none" stroke="white" stroke-width="4"/><rect x="1" y="10" width="22" height="15" rx="6" fill="white"/><path d="M10 21l.6-3a3 3 0 1 1 3 0l.5 3Z" fill="#162154"/></svg>'
 function card(i){
  const state=owned(i)?(save.ch===i?L('Selected','נבחרה')+' ✓':'✓'):readyFor(i)?'✦ '+L('Reveal','פתיחה'):lock+goals[i]+icon('trophy')
  return `<button class="face ${i===save.ch?'picked':''}" style="--color:#${colors[i].toString(16).padStart(6,'0')}" onclick="inspectCrew(${i})"><span id="face${i}"></span><strong>${insignia(i)} ${names[i]}</strong><small>${state}</small>${save.faves?.includes(i)?'<i>♥</i>':''}</button>`
 }
 rail.innerHTML=groups.filter(([, ,ids])=>ids.length).map(([key,title,ids])=>`<section class="crewGroup ${key}"><h3 dir="auto">${title}</h3><div>${ids.map(card).join('')}</div></section>`).join('')||'<p>'+L('No fighters here yet','אין כאן דמויות כרגע')+'</p>'
 for(const i of list)portraitAt($('face'+i),i)
 rail.scrollLeft=slide
}
function inspectCrew(i){
 if($('crew'))slide=$('crew').scrollLeft
 heroInfo(i)
 $('panel').style.setProperty('--color','#'+colors[i].toString(16).padStart(6,'0'))
 const action=owned(i)?btn(L('Choose','בחירה'),choosingFighter?'chooseFighter('+i+')':'save.ch='+i+';menu();closePanel()','gold'):readyFor(i)?btn('✦ '+L('Reveal','פתיחה'),'reveal('+i+')','gold'):'<b>'+L('Still needed ','חסרים עוד ')+(goals[i]-save.trophies)+' 🏆</b>'
 const price=upgradePrices[fighterRank(i)]
 const upgrade=owned(i)?btn(price?L('Upgrade ','שדרוג ')+price+icon('coin'):L('Max level','רמה מרבית'),'upgradePanel('+i+')','powerBuy'):''
 $('panel').insertAdjacentHTML('beforeend','<div class="crewActions">'+btn('‹ '+L('Fighters','דמויות'),'collection(false)')+btn(save.faves?.includes(i)?'♥':'♡','favoriteCrew('+i+',this)')+upgrade+action+'</div>')
}
function chooseFighter(i){
 if(!owned(i))return
 save.ch=i;choosingFighter=false
 persist();menu();playerCard()
}
function upgradePanel(i){
 if(!owned(i))return
 const rank=fighterRank(i),cost=upgradePrices[rank]
 const prop=(save.he?['רדיוס השאגה ועוצמת הדחיפה','משך הטורבו','מרחק השיגור','משך ההיעלמות','משך המגן','רדיוס משטח הקרח','רוחב שובל הריר','מרחק שני הזינוקים']:['Roar radius and push force','Turbo duration','Blink distance','Invisibility duration','Shield duration','Ice patch radius','Slime trail width','Double dash distance'])[i]
 const line=(title,step)=>`<div><span>${title}</span><b dir="ltr">+${step*rank}% ${cost?' → +'+step*(rank+1)+'%':''}</b></div>`
 const buy=cost&&save.coins>=cost
 const status=buy?btn(L('Upgrade for ','שדרוג תמורת ')+cost+icon('coin'),'buyUpgrade('+i+','+rank+')','gold'):cost?'<strong>'+L('Still needed ','חסרים עוד ')+(cost-save.coins)+icon('coin')+'</strong>':'<strong>✦ '+L('Max level','רמה מרבית')+'</strong>'
 panel('',`<section class="forge"><header><b>${names[i]} · ${L('Power level ','רמת כוח ')}${rank+1}/5</b><span>${save.coins} ${icon('coin')}</span></header>
 <div class="forgeBody"><div id="improveFace"></div><div class="boostStats">
 <h3>${cost?L('Next level','הרמה הבאה')+' · '+cost+icon('coin'):L('Current bonuses','השיפורים שלך')}</h3>
 ${line(L('Throw range','טווח זריקה'),3)}${line(prop,5)}
 </div></div><footer>${btn('‹ '+names[i],'inspectCrew('+i+')')}${status}</footer></section>`,false)
 portraitAt($('improveFace'),i)
}
function buyUpgrade(i,rank){
 const cost=upgradePrices[rank]
 if(running||!owned(i)||rank!==fighterRank(i)||!cost||save.coins<cost)return
 save.upgrades??={}
 save.upgrades[i]=rank+1;save.coins-=cost
 persist();menu();inspectCrew(i);sound(330,.38,1100)
}
function favoriteCrew(i,button){
 const set=new Set(save.faves)
 if(set.has(i))set.delete(i);else set.add(i)
 save.faves=[...set];persist();button.textContent=set.has(i)?'♥':'♡'
}
function playerCard(){
 choosingFighter=false
 const count=names.filter((_,i)=>owned(i)).length
 const stats=[[L('Trophies','גביעים'),save.trophies],[L('Wins','ניצחונות'),save.wins],[L('Matches','משחקים'),save.matches],[L('Passes','מסירות'),save.passes],[L('Win streak','רצף ניצחונות'),save.streak],[L('Fighters','דמויות'),count+'/8']]
 const medals=[['trophy',save.wins,1,L('1 win','ניצחון אחד')],['bomb',save.passes,10,L('10 passes','10 מסירות')],['friends',count,3,L('3 fighters','3 דמויות')],['play',save.matches,25,L('25 games','25 משחקים')],['rank',save.peak??save.trophies,100,L('100 cups','100 גביעים')]]
 const next=milestones.find(n=>n>save.trophies),previous=milestones.filter(n=>n<=save.trophies).pop()
 const fill=next?100*(save.trophies-previous)/(next-previous):100
 const dir=save.he?'rtl':'ltr'
 panel('',`<div class="playerSheet">
 <header>${btn('‹ '+L('Lobby','לובי'),'closePanel()')}<b>${L('Player profile','פרופיל שחקן')}</b>${btn(L('Edit name','עריכת שם'),'setupPlayer(true)')}</header>
 <div class="showcase"><b dir="auto">${clean(save.name)}</b>
 <div class="bannerRush"><div id="myFace"></div><footer>${names[save.ch].toUpperCase()} <span dir="${dir}">${L('LV ','שלב ')}${1+Math.floor(save.matches/3)}</span></footer></div>${btn(L('Change fighter','החלפת דמות'),'choosingFighter=true;collection()','switchFighter')}</div>
 <section class="scoreRush" dir="${dir}">
 <div class="rankRush">${icon('trophy')}<div><b>${tier()}</b><i style="--fill:${fill}%"></i></div></div>
 <div class="numbers">${stats.map(([k,v])=>'<div>'+k+'<b dir="ltr">'+v+'</b></div>').join('')}</div>
 <h3>${L('Achievements','הישגים')}<bdi>${medals.filter(([,n,t])=>n>=t).length}/${medals.length}</bdi></h3>
 <div class="medalsRush">${medals.map(([k,n,t,label])=>`<span class="${n>=t?'earnedMedal':'future'}"><i>${icon(k)}</i>${label}</span>`).join('')}</div>
 </section></div>`,false)
 portraitAt($('myFace'),save.ch)
}
function bazaar(msg=''){
 const goodsHTML=goods().map(([cost,title],i)=>{
 const owned=save.goods?.includes(i),active=save.effect===i
 return `<section style="--tone:${['#ea566b','#8256ed','#008dbf','#cb3f98'][i]}"><strong>${i<2?L('Emotes','תגובות')+' '+(i+1):title.slice(2)}</strong><div>${i<2?title:title.slice(0,2)}</div>${owned&&i<2?'✓ '+L('Owned','ברשותך'):btn(owned?(active?L('Turn off','כיבוי'):L('Use','הפעלה')):cost+' 💎','shopX=$(\'stockRail\').scrollLeft;order('+i+')',active||!owned&&wallet()>=cost?'gold':'')}</section>`
 }).join('')
 panel('',`<div class="vault"><header>${btn('‹ '+L('Lobby','לובי'),'closePanel()')}<b>${L('Diamond shop','חנות יהלומים')}</b><span>${L('Available','יתרה לקנייה')} ${wallet()} 💎</span></header><div class="rail" id="stockRail" dir="ltr">${goodsHTML}</div><footer>${msg||L('Earn diamonds in BOMB PASS.','אפשר להשיג יהלומים במסלול BOMB PASS.')}</footer></div>`,false)
 slideControl($('stockRail'));$('stockRail').scrollLeft=shopX
}
function bootRush(){
 terrain(save.map);menu()
 if(!save.named||!clean(save.name))setupPlayer()
 else followInvite()
 requestAnimationFrame(loop)
 progressRush(96)
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
  progressRush(100)
  const splash=$('splash')
  setTimeout(()=>{splash.classList.add('out');setTimeout(()=>splash.remove(),300)},Math.max(740,1650-performance.now()))
 }))
}

function passLabel(r){
 if(r.type==='animation')return [L('Comet orbit','מסלול שביטים'),L('Neon rings','טבעות ניאון'),L('Golden crown','כתר הזהב')][r.id]
 return '+'+r.amount+' '+({gems:'💎',boxes:'🎁',coins:icon('coin')})[r.type]
}
function victoryFX(x,id,t){
 x.save()
 for(let i=0;i<3;i++){
  const a=t*2+i*2*Math.PI/3
  x.strokeStyle=['#64ffff','#ff74d8','#ffe65c'][i];x.lineWidth=4
  if(id===0){
   for(let k=0;k<12;k++){
    x.globalAlpha=1-k/12;x.fillStyle=x.strokeStyle;x.beginPath()
    x.arc(130+102*Math.cos(a-k*.05),82+60*Math.sin(a-k*.05),7-k*.48,0,Math.PI*2);x.fill()
   }
  }else if(id===1){
   const u=(t*.8+i/3)%1
   x.globalAlpha=1-u;x.beginPath();x.ellipse(130,140-110*u,65+57*u,14+17*u,0,0,Math.PI*2);x.stroke()
  }else{
   x.fillStyle='#ffde32'
   if(!i){
    x.save();x.translate(130,22+6*Math.sin(t*4));x.rotate(.1*Math.sin(t*3))
    x.beginPath();x.moveTo(-29,-13);x.lineTo(-12,0);x.lineTo(0,-18);x.lineTo(12,0);x.lineTo(29,-13);x.lineTo(23,12);x.lineTo(-23,12);x.closePath();x.strokeStyle='#d86c00';x.stroke();x.fill();x.restore()
   }
   x.font='bold 22px Arial'
   for(let j=0;j<2;j++)x.fillText('✦',119+(j?1:-1)*(81+15*Math.sin(a)),145-((t*77+i*48)%139))
  }
 }
 x.restore()
}
function passAnimations(){
 const cards=[0,1,2].map(id=>{
  const unlocked=save.animations.includes(id),active=save.victoryAnim===id
  return `<section><canvas width="260" height="170"></canvas><b>${passLabel({type:'animation',id})}</b>${unlocked?btn(active?L('Disable','כיבוי'):L('Equip','הפעלה'),'equipVictory('+id+')',active?'gold':''):'<span>🔒 '+L('Tier ','שלב ')+(5+10*id)+'</span>'}</section>`
 }).join('')
 panel('',`<div class="vault"><header>${btn('‹ BOMB PASS','bombPass()')}<b>${L('Victory animations','אנימציות ניצחון')}</b>${btn(L('Lobby','לובי'),'closePanel()')}</header><div id="animCrew" dir="ltr">${cards}</div></div>`,false)
 const previews=$('animCrew').querySelectorAll('canvas')
 function frame(){
  if(!previews[0].isConnected||$('modal').hidden)return
  previews.forEach((c,i)=>{const x=c.getContext('2d');x.clearRect(0,0,260,170);victoryFX(x,i,performance.now()/1000)})
  requestAnimationFrame(frame)
 }
 frame()
}
function equipVictory(id){
 if(!save.animations.includes(id))return
 save.victoryAnim=save.victoryAnim===id?null:id;persist();passAnimations()
}
function bombPass(){
 passSeason()
 const n=save.passGames,tier=Math.floor(n/3)
 const cards=Array.from({length:30},(_,i)=>{
  const t=i+1,r=passReward(t)
  const duplicate=r.type==='animation'&&(save.passDuplicates.includes(t)||t>tier&&save.animations.includes(r.id))
  const reward=duplicate?{type:'coins',amount:100}:r
  const state=t<=tier?'done':t===tier+1?'next':'later'
  return `<section class="${reward.type} ${state}"><b>${L('Tier ','שלב ')}${t}</b><strong>${reward.type==='animation'?'✦ ':''}${passLabel(reward)}</strong><span>${state==='done'?L('Received ✓','התקבל ✓'):state==='next'?(n%3)+'/3':'🔒'}</span></section>`
 }).join('')
 panel('',`<div class="vault"><header>${btn('‹ '+L('Lobby','לובי'),'closePanel()')}<b dir="ltr">BOMB PASS · ${tier}/30</b><span>💎 ${wallet()}</span>${btn(L('Animations','אנימציות'),'passAnimations()')}</header>
 <div class="passInfo">${L('Monthly season','עונה חודשית')} <bdi>${save.passMonth}</bdi> · ${tier===30?L('Completed!','המסלול הושלם!'):L('One tier every 3 matches','שלב בכל 3 משחקים')} · ${L('Automatic rewards','הפרסים מתקבלים אוטומטית')}</div>
 <div id="passRail" class="rail" dir="ltr">${cards}</div>
 <footer>${L('5 diamonds at tiers 10, 20 and 30','5 יהלומים בשלבים 10, 20 ו־30')}</footer></div>`,false)
 const rail=$('passRail')
 slideControl(rail)
 rail.scrollLeft=rail.children[1].offsetLeft-rail.children[0].offsetLeft
 rail.scrollLeft*=Math.max(0,tier-1)
}
