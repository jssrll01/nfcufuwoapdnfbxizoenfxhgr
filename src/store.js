export const load=(k,d)=>{try{const v=JSON.parse(localStorage.getItem('nfc.'+k));return v!=null&&Array.isArray(v)===Array.isArray(d)?v:d}catch{return d}}
export const save=(k,v)=>{try{localStorage.setItem('nfc.'+k,JSON.stringify(v))}catch{}}
export const log=(k,item)=>save(k,[{id:Date.now(),...item},...load(k,[])].slice(0,100))
