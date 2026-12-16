import {useEffect,useRef,useState} from 'react'
import {CircleCheck,CircleX,Nfc,Radio} from 'lucide-react'
import {run,explain,supported} from './nfc.js'
import {log} from './store.js'
import {fx} from './feedback.js'
import {useSettings} from './settings.jsx'
import {TagArt} from './art.jsx'
const DONE={scan:'Tag read',write:'Tag written',lock:'Tag locked'}
export function useNfc(){
const{s}=useSettings()
const[st,setSt]=useState('idle'),[note,setNote]=useState(supported?'Ready when you are':'Web NFC needs Chrome on Android. Records, library and history still work here.')
const ref=useRef(null)
useEffect(()=>()=>ref.current?.abort(),[])
const go=async(mode,msg,opt={})=>{
if(ref.current)return
const c=new AbortController();ref.current=c;setSt('busy')
setNote(mode==='scan'?'Hold a tag against the back of your phone':'Hold the tag steady against the back of your phone')
const t=setTimeout(()=>c.abort(new DOMException('','TimeoutError')),s.timeout*1000)
fx('start')
const op=opt.label||mode
try{
const out=await run(mode,c.signal,msg,opt)
setSt('ok');setNote(opt.label==='erase'?'Tag erased':DONE[mode]);log('ops',{mode:op,ok:true},s.limit);fx('ok')
return out||true
}catch(e){
const er=c.signal.aborted?c.signal.reason:e
let m=explain(er||e)
if(er&&er.name==='NotAllowedError'&&opt.overwrite===false)m='Blocked. NFC permission was denied, or the tag already has data and protect mode is on.'
const gone=er&&er.name==='AbortError'
setSt(gone?'idle':'err');setNote(m)
if(!gone){log('ops',{mode:op,ok:false,why:m},s.limit);fx('err')}
}finally{clearTimeout(t);c.abort();ref.current=null}}
return{st,busy:st==='busy',note,setNote,go,cancel:()=>ref.current?.abort(),secs:s.timeout}}
export function Stage({n}){
const{s}=useSettings()
const I=n.st==='ok'?CircleCheck:n.st==='err'?CircleX:n.busy?Radio:Nfc
return<>
<div className={'card tag '+n.st+(n.busy?' busy':'')}>{n.busy&&<><i/>{s.rings>1&&<i/>}{s.rings>2&&<i/>}</>}<TagArt shape={s.shape}/></div>
{n.busy&&<div className="prog" aria-hidden="true"><b style={{animationDuration:n.secs+'s'}}/></div>}
<p className="status" role="status" key={n.note}><I size={18}/>{n.note}</p>
{n.busy&&<button onClick={n.cancel}>Cancel</button>}</>}
