import {useState} from 'react'
import {Search,Pin,PinOff,Play,Pencil,Tag,Copy,Trash2,FolderPlus,FolderInput,Download,Upload,Inbox} from 'lucide-react'
import {Page,Empty,Select,useUI} from '../ui.jsx'
import {F,ICON,cleanSaved,ago} from '../records.js'
import {load,save,loadList,uid,when,download,pickText} from '../store.js'
export default function Library({to}){
const{toast,confirm,prompt,choose}=useUI()
const[list,setList]=useState(()=>loadList('saved'))
const[folders,setFolders]=useState(()=>{const a=load('folders',['General']).filter(x=>typeof x==='string'&&x);return a.includes('General')?a:['General',...a]})
const[q,setQ]=useState(''),[fold,setFold]=useState('All'),[sort,setSort]=useState('new'),[tag,setTag]=useState('')
const put=l=>{setList(l);save('saved',l)},putF=a=>{setFolders(a);save('folders',a)}
const patch=(id,o)=>put(list.map(x=>x.id===id?{...x,...o}:x))
const tg=x=>Array.isArray(x.tags)?x.tags:[]
const view=list.filter(x=>Array.isArray(x.items)&&x.items.length&&x.items.every(i=>i&&F[i.type]&&i.f))
const tags=[...new Set(view.flatMap(tg))]
const text=x=>[x.name,...tg(x),...x.items.map(i=>i.type+' '+(i.f.a||''))].join(' ').toLowerCase()
const shown=view.filter(x=>(fold==='All'||x.folder===fold)&&(!tag||tg(x).includes(tag))&&(!q||text(x).includes(q.toLowerCase())))
.sort((a,b)=>(b.pin?1:0)-(a.pin?1:0)||(sort==='az'?String(a.name).localeCompare(String(b.name)):sort==='used'?(b.uses||0)-(a.uses||0):when(b)-when(a)))
const use=x=>{save('draft',{items:x.items});patch(x.id,{uses:(x.uses||0)+1});to('Write')}
const rename=async x=>{const r=await prompt('Rename record',String(x.name||''));if(r&&r.trim())patch(x.id,{name:r.trim().slice(0,40)})}
const tagIt=async x=>{const r=await prompt('Tags, separated by commas',tg(x).join(', '));if(r!==null)patch(x.id,{tags:r.split(',').map(t=>t.trim().toLowerCase()).filter(Boolean).slice(0,8)})}
const move=async x=>{const r=await choose('Move to folder',folders.map(f=>[f,f]));if(r)patch(x.id,{folder:r})}
const dup=x=>{put([{...x,id:uid(),ts:Date.now(),name:String(x.name)+' copy',pin:false,uses:0},...list]);toast('Duplicated','ok')}
const del=async x=>{if(await confirm('Delete "'+x.name+'"?',{title:'Delete record?',yes:'Delete'})){put(list.filter(y=>y.id!==x.id));toast('Deleted','ok')}}
const newF=async()=>{const r=await prompt('Folder name');if(r===null)return;const v=r.trim().slice(0,30);if(!v||v==='All'||folders.includes(v))return toast('Pick a new folder name','err');putF([...folders,v]);setFold(v)}
const delF=async()=>{if(!await confirm('Records in "'+fold+'" move to General.',{title:'Delete folder?',yes:'Delete'}))return;put(list.map(x=>x.folder===fold?{...x,folder:'General'}:x));putF(folders.filter(f=>f!==fold));setFold('All')}
const exp=()=>{download('nfc-library.json',JSON.stringify({saved:view,folders},null,1));toast('Library exported','ok')}
const imp=async()=>{
const t=await pickText();if(!t)return
try{
const d=JSON.parse(t)
const add=(Array.isArray(d.saved)?d.saved:[]).map(cleanSaved).filter(Boolean)
if(!add.length)throw new Error('empty')
const extra=Array.isArray(d.folders)?d.folders.filter(x=>typeof x==='string'&&x).slice(0,50):[]
putF([...new Set([...folders,...add.map(x=>x.folder),...extra])])
put([...add,...list].slice(0,500))
toast('Imported '+add.length+' records','ok')
}catch{toast('That file is not a valid library export','err')}}
const canDel=fold!=='All'&&fold!=='General'
return<Page title="Library" sub="Saved records, folders and tags">
<div className="sbox"><Search size={18}/><input placeholder="Search name, tag or content" aria-label="Search library" value={q} onChange={e=>setQ(e.target.value)}/></div>
<div className="scroll">{['All',...folders].map(f=><button key={f} className={f===fold?'on':''} onClick={()=>setFold(f)}>{f+' '+(f==='All'?view.length:view.filter(x=>x.folder===f).length)}</button>)}<button onClick={newF}><FolderPlus size={16}/>New folder</button></div>
{tags.length>0&&<div className="scroll">{tags.map(t=><button key={t} className={'mini'+(t===tag?' on':'')} onClick={()=>setTag(t===tag?'':t)}>#{t}</button>)}</div>}
<Select label="Sort by" value={sort} set={setSort} opts={[['new','Newest'],['az','Name A to Z'],['used','Most used']]}/>
<div className="row"><button className="mini" onClick={exp} disabled={!view.length}><Download size={14}/>Export</button><button className="mini" onClick={imp}><Upload size={14}/>Import</button>{canDel&&<button className="mini" onClick={delF}><Trash2 size={14}/>Delete folder</button>}</div>
{shown.length===0&&<Empty icon={Inbox} text={view.length?'No records match':'Your library is empty. Save a record from Write or Scan.'}><button className="mini" onClick={()=>to('Write')}>Open Write</button></Empty>}
{shown.map(x=><div className="card" key={x.id}>
<div className="rh"><b>{String(x.name||'Untitled')}</b><span className="chip">{String(x.folder||'General')}</span></div>
<div className="chips">{x.items.map((i,k)=>{const I=ICON[i.type];return<span className="chip" key={k}><I size={12}/>{i.type}</span>})}</div>
<p className="mute">{String(x.items[0].f.a||'').slice(0,60)}</p>
{tg(x).length>0&&<small>{tg(x).map(t=>'#'+t).join(' ')}</small>}
<small>Used {x.uses||0} times · {ago(when(x))}</small>
<div className="row"><button className="mini go" onClick={()=>use(x)}><Play size={14}/>Use</button>
<button className="ico" aria-label="Pin" onClick={()=>patch(x.id,{pin:!x.pin})}>{x.pin?<PinOff size={18}/>:<Pin size={18}/>}</button>
<button className="ico" aria-label="Rename" onClick={()=>rename(x)}><Pencil size={18}/></button>
<button className="ico" aria-label="Tags" onClick={()=>tagIt(x)}><Tag size={18}/></button>
<button className="ico" aria-label="Move to folder" onClick={()=>move(x)}><FolderInput size={18}/></button>
<button className="ico" aria-label="Duplicate" onClick={()=>dup(x)}><Copy size={18}/></button>
<button className="ico" aria-label="Delete" onClick={()=>del(x)}><Trash2 size={18}/></button></div></div>)}
</Page>}
