let party=false,hubData=null,hubTab=0,hubVersion=0,invited=new Set()
function partyMode(n){return ['solo','solo','duo','trio'][n]||'solo'}
function installSlots(){
 if(!SERVER)return
 for(let i of [0,1]){
  const slot=document.createElement('button')
  slot.className='plusSlot slot'+i
  slot.setAttribute('aria-label',L('Invite friend ','הזמנת חבר ')+(i+1))
  slot.innerHTML='<b>+</b><small>'+L('Invite','הזמנה')+'</small>'
  slot.onclick=()=>social()
  $('menu').append(slot)
 }
 $('menu').querySelector('.right button').id='friendsKey'
 setTimeout(refreshInbox,50)
}
async function refreshInbox(){
 if(!save.named||running||room||!$('friendsKey')||document.hidden||!SERVER)return
 try{
  const d=await post('hub')
  if(running||room)return
  const n=d.invites.length+d.ties.filter(t=>t.received&&!t.sent).length
  $('friendsKey').dataset.count=n||''
  if(n)$('friendsKey').setAttribute('data-alert','1')
  else $('friendsKey').removeAttribute('data-alert')
  if($('socialRows')&&!$('modal').hidden&&hubTab===0&&JSON.stringify(d)!==JSON.stringify(hubData)){hubData=d;drawSocial()}
 }catch{}
}
setInterval(refreshInbox,12000)
function hubNotice(msg){if($('hubNote'))$('hubNote').textContent=msg}
function social(tab=0){
 hubTab=tab
 const labels=[L('Friends','חברים'),L('Add friend','הוספה'),L('Clubs','מועדונים'),L('Rooms','חדרים')]
 panel('',`<div class="vault hub"><header>${btn('‹ '+L('Lobby','לובי'),'closePanel()')}<b>${icon('friends')} ${L('My team','הקבוצה שלי')}</b><strong dir="ltr" id="myCode">#…</strong></header>
 <nav>${labels.map((s,i)=>btn(s,'social('+i+')',tab===i?'gold':'')).join('')}</nav>
 <div id="hubNote" role="status"></div><section id="socialRows">…</section></div>`,false)
 if(tab===3)drawSocial()
 const v=++hubVersion
 post('hub').then(d=>{
  if(v!==hubVersion||!$('myCode'))return
  hubData=d;save.clan=d.clan;$('myCode').textContent='#'+d.pub
  if(tab!==3)drawSocial()
 }).catch(()=>{if(v===hubVersion)hubNotice(L('Offline · retry a tab','אין חיבור · נסו שוב בלשונית'))})
}
async function copyTag(){
 try{await navigator.clipboard.writeText('#'+hubData.pub);hubNotice(L('Code copied','הקוד הועתק'))}
 catch{hubNotice(L('Your code: ','הקוד שלך ' )+'#'+hubData.pub)}
}
function person(t,actions){
 return '<article><i>'+clean(t.name)[0]+'</i><b>'+clean(t.name)+' <small dir="ltr">#'+clean(t.pub)+'</small></b>'+actions+'</article>'
}
function sendBtn(t){return btn(L('+ Invite','+ הזמנה'),"sendParty('"+t.pub+"')",'gold')}
function drawSocial(){
 const d=hubData,rows=$('socialRows'),field=(id,txt,act,label,max=12)=>'<form onsubmit="event.preventDefault();'+act+'"><input id="'+id+'" maxlength="'+max+'" placeholder="'+txt+'" autocomplete="off"><button class="gold">'+label+'</button></form>'
 let h=''
 if(hubTab===3)h=field('code',L('Room code','קוד חדר'),'connect(false)',L('Join','הצטרפות'),8)+btn(L('New squad · 1–3','קבוצה חדשה · עד 3'),'connect(true,true)','gold')+btn(L('Private match','משחק פרטי'),'connect(true)')
 if(hubTab===0){
  for(let t of d.invites)h+=person(t,btn(L('Join squad','לקבוצה'),"acceptParty('"+t.code+"','"+t.pub+"')",'gold')+btn(L('Decline','דחייה'),"hubAct('dismiss','"+t.pub+"')"))
  for(let t of d.ties.sort((a,b)=>b.received-a.received||a.sent-b.sent)){
   const remove=btn(t.sent?t.received?L('Remove','הסרה'):L('Cancel request','ביטול בקשה'):L('Decline','דחייה'),"hubAct('drop','"+t.pub+"')")
   h+=person(t,(t.received?t.sent?sendBtn(t):btn(L('Accept friend','אישור חברות'),"hubAct('ask','"+t.pub+"')",'gold'):'')+remove)
  }
  if(!h)h='<p>'+L('Share your code above or find a friend by name.','שתפו את הקוד למעלה או חפשו חבר לפי שם.')+'</p>'
  h+=btn(L('Find a friend','חיפוש חברים'),'social(1)','gold')+btn(L('Squad link','קישור לקבוצה'),'connect(true,true)')+btn(L('Rankings','דירוג'),'friendsRank()')
 }
 if(hubTab===1)h='<h3>'+L('My code','הקוד שלי')+' <bdi dir=ltr>#'+d.pub+'</bdi></h3>'+btn(L('Copy code','העתקת קוד'),'copyTag()')+field('findPlayer',L('Exact name or #code','שם מדויק או קוד שחקן'),'searchPlayer()',L('Search','חיפוש'))+'<div id="found"></div>'+save.friends.map(n=>btn(clean(n),"$('findPlayer').value='"+clean(n)+"';searchPlayer()")).join('')
 if(hubTab===2){
  if(d.clan)h='<h3>🏆 '+clean(d.clan)+' · '+d.crew.length+'</h3>'+d.crew.map(t=>person(t,t.pub===d.pub?L('You','אני'):sendBtn(t))).join('')+btn(L('Standings','דירוג'),'friendsRank(true)')+btn(L('Leave club','עזיבת המועדון'),"changeClub('')")
  else h='<p>'+L('Choose a club code. Share it so others can join.','בחרו קוד למועדון חדש או הזינו קוד של מועדון קיים.')+'</p>'+field('clubCode',L('Club code','קוד מועדון'),"changeClub($('clubCode').value)",L('Create / Join','יצירה / הצטרפות'))
 }
 rows.innerHTML=h
}
async function hubAct(op,target){
 try{await post(op,{target});social()}catch{hubNotice(L('Try again','נסו שוב'))}
}
async function changeClub(raw){
 const clan=clean(raw).toUpperCase()
 if((!raw&&!hubData.clan)||raw&&(!clan||clean(raw)!==raw))return hubNotice(L('Letters and numbers, no spaces','אותיות ומספרים ללא רווחים'))
 try{await post('clan',{clan,score:save.score||0});save.clan=clan;persist();social(2)}catch{hubNotice(L('Try again','נסו שוב'))}
}
async function searchPlayer(){
 const target=$('findPlayer').value.trim().replace(/^#/,'')
 try{
  const list=await post('find',{target})
  if(!$('found'))return
  $('found').innerHTML=list.map(t=>{
   const tie=hubData.ties.find(a=>a.pub===t.pub)
   return person(t,tie?.sent?tie.received?sendBtn(t):L('Sent','נשלח'):btn(tie?L('Accept','אישור'):L('Add','הוספת חבר'),"hubAct('ask','"+t.pub+"')",'gold'))
  }).join('')||L('No matching player','לא נמצא שחקן מתאים')
 }catch{hubNotice(L('Try again','נסו שוב'))}
}
async function acceptParty(code,target){
 if(await connect(false,false,code))post('dismiss',{target}).catch(()=>{})
}
async function sendParty(target){
 if(!room&&!(await connect(true,true)))return
 try{await post('invite',{target});invited.add(target);showParty();$('shareNote').textContent=L('Invitation sent','ההזמנה נשלחה')}
 catch{if($('shareNote'))$('shareNote').textContent=L('Could not invite','לא ניתן להזמין')}
}
function showParty(){
 if(!$('people'))return
 $('people').textContent=members.map(p=>p.name).join(' • ')
 if(!party||!$('partyList'))return
 $('groupMode').textContent=modeList()[partyMode(members.length)][0]+' · '+members.length+'/3'
 const list=hubData?[...hubData.ties.filter(t=>t.sent&&t.received),...hubData.crew]:[]
 const html=host&&members.length<3?list.filter((t,i)=>t.pub!==hubData.pub&&list.findIndex(u=>u.pub===t.pub)===i).map(t=>person(t,invited.has(t.pub)?'✓':sendBtn(t))).join(''):''
 if($('partyList').innerHTML!==html)$('partyList').innerHTML=html
}
function quitRoom(){post('leave').catch(()=>{});home()}
