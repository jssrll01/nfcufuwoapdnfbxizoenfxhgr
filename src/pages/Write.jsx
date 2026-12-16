import {useState} from 'react'
import {Eye,EyeOff,Plus,Trash2,ArrowUp,ArrowDown,PenLine,Eraser,Lock,Save,RotateCcw,Info} from 'lucide-react'
import {Page,Select,useUI} from '../ui.jsx'
import {useNfc,Stage} from '../useNfc.jsx'
import {useSettings} from '../settings.jsx'
import {supported,size} from '../nfc.js'
import {F,ICON,TEMPLATES,make,peek} from '../records.js'
import {load,save,loadList,log,addSaved} from '../store.js'
const CAPS=[[48,'Ultralight, 48 bytes'],[144,'NTAG213, 144 bytes'],[504,'NTAG215, 504 bytes'],[888,'NTAG216, 888 bytes'],[1024,'1 KB tag']]
export default function Write(){
const n=useNfc(),{s,set}=useSettings(),{toast,confirm,prompt}=useUI()
const d0=useState(()=>{const d=load('draft',null);if(d)save('draft',null);return d})[0]
const it0=Array.isArray(d0&&d0.items)?d0.items.filter(x=>x&&F[x.type]&&x.f&&typeof x.f==='object'):[]
const[type,setType]=useState(it0.length===1?it0[0].type:F[s.type]?s.type:'Text')
const[f,setF]=useState(it0.length===1?it0[0].f:{})
const[q,setQ]=useState(it0.length>1?it0:[])
const[rev,setRev]=useState(false),[recent,setRecent]=useState(()=>loadList('writes'))
const items=q.length?q:[{type,f}]
let recs=[],bad=''
try{recs=items.map(i=>make(i.type,i.f))}catch(e){bad=e.message}
const bytes=recs.reduce((a,r)=>a+size(r),0)
const clean=i=>i.type==='Wi-Fi'&&!s.saveWifi?{...i,f:{...i.f,b:''}}:i
const lbl=String(items[0].f.a||'').slice(0,40)
const pick=(t,fv)=>{setType(t);setF(fv||{})}
const add=()=>{try{make(type,f)}catch(e){return toast(e.message,'err')}setQ([...q,{type,f}]);setF({});toast('Added to message','ok')}
const mv=(i,k)=>{const a=[...q],j=i+k;if(j<0||j>=a.length)return;const t=a[i];a[i]=a[j];a[j]=t;setQ(a)}
const write=async()=>{
if(bad||!recs.length)return toast(bad||'Add something to write first','err')
if(bytes>s.cap&&!await confirm('About '+bytes+' bytes against the '+s.cap+' byte tag size you set. Try anyway?',{title:'May not fit',yes:'Try anyway'}))return
if(s.confirmW&&!s.protect&&!await confirm('Everything on the tag is replaced.',{title:'Overwrite tag?',yes:'Write'}))return
const ok=await n.go('write',{records:recs},{overwrite:!s.protect})
if(ok){log('writes',{type:items.length>1?items.length+' records':items[0].type,label:lbl,items:items.map(clean)},s.limit);setRecent(loadList('writes'))}}
const erase=async()=>{if(await confirm('Everything on the tag will be removed.',{title:'Erase tag?',yes:'Erase'}))n.go('write',{records:[{recordType:'empty'}]},{label:'erase',overwrite:true})}
const lock=async()=>{
if(!await confirm('A locked tag can never be written or erased again.',{title:'Lock tag permanently?'}))return
if(!await confirm('Last check. This cannot be undone.',{title:'Really lock it?',yes:'Lock forever'}))return
n.go('lock',null,{label:'lock'})}
const keep=async()=>{
if(bad)return toast(bad,'err')
const name=await prompt('Name this record',lbl||items[0].type)
if(name===null||!name.trim())return
addSaved({name:name.trim().slice(0,40),items:items.map(clean)});toast('Saved to Library','ok')}
const reuse=w=>{const it=(Array.isArray(w.items)?w.items:[]).filter(x=>x&&F[x.type]&&x.f);if(!it.length)return toast('Nothing to reuse','err');if(it.length===1){pick(it[0].type,{...it[0].f});setQ([])}else setQ(it)}
return<Page title="Write" sub="Build a record, preview it, then tap to write">
<Stage n={n}/>
{!supported&&<div className="card note"><Info size={20}/><div><b>Writing needs Web NFC</b><p className="mute">Open this app in Chrome on Android to write. Building and saving records works everywhere.</p></div></div>}
<Select label="Templates" ph="Start from a template" value="" opts={TEMPLATES.map((t,i)=>[i,t.n])} set={i=>pick(TEMPLATES[i].t,{...TEMPLATES[i].f})}/>
<div className="scroll">{Object.keys(F).map(k=>{const I=ICON[k];return<button key={k} className={k===type?'on':''} onClick={()=>pick(k)}><I size={16}/>{k}</button>})}</div>
<div className="card">{F[type].map((l,i)=>{const k='abc'[i],pw=l==='Password';return<div className="pw" key={type+k}><input placeholder={l} aria-label={l} autoComplete="off" type={pw&&!rev?'password':'text'} value={f[k]||''} onChange={e=>setF({...f,[k]:e.target.value})}/>{pw&&<button className="ico" aria-label="Show or hide password" onClick={()=>setRev(!rev)}>{rev?<EyeOff size={18}/>:<Eye size={18}/>}</button>}</div>})}
<div className="row"><button className="mini" onClick={add}><Plus size={14}/>Add to message</button><button className="mini" onClick={()=>setF({})}><RotateCcw size={14}/>Clear form</button></div></div>
{q.length>0&&<div className="card"><div className="rh"><h2>Message ({q.length})</h2><button className="mini" onClick={()=>setQ([])}>Clear all</button></div>
{q.map((x,i)=>{const I=ICON[x.type];return<div className="qi" key={i}><I size={16}/><span>{x.type}: {String(x.f.a||'').slice(0,22)}</span><span><button className="ico" aria-label="Move up" disabled={i===0} onClick={()=>mv(i,-1)}><ArrowUp size={16}/></button><button className="ico" aria-label="Move down" disabled={i===q.length-1} onClick={()=>mv(i,1)}><ArrowDown size={16}/></button><button className="ico" aria-label="Remove" onClick={()=>setQ(q.filter((_,j)=>j!==i))}><Trash2 size={16}/></button></span></div>})}</div>}
<div className="card"><div className="rh"><h2>Preview</h2><span className="chip">{recs.length} record{recs.length===1?'':'s'}</span></div>
{recs.length?recs.map((r,i)=><div className="rec" key={i}><small>{r.mediaType||r.recordType} · {size(r)} bytes</small><p>{peek(r,rev,items[i].f)}</p></div>):<p className="mute">{bad&&f.a?bad:'Fill in the fields to see a preview'}</p>}
<div className="fit"><i style={{width:Math.min(100,bytes/s.cap*100)+'%'}}/></div><small>About {bytes} of {s.cap} bytes</small></div>
<Select label="Tag size you expect (the browser cannot read it)" value={s.cap} opts={CAPS} set={v=>set('cap',v)}/>
<button className="go big" disabled={!supported||n.busy} onClick={write}><PenLine size={20}/>Write tag</button>
<div className="row"><button disabled={!supported||n.busy} onClick={erase}><Eraser size={16}/>Erase</button><button disabled={!supported||n.busy} onClick={lock}><Lock size={16}/>Lock</button><button onClick={keep}><Save size={16}/>Save</button></div>
{recent.length>0&&<div className="col"><h2>Recently written</h2><div className="scroll">{recent.slice(0,5).map(w=><button key={w.id} className="mini" onClick={()=>reuse(w)}>{String(w.type)}: {String(w.label||'').slice(0,14)}</button>)}</div></div>}
</Page>}
