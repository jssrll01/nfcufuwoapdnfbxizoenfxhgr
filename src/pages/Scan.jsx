import {useState} from 'react'
import {useNfc,Stage} from '../useNfc.jsx'
import {supported} from '../nfc.js'
import {load,log} from '../store.js'
export default function Scan(){
const n=useNfc(),[hist,setHist]=useState(()=>load('scans',[]))
const scan=async()=>{const t=await n.go('scan');if(t){log('scans',t);setHist(load('scans',[]))}}
return<section><h1>Scan a tag</h1><Stage n={n}/>
<button className="go" disabled={!supported||n.busy} onClick={scan}>Start scan</button>
{hist.length>0&&<h2>History</h2>}
{hist.slice(0,10).map(t=><div className="card" key={t.id}><b>{t.serial}</b>
{t.records?.length?t.records.map((r,i)=><p key={i}>{r.kind}: {r.value}</p>):<p>No records</p>}
<small>{new Date(t.id).toLocaleString()}</small></div>)}</section>}
