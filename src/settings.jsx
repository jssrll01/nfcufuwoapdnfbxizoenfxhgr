import {createContext,useCallback,useContext,useEffect,useState} from 'react'
import {load,save} from './store.js'
export const DEF={card:'solid',tone:'navy',text:'m',dense:false,anim:'normal',rings:2,shape:'card',sound:true,vol:50,vibe:true,timeout:20,auto:true,serial:'colon',upper:true,type:'Text',confirmW:true,protect:false,saveWifi:true,limit:100,cap:144}
const clean=o=>Object.fromEntries(Object.keys(DEF).map(k=>[k,typeof o[k]===typeof DEF[k]?o[k]:DEF[k]]))
const Ctx=createContext(null)
export const useSettings=()=>useContext(Ctx)
export function SettingsProvider({children}){
const[s,setS]=useState(()=>clean(load('settings',{})))
const set=useCallback((k,v)=>setS(p=>{const n={...p,[k]:v};save('settings',n);return n}),[])
const reset=useCallback(()=>{setS({...DEF});save('settings',{...DEF})},[])
useEffect(()=>{const d=document.documentElement.dataset;d.card=s.card;d.tone=s.tone;d.text=s.text;d.dense=s.dense?'1':'0';d.anim=s.anim},[s])
return<Ctx.Provider value={{s,set,reset}}>{children}</Ctx.Provider>}
