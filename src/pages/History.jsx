import {useState} from 'react'
import {Star,Trash2,Download,Search,Inbox,CircleCheck,CircleX,Play} from 'lucide-react'
import {Page,Empty,Seg,Count,useUI} from '../ui.jsx'
import {useSettings} from '../settings.jsx'
import {fmtSerial,ago,F} from '../records.js'
import {save,loadList,when,download} from '../store.js'
export default function History({to}){
const{s}=useSettings(),{toast,confirm}=useUI()
const[tab,setTab]=useState('scans'),[q,setQ]=useState(''),[fav,setFav]=useState(false)
const[d,setD]=useState(()=>({scans:loadList('scans'),writes:loadList('writes'),ops:loadList('ops')}))
const put=(k,l)=>{save(k,l);setD(p=>({...p,[k]:l}))}
const all=d[tab]
const rows=all.filter(x=>(!fav||x.fav)&&(!q||JSON.stringify(x).toLowerCase().includes(q.toLowerCase())))
const rate=d.ops.length?Math.round(d.ops.filter(o=>o.ok).length/d.ops.length*100):0
const del=id=>put(tab,all.filter(x=>x.id!==id))
const clear=async()=>{if(all.length&&await confirm('Delete all '+all.length+' entries in this list?',{title:'Clear list?',yes:'Delete'})){put(tab,[]);toast('Cleared','ok')}}
const exp=()=>{download('nfc-'+tab+'.json',JSON.stringify(all,null,1));toast('Exported','ok')}
const reuse=w=>{const it=Array.isArray(w.items)?w.items.filter(x=>x&&F[x.type]&&x.f):[];if(!it.length)return toast('This entry has no saved content','err');save('draft',{items:it});to('Write')}
const Del=({x})=><button className="ico" aria-label="Delete" onClick={()=>del(x.id)}><Trash2 size={18}/></button>
return<Page title="History" sub="Everything you scanned and wrote">
<div className="stats"><div><b><Count n={d.scans.length}/></b><small>Scans</small></div><div><b><Count n={d.writes.length}/></b><small>Writes</small></div><div><b><Count n={rate}/>%</b><small>Success</small></div></div>
<Seg value={tab} set={setTab} opts={[['scans','Scans'],['writes','Written'],['ops','Operations']]}/>
<div className="sbox"><Search size={18}/><input placeholder="Search this list" aria-label="Search history" value={q} onChange={e=>setQ(e.target.value)}/></div>
<div className="row">{tab==='scans'&&<button className={'mini'+(fav?' on':'')} onClick={()=>setFav(!fav)}><Star size={14}/>Favorites</button>}<button className="mini" onClick={exp} disabled={!all.length}><Download size={14}/>Export</button><button className="mini" onClick={clear} disabled={!all.length}><Trash2 size={14}/>Clear</button></div>
{rows.length===0&&<Empty icon={Inbox} text={all.length?'No matches':'Nothing here yet'}/>}
{rows.map(x=>tab==='scans'?<div className="card" key={x.id}>
<div className="rh"><b className="mono">{fmtSerial(x.serial,s)}</b><span><button className="ico" aria-label="Favorite" onClick={()=>put('scans',all.map(y=>y.id===x.id?{...y,fav:!y.fav}:y))}><Star size={18} className={x.fav?'fill':''}/></button><Del x={x}/></span></div>
{(Array.isArray(x.records)?x.records:[]).slice(0,3).map((r,i)=><p key={i}><small>{String(r&&r.kind)}</small> {String(r&&r.value)}</p>)}
<small>{ago(when(x))}</small></div>
:tab==='writes'?<div className="card" key={x.id}>
<div className="rh"><b>{String(x.type)}</b><span>{Array.isArray(x.items)&&<button className="ico" aria-label="Reuse" onClick={()=>reuse(x)}><Play size={18}/></button>}<Del x={x}/></span></div>
<p className="mute">{String(x.label||'')}</p><small>{ago(when(x))}</small></div>
:<div className="card" key={x.id}>
<div className="rh"><b>{x.ok?<CircleCheck size={16}/>:<CircleX size={16}/>} {String(x.mode)}</b><span><small>{ago(when(x))}</small><Del x={x}/></span></div>
{x.why&&<p className="mute">{String(x.why)}</p>}</div>)}
</Page>}
