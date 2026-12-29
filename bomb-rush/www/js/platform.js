// Everything that differs between a web page and the Android / iOS apps.
// NativeKit is built from src/native.js by `npm run build`.
const SAVE_KEY='bomb19'
const Platform=(()=>{
 const kit=window.NativeKit,native=!!kit?.Capacitor.isNativePlatform()
 // Older web views have no randomUUID.
 crypto.randomUUID??=()=>'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16))
 // The system may clear web storage, so the apps keep a second copy of the progress.
 let restored=true
 if(native&&!localStorage.getItem(SAVE_KEY)){
  restored=false
  kit.Preferences.get({key:SAVE_KEY}).then(({value})=>{
   if(value){localStorage.setItem(SAVE_KEY,value);location.reload()}else restored=true
  }).catch(()=>{restored=true})
 }
 return {
  native,
  load(){
   try{return JSON.parse(localStorage.getItem(SAVE_KEY)||'{}')||{}}catch{return {}}
  },
  store(data){
   const value=JSON.stringify(data)
   localStorage.setItem(SAVE_KEY,value)
   if(native&&restored)kit.Preferences.set({key:SAVE_KEY,value}).catch(()=>{})
  },
  hebrew(){return /^(he|iw)\b/i.test(navigator.language||'')},
  // kind: light | medium | heavy | success | error
  haptic(kind){
   if(save.haptics===false)return
   if(!native)return void navigator.vibrate?.({light:12,medium:25,heavy:160,success:[40,60,40],error:220}[kind])
   const job=kind==='success'||kind==='error'?kit.Haptics.notification({type:kind.toUpperCase()}):kit.Haptics.impact({style:kind.toUpperCase()})
   job.catch(()=>{})
  },
  onBack(run){if(native)kit.App.addListener('backButton',run)},
  minimize(){if(native)kit.App.minimizeApp()}
 }
})()
