import {load} from './store.js'
let ctx
const SEQ={start:[[660,.07]],ok:[[660,.08],[880,.14]],err:[[300,.14],[220,.2]],tap:[[540,.03]]}
const VIB={start:[15],ok:[20,40,20],err:[70,50,70],tap:[8]}
export function fx(kind){
const s=load('settings',{})
try{if(s.vibe!==false&&navigator.vibrate)navigator.vibrate(VIB[kind]||10)}catch{}
if(s.sound===false)return
try{
const A=window.AudioContext||window.webkitAudioContext
if(!A)return
ctx=ctx||new A()
if(ctx.state==='suspended')ctx.resume()
const v=Math.max(.0002,(typeof s.vol==='number'?s.vol:50)/100*.25)
let t=ctx.currentTime
for(const[f,d]of SEQ[kind]||[]){const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=f;o.connect(g);g.connect(ctx.destination);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.start(t);o.stop(t+d);t+=d}
}catch{}}
