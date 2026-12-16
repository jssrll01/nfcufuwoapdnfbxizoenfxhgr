import {useEffect,useRef,useState} from 'react'
import {Nfc} from 'lucide-react'
import {run,explain,supported} from './nfc.js'
import {log} from './store.js'
export function useNfc(){
const[busy,setBusy]=useState(false),[note,setNote]=useState(supported?'Ready':'Web NFC needs Chrome on Android. You can still build records and view history.')
const ref=useRef(null)
useEffect(()=>()=>ref.current?.abort(),[])
const go=async(mode,msg)=>{
const c=new AbortController();ref.current=c;setBusy(true);setNote('Hold the tag to the back of your phone')
const t=setTimeout(()=>c.abort(new DOMException('','TimeoutError')),20000)
try{const out=await run(mode,c.signal,msg);setNote(mode+' complete');log('ops',{mode,ok:true});return out||true}
catch(e){setNote(explain(c.signal.aborted?c.signal.reason:e));log('ops',{mode,ok:false})}
finally{clearTimeout(t);c.abort();setBusy(false)}}
return{busy,note,setNote,go,cancel:()=>ref.current?.abort()}}
export const Stage=({n})=><><div className={'card tag'+(n.busy?' busy':'')}>{n.busy&&<><i/><i/></>}<Nfc size={72} strokeWidth={1.2}/></div>
<p role="status">{n.note}</p>{n.busy&&<button onClick={n.cancel}>Cancel</button>}</>
