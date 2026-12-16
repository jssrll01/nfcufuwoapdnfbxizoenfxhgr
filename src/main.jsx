import React,{useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {ScanLine,PenLine,Library as Lib,History as Hist,Settings as Cog,Nfc} from 'lucide-react'
import {SettingsProvider} from './settings.jsx'
import {UIProvider,useUI} from './ui.jsx'
import {supported} from './nfc.js'
import {wipe} from './store.js'
import {fx} from './feedback.js'
import Scan from './pages/Scan.jsx'
import Write from './pages/Write.jsx'
import Library from './pages/Library.jsx'
import History from './pages/History.jsx'
import Settings from './pages/Settings.jsx'
import './styles.css'
const TABS=[['Scan',ScanLine,Scan],['Write',PenLine,Write],['Library',Lib,Library],['History',Hist,History],['Settings',Cog,Settings]]
class Boundary extends React.Component{state={bad:false}
static getDerivedStateFromError(){return{bad:true}}
render(){return this.state.bad?<main><section className="page"><h1>Something broke</h1><p className="sub">Reload to continue. If it keeps happening, reset local data.</p><button className="go" onClick={()=>location.reload()}>Reload</button><button onClick={()=>{wipe();location.reload()}}>Reset local data and reload</button></section></main>:this.props.children}}
function App(){
const[tab,setTab]=useState('Scan'),[on,setOn]=useState(navigator.onLine),{toast}=useUI()
useEffect(()=>{
const a=()=>{setOn(true);toast('Back online','ok')},b=()=>{setOn(false);toast('Offline. Everything still works.')}
addEventListener('online',a);addEventListener('offline',b)
return()=>{removeEventListener('online',a);removeEventListener('offline',b)}},[toast])
useEffect(()=>{scrollTo(0,0)},[tab])
const View=TABS.find(t=>t[0]===tab)[2]
return<>
<main key={tab}><div className="top"><span className="brand"><Nfc size={20}/>NFC</span><span className="chip">{!on?'Offline':supported?'Web NFC ready':'No Web NFC'}</span></div><View to={setTab}/></main>
<nav><div className="nbs">{TABS.map(([n,I])=><button key={n} className={'nb'+(tab===n?' on':'')} aria-label={n} aria-current={tab===n} onClick={()=>{fx('tap');setTab(n)}}><I size={22}/>{n}</button>)}</div></nav></>}
const stop=e=>e.preventDefault()
addEventListener('contextmenu',stop);addEventListener('gesturestart',stop);addEventListener('dragstart',stop)
addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault()},{passive:false})
addEventListener('keydown',e=>{const k=e.key.toUpperCase();if(k==='F12'||((e.ctrlKey||e.metaKey)&&(k==='U'||['+','-','=','0'].includes(e.key)||(e.shiftKey&&'IJC'.includes(k)))))e.preventDefault()})
addEventListener('beforeinstallprompt',e=>{e.preventDefault();window.__ip=e})
if('serviceWorker' in navigator&&import.meta.env.PROD)navigator.serviceWorker.register('/sw.js').catch(()=>{})
createRoot(document.getElementById('root')).render(<Boundary><SettingsProvider><UIProvider><App/></UIProvider></SettingsProvider></Boundary>)
