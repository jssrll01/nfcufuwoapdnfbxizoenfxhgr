import React,{useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {ScanLine,PenLine} from 'lucide-react'
import Scan from './pages/Scan.jsx'
import Write from './pages/Write.jsx'
import './styles.css'
class Boundary extends React.Component{state={bad:false}
static getDerivedStateFromError(){return{bad:true}}
render(){return this.state.bad?<main><p>Something broke.</p><button onClick={()=>location.reload()}>Reload</button></main>:this.props.children}}
function App(){
const[tab,setTab]=useState('Scan'),[ready,setReady]=useState(false)
useEffect(()=>{setReady(false);const t=setTimeout(()=>setReady(true),250);return()=>clearTimeout(t)},[tab])
const Page=tab==='Scan'?Scan:Write
return<><main key={tab}>{ready?<Page/>:<section><div className="sk"/><div className="sk"/></section>}</main>
<nav>{[['Scan',ScanLine],['Write',PenLine]].map(([n,I])=><button key={n} className={tab===n?'on':''} onClick={()=>setTab(n)}><I size={18}/> {n}</button>)}</nav></>}
const stop=e=>e.preventDefault()
addEventListener('contextmenu',stop);addEventListener('gesturestart',stop)
addEventListener('keydown',e=>{const k=e.key.toUpperCase();if(k==='F12'||((e.ctrlKey||e.metaKey)&&(k==='U'||(e.shiftKey&&'IJC'.includes(k)))))e.preventDefault()})
if('serviceWorker' in navigator&&import.meta.env.PROD)navigator.serviceWorker.register('/sw.js').catch(()=>{})
createRoot(document.getElementById('root')).render(<Boundary><App/></Boundary>)
