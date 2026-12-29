const layer=document.getElementById('xl'),pen=layer.getContext('2d')
const moods=['🔥','😎','😂','😱','💪','❤️','🤩','🤯','🥳','👻','👽','🤖']
let reel=[],shotAt=-1,playAt=-1,called=false,priorCountdown=0,lastEmoji=0,slowTill=0
function resetXL(){
 countIn=5.4;train=null;called=false;priorCountdown=0;shotAt=-1;playAt=-1;slowTill=0;reel=[];chaosFactor=.76+.48*R()
 $('moods').innerHTML=moods.map((v,i)=>i<6||save.goods?.includes(Math.floor((i-6)/3))?btn(v,'emote('+i+')').replace('<button','<button data-pin="'+i+'" aria-label="'+PIN_STYLE[i][0]+'"'):'').join('')
 fillPins()
 $('moods').hidden=true
}
function levelText(){return [L('Easy','קל'),L('Normal','רגיל'),L('Hard','קשה')][save.level]}
function training(){online=false;practice=true;start();holder=me;wait=0;second=null}
function emote(n){
 if(now-lastEmoji<1)return
 lastEmoji=now;$('moods').hidden=true
 if(online&&!host)flags[8]=n+1
 let p=players[me];p.emote=n+1;p.emoteTime=2
}
function disk(x,y,r,c,s=1){pen.beginPath();pen.ellipse(x,y,r,r*s,0,0,tau);pen.fillStyle=c;pen.fill()}
function rect(x,y,w,h,c){pen.fillStyle=c;pen.fillRect(x,y,w,h)}
function glyph(x,y,s,v,c='white'){
 pen.font='bold '+Math.max(9,s)+'px lil,Arial';pen.textAlign='center';pen.textBaseline='middle';pen.lineWidth=Math.max(2,s*.1);pen.strokeStyle='#121432';pen.strokeText(v,x,y);pen.fillStyle=c;pen.fillText(v,x,y)
}
function hazardsArt(){
 const unit=Math.abs(projectPoint(1,0,0)[0]-projectPoint(0,0,0)[0])
 for(let q of surfaces){
  const [x,y]=projectPoint(q.x,.05,q.z),r=unit*q.r,ice=arenaKind===1
  disk(x,y,r,ice?'#34edff65':'#c1762477',.72)
  pen.strokeStyle=ice?'#dcffff':'#985329';pen.lineWidth=2;pen.stroke()
  for(let d of [-1,0,1]){
   pen.beginPath();pen.moveTo(x+(d*.4-.12)*r,y+.13*r);pen.lineTo(x+d*.4*r,y-.1*r);pen.lineTo(x+(d*.4+.12)*r,y+.13*r);pen.stroke()
  }
 }
 for(let [i,q] of gates.entries()){
 let [x,y]=projectPoint(q.x,.16,q.z),c=['#57f9ff','#fe48da','#ffbc25'][i%(gates.length/2)]
 disk(x,y,unit*1.65,c,.72);disk(x,y,unit*1.38,'#261445',.72)
 for(let j=0;j<12;j++){let a=now*3+j*.58;disk(x+cos(a)*j*unit*.1,y+sin(a)*j*unit*.07,unit*.18,c)}
 }
 if(train){
 let t=train,[a,y]=projectPoint(-radius,0,t.z),b=projectPoint(radius,0,t.z)[0]
 rect(a,y-unit,b-a,2*unit,t.warning?'#ff214877':'#34234055')
 for(let s of [-1,1])rect(a,y+s*unit*.75,b-a,2,'#fbcc86')
 if(t.warning)glyph(viewW/2,y,18,L('⚠ TRAIN','⚠ רכבת'),'#ffe84e')
 else for(let j=-1;j<=1;j++){
 let [x,v]=projectPoint(t.x+j*3.4,.42,t.z)
 rect(x-1.6*unit,v-unit,3.2*unit,2*unit,'#181b39');rect(x-1.45*unit,v-unit,2.9*unit,unit*1.64,j===1?'#ff4444':'#1849bd')
 for(let k=-1;k<=1;k++)rect(x+(k*.85-.28)*unit,v-unit*.62,unit*.56,unit*.63,'#a5ffff')
 }
 }
 for(let q of shrubs){
 let [x,y]=projectPoint(q.x,.18,q.z),r=q.r*unit
 pen.save();if(players[me].live&&inBush(players[me])&&H(players[me].x-q.x,players[me].z-q.z)<q.r)pen.globalAlpha=.32;disk(x,y,r*1.13,'#0f482d',.8)
 for(let j=0;j<8;j++)disk(x+cos(j*2.4)*r*.65,y+sin(j*2.4)*r*.52-r*.26,r*.56,['#008557','#19bd64','#7cde39'][j%3],.84)
 for(let j=0;j<18;j++){
 const a=j*2.4,s=r*Math.sqrt(j/18),u=x+cos(a)*s,v=y+sin(a)*s*.72-r*.22
 pen.fillStyle=['#a2f54e','#41da42','#12a960'][j%3]
 pen.beginPath();pen.moveTo(u-r*.17,v);pen.lineTo(u-r*.24,v-r*.29);pen.lineTo(u,v-r*.17);pen.lineTo(u+r*.16,v-r*.38);pen.lineTo(u+r*.14,v);pen.fill()
 }
 pen.restore()
 }
 for(let p of players)if(p.live&&actors[p.i].o.visible){
 let [x,y]=projectPoint(p.x,0,p.z)
 if(p.roar>0){
  const r=unit*combat.roarRange*specialScale(p.rank)
  pen.save();pen.strokeStyle='#7dfff7';pen.lineWidth=2
  disk(x,y,r,'#27ffee18',.72);pen.stroke()
  pen.lineWidth=4
  for(let j of [0,.5]){
   const f=((1-p.roar/combat.duration[0])*2+j)%1
   pen.globalAlpha=1-f;disk(x,y,r*f,'#59ffd52a',.72);pen.stroke()
  }
  pen.restore()
 }
 if(p.concealed&&p.i===me)glyph(x,y+unit,13,p.reveal>0||players.some(b=>b.live&&b.i!==me&&!ally(me,b.i)&&spotted(b,p))?L('Exposed','חשוף'):L('Hidden','מוסתר'),'#fff')
 if(p.emoteTime>0){const s=Math.max(56,unit*3.4);pen.drawImage(pinArt(p.ch,p.emote-1),x-s/2,y-unit*6.4-s/2,s,s)}
 }
}
function drawWalls(){
 const r=edgeRadius(),closing=r>wallGoal
 if(!closing&&r>=radius)return
 const parts=48,step=tau/parts
 const point=(a,d,h)=>projectPoint(cos(a)*d,h,sin(a)*d)
 const face=(color,...points)=>{
  pen.beginPath();pen.moveTo(...points[0])
  for(let i=1;i<points.length;i++)pen.lineTo(...points[i])
  pen.closePath();pen.fillStyle=color;pen.fill()
 }
 pen.save()
 pen.beginPath();pen.rect(0,0,viewW,viewH)
 for(let j=0;j<=parts;j++){
  let [x,y]=point(j*step,r,0)
  if(!j)pen.moveTo(x,y);else pen.lineTo(x,y)
 }
 pen.closePath();pen.fillStyle='#100e3b66';pen.fill('evenodd')
 const light=closing&&sin(elapsed*13)>0?'#fffad2':closing?'#ff7536':'#ffdb56'
 for(let j=0;j<parts;j++){
  const a=j*step,b=a+step,m=a+step*.5
  // Lower the near-facing lip so it doesn't cover players at the edge.
  const height=t=>1.38-1.13*Math.max(0,sin(t))
  let A=point(a,r,height(a)),B=point(b,r,height(b)),C=point(b,r+.92,height(b)),D=point(a,r+.92,height(a))
  let base=point(a,r,0),end=point(b,r,0)
  face('#241738',base,end,B,A)
  face(j%2?'#596184':'#384263',point(a+.004,r,.08),point(b-.004,r,.08),point(b-.004,r,height(b)*.8),point(a+.004,r,height(a)*.8))
  face('#11142f',D,C,point(b,r+.92,0),point(a,r+.92,0))
  face('#25243f',A,B,C,D)
  for(let k=0;k<2;k++){
   const t=a+step*(.06+k*.48)
   face(light,point(t,r+.1,height(t)),point(t+step*.23,r+.1,height(t)),point(t+step*.38,r+.83,height(t)),point(t+step*.15,r+.83,height(t)))
  }
  pen.strokeStyle=light;pen.lineWidth=2;pen.beginPath();pen.moveTo(...A);pen.lineTo(...B);pen.stroke()
  if(closing&&j%3===0){
   const d=r-1.1-(elapsed*2%1)
   face(light,point(m-.035,d,.06),point(m,d-.8,.06),point(m+.035,d,.06),point(m,d-.24,.06))
  }
 }
 pen.restore()
}
function radar(){
 let r=Math.max(23,Math.min(viewW*.084,viewH*.095,82)),x=r+13,y=r+Math.max(viewH<296?43:68,.115*viewH)
 disk(x,y,r+4,'#0a1037');disk(x,y,r+2,'#63eeff');disk(x,y,r,'#101238ed')
 disk(x,y,r*.63,'#18336a')
 if(edgeRadius()<radius){
  disk(x,y,r,'#492436')
  disk(x,y,r*edgeRadius()/radius+1.5,'#ffcf56')
  disk(x,y,r*edgeRadius()/radius,'#101238')
 }
 for(let p of players)if(p.live&&actors[p.i].o.visible){
 let a=x+p.x*r/radius,b=y+p.z*r/radius
 if(p.i===me)disk(a,b,6.8,'#0a142c')
 if(carrying(p.i)>=0)disk(a,b,7,'#ff4923')
 disk(a,b,p.i===me?5:3,p.i===me?'#37ff99':ally(me,p.i)?'#00ddff':'white')
 }
}
function drawSelection(){
 const x=viewW/2,y=viewH*.51,u=Math.min(viewW/360,viewH/345,1.45)
 const t=Math.min(1,Math.max(0,(5.4-countIn)/1.55)),center=save.map-9*(1-t)**2
 const index=Math.round(center),id=(index+10)%5
 const colors=['#f95729','#159bea','#9623df','#01ae91','#5258d8']
 const cue=t===1?20:index-20
 if(cue!==priorCountdown){priorCountdown=cue;t===1?sound(520,.24,1050):sound(350,.047,490)}
 rect(0,0,viewW,viewH,'#090d2cf7')
 for(let j=0;j<28;j++){
  const left=(j*173+center*17+viewW*4)%viewW
  rect(left,(j*117)%viewH,40+j*4,j%2?2:4,colors[id]+'33')
 }
 pen.save();pen.translate(x,y);pen.scale(u,u)
 function tile(cx,w,h,r,c){
  pen.fillStyle=c;pen.beginPath()
  if(pen.roundRect)pen.roundRect(cx-w/2,-h/2,w,h,r)
  else pen.rect(cx-w/2,-h/2,w,h)
  pen.fill()
 }
 glyph(0,-110,25,t<1?L('MAP DRAW','הגרלת מפה'):L('ARENA READY','המפה שנבחרה'),'#ffdf46')
 pen.save();tile(0,334,146,25,'#040923');pen.clip()
 for(let j=index-2;j<=index+2;j++){
  const k=(j+10)%5,a=j-center,w=Math.max(.65,1-Math.abs(a)*.26)
  pen.save();pen.translate(a*129,0);pen.scale(w,w);pen.globalAlpha=w
  tile(0,138,134,19,j===index?'#ffe55a':'#7484b8')
  tile(0,130,126,16,colors[k])
  disk(0,-11,43,'#ffffff21')
  glyph(0,-11,57,mapIcons[k]);glyph(0,42,16,mapTitle(k))
  pen.restore()
 }
 pen.restore()
 glyph(0,-75,22,'▼','#ffeb54')
 for(let i=0;i<5;i++)disk((i-2)*15,89,i===id?4:3,i===id?'#ffeb54':'#656e9a')
 if(t===1)glyph(0,118,19,mapTip(id))
 pen.restore()
}
function drawXL(match){
 document.body.classList.toggle("drawing",match&&countIn>3)
 if(layer.width!==viewW||layer.height!==viewH){layer.width=viewW;layer.height=viewH}
 pen.clearRect(0,0,viewW,viewH)
 if(!match)return
 if(countIn>3){drawSelection();return}
 drawWalls();hazardsArt();powerBombArt();radar()
 // Sparks follow both outbound passes and returning shots.
 for(const f of [flight,second?.flight]){
  if(!f||f.wind>0)continue
  for(let j=1;j<7;j++){
   const offset=Math.min(f.dist,j*.44)
   const [sx,sy]=projectPoint(f.x-f.dx*offset,1.34,f.z-f.dz*offset)
   disk(sx,sy,(7-j)*.79,f.back?'#78f8ffbe':j<3?'#fff680df':'#ff72279c')
  }
 }
 const local=players[me]
 if(local?.live&&!countIn){
  const [x,y]=projectPoint(local.x,.03,local.z),a=Math.atan2(local.dz*.82,local.dx)
  const u=Math.abs(projectPoint(1,0,0)[0]-projectPoint(0,0,0)[0])
  pen.save();pen.translate(x,y);pen.rotate(a)
  pen.beginPath();pen.moveTo(u*1.61,0);pen.lineTo(.96*u,-.4*u);pen.lineTo(1.12*u,0);pen.lineTo(.96*u,.4*u);pen.closePath()
  pen.lineWidth=2;pen.strokeStyle='#062b47';pen.stroke();pen.fillStyle='#58ffbf';pen.fill();pen.restore()
 }
 if(clock<5&&!practice&&countIn<=0){
  const c=pen.createRadialGradient(viewW/2,viewH/2,viewH*.35,viewW/2,viewH/2,viewW*.55)
  c.addColorStop(0,'#fc185100');c.addColorStop(1,'#ff154b')
  pen.save();pen.globalAlpha=.18+.09*sin(now*11);rect(0,0,viewW,viewH,c);pen.restore()
 }
 if(practice)$('clock').textContent=L('Practice ∞','אימון ∞')
 if(countIn>0){
 let v=Math.ceil(countIn);glyph(viewW/2,viewH*.31,Math.min(86,viewH*.14),v,'#ffe642')
 if(v!==priorCountdown){priorCountdown=v;sound(560,.13,310)}
 }
 if(!called&&live().length===2&&countIn<=0&&running){
 called=true;announce(L('FINAL DUEL','דו־קרב אחרון'))
 if(save.sound&&window.speechSynthesis&&window.SpeechSynthesisUtterance){
 let talk=new SpeechSynthesisUtterance(L('Final duel!','דו קרב אחרון'));talk.lang=save.he?'he-IL':'en-US';speechSynthesis.speak(talk)
 }}
 if((running||ending!==null&&now<slowTill)&&!paused&&!practice&&now-shotAt>.125){
 shotAt=now
 let c=reel.length>=26?reel.shift():document.createElement('canvas')
 c.width=Math.round(490*viewW/Math.max(viewW,viewH));c.height=Math.round(490*viewH/Math.max(viewW,viewH))
 let g=c.getContext('2d');for(let o of [gl.domElement,layer])g.drawImage(o,0,0,c.width,c.height)
 reel.push(c)
 }
 if(ending!==null&&$('movie')&&reel.length){
 let c=$('movie'),i=Math.min(reel.length-1,Math.floor((now-playAt)*4))
 if(i>=0)c.getContext('2d').drawImage(reel[i],0,0)
 }
}
function movie(){
 if(!reel.length)return
 playAt=now;panel(L('Slow motion ×½','הילוך איטי ×½'),'<canvas id="movie" width="'+reel[0].width+'" height="'+reel[0].height+'"></canvas>'+btn(L('Again','צפייה חוזרת'),'movie()')+btn(L('Back','חזרה'),'showResult()'),false)
}
let lastRoom=false
function inviteURL(){return location.origin+location.pathname+'?room='+room}
async function invite(){
 try{await navigator.clipboard.writeText(inviteURL());$('shareNote').textContent=L('Copied!','הקישור הועתק')}catch{$('shareNote').innerHTML='<input readonly value="'+inviteURL()+'">';$('shareNote').firstChild.select()}
}
function followInvite(){
 if(!SERVER)return
 let code=new URLSearchParams(location.search).get('room')
 if(code&&/^[A-F0-9]{8}$/.test(code)){social(3);$('code').value=code;history.replaceState(null,'',location.pathname)}
}
async function friendsRank(clan=false){
 panel(clan?clean(save.clan):L('Friend rankings','דירוג חברים'),'<div id="circleRank">…</div>'+btn(L('Back','חזרה'),'social()'),false)
 try{
 let rows=await post('circle',{clan:clan?save.clan:'',mutual:true})
 if($('circleRank'))$('circleRank').innerHTML=rows.map((r,i)=>'<p>'+(i+1)+' • '+clean(r.name)+' · '+Number(r.score)+' 🏆</p>').join('')||L('No scores this season','אין עדיין תוצאות בעונה')
 }catch{if($('circleRank'))$('circleRank').textContent=L('Offline','אין חיבור')}
}
function resultExtras(){
 let i=nextHero()
 let out=readyFor(i)?btn('✦ '+L('Reveal ','פתיחת ')+names[i],'reveal('+i+')','gold'):''
 out+=btn(L('Slow replay','הילוך חוזר'),'movie()')
 if(lastRoom)out+=btn(L('Rematch','משחק חוזר בחדר'),'returnRoom()','gold')
 return out
}
function showResult(){
 panel('','<div class="rushEnd '+(won?'win':'loss')+'">'+result+'<footer>'+resultExtras()+btn(lastRoom?L('Play vs bots','מול בוטים'):L('PLAY AGAIN','שוב'),'replay()','gold')+btn(L('Menu','תפריט'),'home()')+'</footer></div>',false)
}
async function returnRoom(){
 try{
 let d=await post('rematch')
 home();party=d.party;room=d.code;host=d.host;me=d.me;members=d.members;seq=0;lastSeq={};flags={};remote={}
 roomPanel();lobby()
 }catch{failure()}
}
function roomPanel(){
 panel(L('Room ','חדר ')+room,'<div id=groupMode></div><p id="people"></p>'+btn(L('Copy invite link','העתקת קישור הזמנה'),'invite()')+(host?btn(L('Start','התחלה'),'launch()','gold'):L('Waiting for host','ממתינים למארח'))+btn(L('Leave','יציאה'),'quitRoom()')+'<small id="shareNote"></small><div id=partyList></div>',false)
 showParty()
}

