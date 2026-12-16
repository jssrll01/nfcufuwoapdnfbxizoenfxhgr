import {createContext,useCallback,useContext,useEffect,useMemo,useRef,useState} from 'react'
import {Check,ChevronDown,Info,TriangleAlert} from 'lucide-react'
import {fx} from './feedback.js'
const U=createContext(null)
export const useUI=()=>useContext(U)
export const copyText=async t=>{try{await navigator.clipboard.writeText(t);return true}catch{return false}}
function Dlg({d,done}){
const[v,setV]=useState(d.val||'')
return<div className="shade" onClick={()=>done(null)}><div className="card dlg" role="dialog" aria-modal="true" onClick={e=>e.stopPropagation()}>
<h2>{d.title||'Please confirm'}</h2>{d.text&&<p>{d.text}</p>}
{d.ask&&<input autoFocus value={v} placeholder={d.ph||''} onChange={e=>setV(e.target.value)}/>}
{d.opts?<div className="col">{d.opts.map(([k,n])=><button key={k} onClick={()=>done(k)}>{n}</button>)}<button onClick={()=>done(null)}>Cancel</button></div>
:<div className="row"><button onClick={()=>done(null)}>Cancel</button><button className="go" onClick={()=>done(d.ask?v:true)}>{d.yes||'Continue'}</button></div>}
</div></div>}
export function UIProvider({children}){
const[ts,setTs]=useState([]),[d,setD]=useState(null)
const toast=useCallback((text,kind='info')=>{const id=Math.random();setTs(t=>[...t.slice(-2),{id,text,kind}]);setTimeout(()=>setTs(t=>t.filter(x=>x.id!==id)),3000)},[])
const confirm=useCallback((text,o={})=>new Promise(r=>setD({text,...o,r:v=>r(v===true)})),[])
const prompt=useCallback((title,val='',o={})=>new Promise(r=>setD({title,ask:1,val,...o,r})),[])
const choose=useCallback((title,opts)=>new Promise(r=>setD({title,opts,r})),[])
const api=useMemo(()=>({toast,confirm,prompt,choose}),[toast,confirm,prompt,choose])
const done=v=>{const r=d.r;setD(null);r(v)}
return<U.Provider value={api}>{children}
<div className="toasts" aria-live="polite">{ts.map(t=>{const I=t.kind==='err'?TriangleAlert:t.kind==='ok'?Check:Info;return<div key={t.id} className="toast"><I size={16}/>{t.text}</div>})}</div>
{d&&<Dlg d={d} done={done}/>}</U.Provider>}
export const Toggle=({on,set,label,hint})=><button className="tg" role="switch" aria-checked={on} onClick={()=>{fx('tap');set(!on)}}><span><b>{label}</b>{hint&&<small>{hint}</small>}</span><i className={on?'ck':''}><u/></i></button>
export const Seg=({value,opts,set})=><div className="seg" role="tablist">{opts.map(([k,n])=><button key={k} role="tab" aria-selected={k===value} className={k===value?'on':''} onClick={()=>{fx('tap');set(k)}}>{n}</button>)}</div>
export function Select({value,opts,set,label,ph}){
const[o,setO]=useState(false)
const cur=opts.find(x=>x[0]===value)
return<div className="sel">{label&&<div className="lab"><span>{label}</span></div>}
<button className="selb" aria-haspopup="listbox" aria-expanded={o} onClick={()=>setO(!o)}><span>{cur?cur[1]:(ph||String(value))}</span><ChevronDown size={16}/></button>
{o&&<><div className="veil" onClick={()=>setO(false)}/><ul className="menu" role="listbox">{opts.map(([k,n])=><li key={k}><button role="option" aria-selected={k===value} className={k===value?'on':''} onClick={()=>{fx('tap');set(k);setO(false)}}>{n}</button></li>)}</ul></>}</div>}
export function Slider({value,min,max,step=1,set,label,unit=''}){
const ref=useRef(null)
const pct=(value-min)/(max-min)*100
const move=e=>{const r=ref.current.getBoundingClientRect();const p=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width));set(Math.round((min+p*(max-min))/step)*step)}
return<div className="sld"><div className="lab"><span>{label}</span><b>{value}{unit}</b></div>
<div ref={ref} className="trk" role="slider" tabIndex={0} aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value}
onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);move(e)}} onPointerMove={e=>{if(e.buttons)move(e)}}
onKeyDown={e=>{if(e.key==='ArrowRight')set(Math.min(max,value+step));if(e.key==='ArrowLeft')set(Math.max(min,value-step))}}><i style={{width:pct+'%'}}/><u style={{left:pct+'%'}}/></div></div>}
export function Count({n}){
const[v,setV]=useState(0)
useEffect(()=>{
if(matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.dataset.anim==='off'){setV(n);return}
let f,t0
const step=t=>{t0=t0||t;const p=Math.min(1,(t-t0)/600);setV(Math.round(n*(1-Math.pow(1-p,3))));if(p<1)f=requestAnimationFrame(step)}
f=requestAnimationFrame(step)
return()=>cancelAnimationFrame(f)},[n])
return<>{v}</>}
export const Empty=({icon:I,text,children})=><div className="card empty"><I size={28} strokeWidth={1.4}/><p>{text}</p>{children}</div>
export function Page({title,sub,children}){
const[r,setR]=useState(false)
useEffect(()=>{const t=setTimeout(()=>setR(true),document.documentElement.dataset.anim==='off'?0:260);return()=>clearTimeout(t)},[])
return<section className="page"><header><h1>{title}</h1>{sub&&<p className="sub">{sub}</p>}</header>{r?children:<><div className="sk tall"/><div className="sk"/><div className="sk"/></>}</section>}
