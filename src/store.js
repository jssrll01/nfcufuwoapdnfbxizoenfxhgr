const P='nfc.'
const ok=(v,d)=>v!=null&&typeof v===typeof d&&Array.isArray(v)===Array.isArray(d)
export const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(P+k));return ok(v,d)?v:d}catch{return d}}
export const save=(k,v)=>{try{localStorage.setItem(P+k,JSON.stringify(v));return true}catch{return false}}
export const loadList=k=>load(k,[]).filter(x=>x&&typeof x==='object'&&!Array.isArray(x))
export const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6)
export const when=x=>Number(x&&(x.ts||x.id))||0
export const log=(k,item,max=100)=>save(k,[{id:uid(),ts:Date.now(),...item},...loadList(k)].slice(0,max))
export const addSaved=it=>save('saved',[{id:uid(),ts:Date.now(),folder:'General',tags:[],pin:false,uses:0,...it},...loadList('saved')].slice(0,500))
export const usage=()=>{try{return Object.keys(localStorage).filter(k=>k.startsWith(P)).reduce((a,k)=>a+k.length+(localStorage.getItem(k)||'').length,0)*2}catch{return 0}}
export const wipe=()=>{try{Object.keys(localStorage).filter(k=>k.startsWith(P)).forEach(k=>localStorage.removeItem(k))}catch{}}
export const download=(name,text)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
export const pickText=()=>new Promise(res=>{const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=()=>{const f=i.files[0];if(!f)return res(null);const r=new FileReader();r.onload=()=>res(String(r.result));r.onerror=()=>res(null);r.readAsText(f)};i.click()})
