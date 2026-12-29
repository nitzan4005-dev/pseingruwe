// Keyboard play (Chromebooks, Macs, tablets with a keyboard), the Android back button and app switching.
const heldKeys=new Set()
const moveKeys={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]}
function keyMove(){
 let x=0,z=0
 for(const k of heldKeys){x+=moveKeys[k][0];z+=moveKeys[k][1]}
 const d=H(x,z)||1
 joy=[x/d,z/d]
}
addEventListener('keydown',e=>{
 if(e.code==='Escape'){e.preventDefault();return goBack()}
 if(!running||!$('modal').hidden)return
 if(moveKeys[e.code]){e.preventDefault();heldKeys.add(e.code);keyMove()}
 else if(!e.repeat&&e.code==='Space'){e.preventDefault();action(4)}
 else if(!e.repeat&&e.code==='KeyE')usePower()
})
addEventListener('keyup',e=>{if(heldKeys.delete(e.code))keyMove()})
const clearTouch=resetInput
resetInput=()=>{heldKeys.clear();clearTouch()}

function goBack(){
 if(running)return pauseGame()
 if(ending!==null)return $('modal').hidden?undefined:home()
 if(!$('modal').hidden)return save.named?(room?quitRoom():closePanel()):Platform.minimize()
 Platform.minimize()
}
Platform.onBack(goBack)

document.addEventListener('visibilitychange',()=>{
 if(document.hidden){music.pause();ctx?.suspend()}
 else if(ctx){ctx.resume();if(running&&save.sound)music.play().catch(()=>{})}
})
