import {useState} from 'react'
import {useNfc,Stage} from '../useNfc.jsx'
import {build,size,supported} from '../nfc.js'
import {log} from '../store.js'
const F={Text:['Text'],URL:['Web address'],Contact:['Full name','Phone','Email'],'Wi-Fi':['Network name','Password'],Custom:['Data','MIME type']}
export default function Write(){
const n=useNfc(),[type,setType]=useState('Text'),[f,setF]=useState({}),[ask,setAsk]=useState(null)
let rec=null;try{rec=build(type,f)}catch{}
const write=()=>{try{const r=build(type,f);setAsk({text:'Overwrite the data on this tag?',yes:async()=>{if(await n.go('write',{records:[r]}))log('writes',{type,label:f.a})}})}catch(e){n.setNote(e.message)}}
const erase=()=>setAsk({text:'Erase this tag?',yes:()=>n.go('write',{records:[{recordType:'empty'}]})})
const lock=()=>setAsk({text:'Lock this tag permanently?',yes:()=>setAsk({text:'Final check. This can never be undone.',yes:()=>n.go('lock')})})
return<section><h1>Write a tag</h1><Stage n={n}/>
<div className="row">{Object.keys(F).map(k=><button key={k} className={k===type?'on':''} onClick={()=>{setType(k);setF({})}}>{k}</button>)}</div>
<div>{F[type].map((l,i)=>{const k='abc'[i];return<input key={type+k} placeholder={l} aria-label={l} type={l==='Password'?'password':'text'} value={f[k]||''} onChange={e=>setF({...f,[k]:e.target.value})}/>})}
<small>{rec?`About ${size(rec)} bytes`:'Fill in the fields to see the size'}</small></div>
<button className="go" disabled={!supported||n.busy} onClick={write}>Write tag</button>
<div className="row"><button disabled={!supported||n.busy} onClick={erase}>Erase</button><button disabled={!supported||n.busy} onClick={lock}>Lock</button></div>
{ask&&<div className="shade"><div className="card"><p>{ask.text}</p><div className="row"><button onClick={()=>setAsk(null)}>Cancel</button><button className="go" onClick={()=>{const y=ask.yes;setAsk(null);y()}}>Continue</button></div></div></div>}
</section>}
