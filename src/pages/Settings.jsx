import {useState} from 'react'
import {Download,Upload,Trash2,RotateCcw,CircleCheck,CircleX,Smartphone} from 'lucide-react'
import {Page,Toggle,Select,Slider,Seg,Count,useUI} from '../ui.jsx'
import {useSettings} from '../settings.jsx'
import {supported} from '../nfc.js'
import {F,cleanSaved} from '../records.js'
import {load,save,loadList,usage,wipe,download,pickText,when} from '../store.js'
const KEYS=['scans','writes','ops','saved','folders','settings']
const G=({t,children})=><div><div className="lab"><span>{t}</span></div>{children}</div>
export default function Settings(){
const{s,set,reset}=useSettings(),{toast,confirm}=useUI()
const[ip,setIp]=useState(!!window.__ip)
const kb=Math.max(1,Math.round(usage()/1024))
const exp=()=>{const o={v:1};KEYS.forEach(k=>{o[k]=load(k,k==='settings'?{}:[])});download('nfc-backup.json',JSON.stringify(o,null,1));toast('Backup exported','ok')}
const imp=async()=>{
const t=await pickText();if(!t)return
try{
const d=JSON.parse(t)
if(!d||typeof d!=='object'||Array.isArray(d))throw new Error('bad')
for(const k of ['scans','writes','ops']){
const cur=loadList(k),ids=new Set(cur.map(x=>x.id))
const add=(Array.isArray(d[k])?d[k]:[]).filter(x=>x&&typeof x==='object'&&!Array.isArray(x)&&!ids.has(x.id))
save(k,[...cur,...add].sort((a,b)=>when(b)-when(a)).slice(0,500))}
const sv=(Array.isArray(d.saved)?d.saved:[]).map(cleanSaved).filter(Boolean)
save('saved',[...sv,...loadList('saved')].slice(0,500))
const fs=new Set([...load('folders',['General']),...sv.map(x=>x.folder),...(Array.isArray(d.folders)?d.folders:[])].filter(x=>typeof x==='string'&&x))
fs.add('General');save('folders',[...fs])
if(d.settings&&typeof d.settings==='object'&&!Array.isArray(d.settings))save('settings',{...load('settings',{}),...d.settings})
toast('Backup imported. Reloading','ok');setTimeout(()=>location.reload(),700)
}catch{toast('That file is not a valid backup','err')}}
const clearHist=async()=>{if(await confirm('Scan, write and operation history will be deleted. Saved records stay.',{title:'Clear history?',yes:'Clear'})){['scans','writes','ops'].forEach(k=>save(k,[]));toast('History cleared','ok')}}
const wipeAll=async()=>{if(await confirm('Settings, library and history are deleted from this device.',{title:'Delete all data?',yes:'Delete all'})){wipe();location.reload()}}
const install=()=>{const e=window.__ip;if(!e)return;e.prompt();window.__ip=null;setIp(false)}
const diag=[['Web NFC available',supported],['Secure context (HTTPS)',window.isSecureContext],['Online',navigator.onLine],['Service worker supported','serviceWorker' in navigator],['Running as installed app',matchMedia('(display-mode: standalone)').matches]]
return<Page title="Settings" sub="Make it yours">
<div className="card"><h2>Appearance</h2>
<G t="Card style"><Seg value={s.card} set={v=>set('card',v)} opts={[['solid','Solid'],['outline','Outline'],['metal','Metallic']]}/></G>
<G t="Background"><Seg value={s.tone} set={v=>set('tone',v)} opts={[['navy','Navy'],['charcoal','Charcoal'],['slate','Slate']]}/></G>
<G t="Tag illustration"><Seg value={s.shape} set={v=>set('shape',v)} opts={[['card','Card'],['disc','Disc']]}/></G>
<G t="Text size"><Seg value={s.text} set={v=>set('text',v)} opts={[['s','Small'],['m','Medium'],['l','Large']]}/></G>
<G t="Animation speed"><Seg value={s.anim} set={v=>set('anim',v)} opts={[['off','Off'],['slow','Slow'],['normal','Normal'],['fast','Fast']]}/></G>
<G t="Signal rings"><Seg value={s.rings} set={v=>set('rings',v)} opts={[[1,'1'],[2,'2'],[3,'3']]}/></G>
<Toggle on={s.dense} set={v=>set('dense',v)} label="Compact layout" hint="Tighter spacing, more on screen"/></div>
<div className="card"><h2>Feedback</h2>
<Toggle on={s.sound} set={v=>set('sound',v)} label="Sound" hint="Short tones for start, success and failure"/>
<Slider label="Volume" value={s.vol} min={0} max={100} step={5} unit="%" set={v=>set('vol',v)}/>
<Toggle on={s.vibe} set={v=>set('vibe',v)} label="Vibration" hint="Where your device supports it"/></div>
<div className="card"><h2>Scanning</h2>
<Slider label="Timeout" value={s.timeout} min={5} max={60} step={5} unit=" s" set={v=>set('timeout',v)}/>
<Toggle on={s.auto} set={v=>set('auto',v)} label="Save scans to history"/>
<Select label="Serial format" value={s.serial} set={v=>set('serial',v)} opts={[['colon','04:A1:B2'],['dash','04-A1-B2'],['plain','04A1B2']]}/>
<Toggle on={s.upper} set={v=>set('upper',v)} label="Uppercase serial"/></div>
<div className="card"><h2>Writing</h2>
<Select label="Default record type" value={s.type} set={v=>set('type',v)} opts={Object.keys(F).map(k=>[k,k])}/>
<Toggle on={s.confirmW} set={v=>set('confirmW',v)} label="Confirm before overwrite"/>
<Toggle on={s.protect} set={v=>set('protect',v)} label="Protect mode" hint="Only write to tags that are empty"/>
<Toggle on={s.saveWifi} set={v=>set('saveWifi',v)} label="Save Wi-Fi passwords" hint="Off keeps them out of history and library"/>
<Select label="Entries kept per list" value={s.limit} set={v=>set('limit',v)} opts={[[25,'25'],[50,'50'],[100,'100'],[200,'200']]}/></div>
<div className="card"><h2>Data</h2><p className="mute">Stored on this device: <b><Count n={kb}/> KB</b></p>
<div className="row"><button className="mini" onClick={exp}><Download size={14}/>Export backup</button><button className="mini" onClick={imp}><Upload size={14}/>Import backup</button></div>
<div className="row"><button className="mini" onClick={clearHist}><Trash2 size={14}/>Clear history</button><button className="mini" onClick={async()=>{if(await confirm('All settings return to defaults.',{title:'Reset settings?',yes:'Reset'})){reset();toast('Settings reset','ok')}}}><RotateCcw size={14}/>Reset settings</button><button className="mini" onClick={wipeAll}><Trash2 size={14}/>Delete all data</button></div></div>
<div className="card"><h2>Diagnostics</h2>
{diag.map(([n,v])=><div className="rh" key={n}><span>{n}</span>{v?<CircleCheck size={18} color="#3b9bff"/>:<CircleX size={18} color="#8d99b3"/>}</div>)}
{ip&&<button className="mini go" onClick={install}><Smartphone size={14}/>Install app</button>}
<small>Web NFC cannot read tag type or capacity, so this app never claims them.</small></div>
</Page>}
