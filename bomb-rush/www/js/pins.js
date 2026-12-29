// Original sticker pins: chunky fighter heads with expressions, plus icon pins
// [label, kind, fighter, expression]
const PIN_STYLE=[['שמונה','8'],['Rex כועס','f',0,'angry'],['Blaze צוחק','f',1,'laugh'],['Bolt מגניב','f',2,'cool'],['Shadow מרושע','f',3,'smirk'],['Rocky בוכה','f',4,'cry'],['Frost מאוהב','f',5,'love'],['Toxic מסוחרר','f',6,'dizzy'],['Sharky בהלם','f',7,'wow'],['GG','gg'],['מקום ראשון','1'],['פצצה','bomb']]
const PIN_COLORS=['#55df36','#ff5a2c','#ffc31a','#8b3fe6','#a78a92','#2aa6f5','#9ee000','#3f93d8']
const pinCache={}
function pinArt(ch,n){
 if(pinCache[n])return pinCache[n]
 const [,kind,f,mood]=PIN_STYLE[n],art=document.createElement('canvas');art.width=art.height=160
 const x=art.getContext('2d'),ink='#17122e';x.lineJoin=x.lineCap='round'
 const paint=(fill,w=5)=>{if(fill){x.fillStyle=fill;x.fill()}x.lineWidth=w;x.strokeStyle=ink;x.stroke()}
 const poly=(p,fill,w)=>{x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.closePath();paint(fill,w)}
 const oval=(a,b,rx,ry,fill,w)=>{x.beginPath();x.ellipse(a,b,rx,ry,0,0,7);paint(fill,w)}
 const line=(p,w=6,c=ink)=>{x.beginPath();p.forEach(([a,b],i)=>i?x.lineTo(a,b):x.moveTo(a,b));x.lineWidth=w;x.strokeStyle=c;x.stroke()}
 const star=(a,b,r,fill)=>poly(Array.from({length:10},(_,i)=>{const t=i*Math.PI/5-Math.PI/2,d=i%2?r*.45:r;return[a+d*Math.cos(t),b+d*Math.sin(t)]}),fill,4)
 const text=(s,a,b,size,fill)=>{x.font='900 '+size+'px lil,Arial';x.textAlign='center';x.textBaseline='middle';x.lineWidth=14;x.strokeStyle=ink;x.strokeText(s,a,b);x.fillStyle=fill;x.fillText(s,a,b)}
 const shine=(a,b,c)=>{const g=x.createLinearGradient(0,a,0,b);g.addColorStop(0,'#fff7a8');g.addColorStop(1,c);return g}
 if(kind==='f'){
  const c=PIN_COLORS[f]
  if(f===0)for(const a of [52,80,108])poly([[a-15,42],[a,10],[a+15,42]],'#ff5030')
  if(f===1||f===3)for(const s of [-1,1])poly([[80+s*56,70],[80+s*55,12],[80+s*14,42]],c)
  if(f===2){line([[80,40],[80,14]]);oval(80,14,9,9,'#ff48bd')}
  if(f===4)for(const s of [-1,1])poly([[80+s*55,66],[80+s*74,82],[80+s*55,104]],'#6d5660')
  if(f===6){oval(108,32,15,15,c);oval(128,14,8,8,c)}
  if(f===7)poly([[60,46],[104,4],[108,46]],c)
  if(f===4||f===2){x.beginPath();x.roundRect(22,34,116,106,22);paint(c)}else oval(80,88,60,54,c)
  if(f===5||f===7||f===1)oval(80,116,42,24,'#fff8e8',4)
  const eyes=[52,108]
  if(mood==='cool'){poly([[28,68],[76,68],[70,92],[36,92]],'#14101f');poly([[84,68],[132,68],[124,92],[90,92]],'#14101f');line([[74,72],[86,72]]);line([[40,73],[52,73]],4,'#fff')}
  else for(const [i,a] of eyes.entries()){
   if(mood==='laugh')line([[a-16,i?70:84],[a+12*(i?-1:1),78],[a-16,i?86:68]].map(([u,v])=>[i?2*a-u:u,v]),7)
   else if(mood==='love')poly([[a,96],[a-19,76],[a-13,63],[a,70],[a+13,63],[a+19,76]],'#ff2e63')
   else if(mood==='dizzy'){oval(a,78,17,17,'#fff');line([[a-8,70],[a+8,86]],5);line([[a+8,70],[a-8,86]],5)}
   else{oval(a,78,18,mood==='wow'?22:18,'#fff');oval(a+(i?-4:4),80,mood==='wow'?5:9,mood==='wow'?6:10,ink,2)
    if(mood==='angry'||mood==='smirk')line([[a-20,i?70:52],[a+20,i?52:70]],9)
    if(mood==='cry'){line([[a-19,60],[a+19,60]].map(([u,v],j)=>[u,v+((j===1)!==!!i?-8:6)]),7);poly([[a-8,94],[a+8,94],[a+13,136],[a-13,136]],'#72d8ff',4)}}
  }
  if(mood==='laugh'){x.beginPath();x.arc(80,100,30,0,Math.PI);x.closePath();paint('#61143a');oval(80,122,14,7,'#ff6c78',2)}
  else if(mood==='wow')oval(80,118,13,18,'#61143a')
  else if(mood==='angry'){poly([[52,104],[108,104],[100,128],[60,128]],'#fff');line([[60,116],[100,116]],4)}
  else if(mood==='cry')line([[62,122],[80,108],[98,122]],7)
  else if(mood==='dizzy'){line([[54,116],[68,108],[82,118],[96,108],[108,116]],6);oval(98,128,9,14,'#ff6c78',4)}
  else line([[58,108],[76,118],[104,102]],7)
 }else if(kind==='8'){
  star(30,36,22,'#35e6ff');star(132,128,19,'#ff48bd')
  x.save();x.translate(80,82);x.rotate(-.14);text('8',7,8,150,'#5a168f');text('8',0,0,150,shine(-55,55,'#ff8a00'));x.restore()
 }else if(kind==='gg'){
  poly(Array.from({length:24},(_,i)=>{const t=i*Math.PI/12,d=i%2?56:76;return[80+d*Math.cos(t),80+d*Math.sin(t)]}),'#8b3fe6')
  text('GG',80,84,70,shine(55,110,'#ffc31a'))
 }else if(kind==='1'){
  poly([[22,126],[14,44],[50,76],[80,20],[110,76],[146,44],[138,126]],shine(30,130,'#ffab00'),7)
  oval(80,20,10,10,'#ff2e63');text('1',80,100,62,'#fff')
 }else{
  oval(74,94,54,54,'#2b2147');x.beginPath();x.roundRect(58,26,32,24,6);paint('#6b5a8a');line([[74,26],[94,10],[118,20]],7,'#ffb000');star(124,22,20,'#ffe23b')
  for(const s of [-1,1]){oval(74+s*19,86,11,14,'#fff');oval(74+s*16,89,5,7,ink,1);line([[74+s*34,64],[74+s*9,76]],7)}
  poly([[50,112],[98,112],[88,130],[60,130]],'#fff')
 }
 // white sticker border with a dark edge
 const c=document.createElement('canvas');c.width=c.height=192;const o=c.getContext('2d')
 for(const [r,color] of [[13,ink],[9,'#fff']]){
  const s=document.createElement('canvas');s.width=s.height=160;const q=s.getContext('2d')
  q.drawImage(art,0,0);q.globalCompositeOperation='source-in';q.fillStyle=color;q.fillRect(0,0,160,160)
  for(let i=0;i<24;i++)o.drawImage(s,16+r*Math.cos(i*Math.PI/12),16+r*Math.sin(i*Math.PI/12))
 }
 o.drawImage(art,16,16);return pinCache[n]=c
}
function fillPins(){for(const b of document.getElementById('moods').querySelectorAll('button[data-pin]')){const img=new Image();img.src=pinArt(0,+b.dataset.pin).toDataURL();img.style.cssText='width:56px;height:56px;pointer-events:none';b.replaceChildren(img)}}
