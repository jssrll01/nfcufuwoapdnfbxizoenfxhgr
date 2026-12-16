import {useState} from 'react'
import {Copy,ExternalLink,Share2,BookmarkPlus,ScanLine,Info} from 'lucide-react'
import {Page,Count,copyText,useUI} from '../ui.jsx'
import {useNfc,Stage} from '../useNfc.jsx'
import {useSettings} from '../settings.jsx'
import {supported} from '../nfc.js'
import {loadList,log,addSaved,when} from '../store.js'
import {fmtSerial,ago} from '../records.js'
const TY={text:'Text',url:'URL','absolute-url':'URL'}
export default function Scan({to}){
const n=useNfc(),{s}=useSettings(),{toast}=useUI()
const[hist,setHist]=useState(()=>loadList('scans')),[cur,setCur]=useState(null)
const scan=async()=>{
const t=await n.go('scan')
if(t&&t!==true){
const seen=hist.filter(h=>h.serial===t.serial&&t.serial!=='Not exposed').length
setCur({...t,seen,ts:Date.now()})
if(s.auto){log('scans',{...t},s.limit);setHist(loadList('scans'))}}}
const cp=async v=>{const ok=await copyText(v);toast(ok?'Copied':'Copy was blocked by the browser',ok?'ok':'err')}
const keep=r=>{addSaved({name:String(r.value).slice(0,28),items:[{type:TY[r.kind],f:{a:r.value,b:'',c:''}}]});toast('Saved to Library','ok')}
const all=c=>fmtSerial(c.serial,s)+'\n'+c.records.map(r=>r.kind+': '+r.value).join('\n')
const day=new Date().toDateString()
const today=hist.filter(h=>new Date(when(h)).toDateString()===day).length
const uniq=new Set(hist.map(h=>h.serial)).size
return<Page title="Scan" sub="Read any NDEF tag you tap">
<Stage n={n}/>
<button className="go big" disabled={!supported||n.busy} onClick={scan}><ScanLine size={20}/>Start scan</button>
{!supported&&<div className="card note"><Info size={20}/><div><b>Web NFC is not available here</b><p className="mute">Use Chrome on an Android phone with NFC turned on. You can still build records in Write, keep them in Library and review History.</p><div className="row"><button className="mini" onClick={()=>to('Write')}>Open Write</button><button className="mini" onClick={()=>to('Library')}>Open Library</button></div></div></div>}
<div className="stats"><div><b><Count n={hist.length}/></b><small>Saved scans</small></div><div><b><Count n={uniq}/></b><small>Unique tags</small></div><div><b><Count n={today}/></b><small>Today</small></div></div>
{cur&&<div className="card">
<div className="rh"><b className="mono">{fmtSerial(cur.serial,s)}</b>{cur.seen>0&&<span className="chip">Seen {cur.seen}x before</span>}</div>
{cur.records.length?cur.records.map((r,i)=><div className="rec" key={i}><small>{r.kind}</small><p>{r.value}</p>
<div className="row"><button className="mini" onClick={()=>cp(r.value)}><Copy size={14}/>Copy</button>
{/^https?:\/\//i.test(r.value)&&<button className="mini" onClick={()=>window.open(r.value,'_blank','noopener,noreferrer')}><ExternalLink size={14}/>Open</button>}
{TY[r.kind]&&<button className="mini" onClick={()=>keep(r)}><BookmarkPlus size={14}/>Save</button>}</div></div>):<p className="mute">The tag is empty. No records found.</p>}
<div className="row"><button className="mini" onClick={()=>cp(all(cur))}><Copy size={14}/>Copy all</button>
{navigator.share&&<button className="mini" onClick={()=>navigator.share({title:'NFC tag',text:all(cur)}).catch(()=>{})}><Share2 size={14}/>Share</button>}</div></div>}
{hist.length>0&&<div className="col"><div className="rh"><h2>Recent</h2><button className="mini" onClick={()=>to('History')}>See all</button></div>
{hist.slice(0,3).map(h=><div className="card" key={h.id}><b className="mono">{fmtSerial(h.serial,s)}</b><small>{ago(when(h))}</small></div>)}</div>}
</Page>}
