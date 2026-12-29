// Visual polish: decorations, explosion, tension, clean HUD, lively fighters
{
const css=document.createElement('style');css.textContent=`
.fx{position:fixed;pointer-events:none;z-index:6}
#flash{inset:0;background:#fff6c8;animation:fade .45s forwards}
#gotBomb{inset:0;box-shadow:inset 0 0 70px 26px #ffb52e;animation:fade .65s forwards}
#vignette{inset:0;box-shadow:inset 0 0 90px 30px #ff1430;animation:beat .42s infinite alternate}
.wave{width:40px;height:40px;margin:-20px;border:10px solid #ffb52e;border-radius:50%;animation:wave .7s ease-out forwards}
#ko{top:30%;left:0;right:0;font-size:min(10dvh,9vw);color:#ffe236;-webkit-text-stroke:6px #161637;paint-order:stroke fill;animation:ko 1.6s forwards}
.trail{width:18px;height:18px;margin:-9px;border-radius:50%;background:#8ff4ff;animation:fade .35s forwards}
#scared{font-size:26px;transform:translate(-50%,-50%)}
#clock.danger{scale:1.3}
#emojiBtn{left:auto;right:max(3vw,var(--r));bottom:auto;top:calc(max(2.6dvh,var(--t)) + 56px)}
#moods{left:auto;right:calc(max(3vw,var(--r)) + 56px);bottom:auto;top:70px}
#hint{transition:opacity .5s}#hint.faded{opacity:0}
.podium canvas{animation:cheer .6s ease-in-out infinite alternate}
@keyframes fade{to{opacity:0}}@keyframes beat{from{opacity:.25}to{opacity:.8}}
@keyframes wave{to{transform:scale(12);opacity:0;border-width:1px}}
@keyframes ko{0%{scale:2.5;opacity:0}15%{scale:1;opacity:1}80%{opacity:1}100%{opacity:0}}
@keyframes cheer{to{translate:0 -12px;rotate:4deg}}`;document.head.append(css)
const add=(id,cls,ms,text='')=>{const d=document.createElement('div');d.id=id;d.className='fx '+cls;d.textContent=text;document.body.append(d);if(ms)setTimeout(()=>d.remove(),ms);return d}
const at=(d,x,y,z)=>{const [u,v]=projectPoint(x,y,z);d.style.left=u+'px';d.style.top=v+'px'}
const boom=explode
explode=p=>{if(!p.live)return boom(p);add('flash','',500);at(add('','wave',750),p.x,1,p.z);add('ko','outlined',1650,(p.i===me?save.name:p.n)+' '+L('is out!','הודח!'));Platform.haptic(p.i===me?'error':'heavy');boom(p);shake=.9}
const build=terrain
terrain=i=>{build(i);const g=new T.Group(),c=[[0x3b2432,0xff8a3d],[0xffffff,0x7fd6ff],[0x22ffe7,0xfd3fc5],[0x5fae3b,0xfff3d0],[0x9fb4ff,0x5efff0]][i]
 for(let j=0;j<170;j++){const a=j*2.4,r=1+Math.sqrt(R())*7.8,x=r*cos(a),z=r*sin(a),s=.025+R()*.045
  if(j%3)for(let k=-1;k<=1;k++)box(g,c[0],x+k*s*.7,.012,z,s*.28,.008,s*(k?1.2:2)).rotation.y=k*.5
  else cyl(g,c[1],x,.012,z,s,.01,6)}
 merge(g);ground.add(g)}
let hadBomb=false,nextTick=0,hintText='',hintAt=0,vig,face,last=0
function frame(t){
 requestAnimationFrame(frame)
 const h=$('hint'),now=t/1000
 if(h.textContent!==hintText){hintText=h.textContent;hintAt=now;h.classList.remove('faded')}else if(now-hintAt>5)h.classList.add('faded')
 const on=running&&!$('hud').hidden&&$('modal').hidden,hot=on&&clock>0&&clock<5
 if(hot&&!vig)vig=add('vignette','');if(!hot&&vig){vig.remove();vig=null}
 if(hot&&now>nextTick){nextTick=now+Math.max(.14,clock/7);sound(1100-clock*90,.05,700)}
 const mine=on&&!watch&&countIn<=0&&holder===me&&!flight
 if(mine&&!hadBomb){Platform.haptic('heavy');add('gotBomb','',700)}
 if(on&&!flight)hadBomb=mine
 const p=on&&players[holder]
 if(p&&p.live&&visibleToMe(p)){face??=add('scared','',0,'😱');at(face,p.x+1.3,3,p.z)}else{face?.remove();face=null}
 if(on&&now-last>.04){last=now;for(const b of players)if(b.dash&&visibleToMe(b))at(add('','trail',360),b.x,1,b.z)}
}
requestAnimationFrame(frame)
}