function powerBombArt(){
 const unit=Math.abs(projectPoint(1,0,0)[0]-projectPoint(0,0,0)[0])
 function orb(x,y,k,r){
  const [symbol,,,c]=elements[k]
  pen.save()
  pen.shadowColor=c;pen.shadowBlur=8
  disk(x,y,r+2,'#151535');disk(x,y,r,c)
  pen.shadowBlur=0
  disk(x,y,r*.78,'#1b214b')
  disk(x-r*.6,y-r*.65,r*.17,'white')
  glyph(x,y,r*1.25,symbol,c)
  pen.restore()
 }
 for(const p of players){
  if(!p.live)continue
  const f=p.orbShot,show=visibleToMe(p)
  if(show){
   const [x,y]=projectPoint(p.x,actors[p.i].o.position.y+1.3,p.z)
   if(p.orb!=null&&carrying(p.i)<0)orb(x,y-unit*2.3,p.orb,Math.max(7,unit*.55))
   if(p.impact){
    const {k,t}=p.impact,c=elements[k][3]
    pen.save();pen.globalAlpha=Math.min(1,t*3);pen.strokeStyle=c;pen.lineWidth=3
    disk(x,y,unit*(1.25+(.65-t)*3),c+'44');pen.stroke()
    glyph(x,y-unit*2.6,Math.max(15,unit*1.45),elements[k][0],c);pen.restore()
   }
  }
  if(!f)continue
  if(f.wind>0){
   if(!show)continue
   const o=actors[p.i].o,b=o.userData.pose?.ball
   if(b)orb(...projectPoint(...o.localToWorld(b.clone()).toArray()),f.k,Math.max(9,unit*.87))
   continue
  }
  for(let j=3;j>=1;j--){
   const [x,y]=projectPoint(f.x-f.dx*j*.38,1.35,f.z-f.dz*j*.38)
   disk(x,y,unit*(.57-j*.12),elements[f.k][3]+'aa')
  }
  orb(...projectPoint(f.x,1.35,f.z),f.k,Math.max(9,unit*.88))
 }
 if(second&&twin.visible)orb(...projectPoint(...twin.position.toArray()),1,Math.max(10,unit*.96))
}
