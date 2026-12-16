export const supported=typeof window!=='undefined'&&'NDEFReader' in window
const enc=new TextEncoder()
const tlv=(t,v)=>[t>>8,t&255,v.length>>8,v.length&255,...v]
const wifi=(ssid,pass)=>new Uint8Array(tlv(0x100e,[...tlv(0x1026,[1]),...tlv(0x1045,[...enc.encode(ssid)]),
...tlv(0x1003,[0,pass?32:1]),...tlv(0x100f,[0,pass?8:1]),...tlv(0x1027,[...enc.encode(pass)]),...tlv(0x1020,[255,255,255,255,255,255])]))
const mime=(mediaType,s)=>({recordType:'mime',mediaType,data:typeof s==='string'?enc.encode(s):s})
const esc=s=>s.replace(/([\\;,])/g,'\\$1').replace(/\n/g,'\\n')
export function build(type,f){
const a=(f.a||'').trim(),b=f.b||'',c=f.c||''
if(!a)throw new Error('Fill in the first field.')
if(type==='Text')return{recordType:'text',data:a}
if(type==='URL')return{recordType:'url',data:/^[a-z][a-z0-9+.-]*:/i.test(a)?a:'https://'+a}
if(type==='Contact')return mime('text/vcard',`BEGIN:VCARD\r\nVERSION:3.0\r\nFN:${esc(a)}\r\nTEL:${esc(b)}\r\nEMAIL:${esc(c)}\r\nEND:VCARD`)
if(type==='Wi-Fi'){if(b&&b.length<8)throw new Error('Password needs 8 or more characters.');return mime('application/vnd.wfa.wsc',wifi(a,b))}
return mime(b.trim()||'application/json',a)}
export const size=r=>(typeof r.data==='string'?enc.encode(r.data).length:r.data.byteLength)+(r.mediaType||'').length+8
export function decode(r){
const kind=r.mediaType||r.recordType
if(kind==='application/vnd.wfa.wsc')return{kind:'Wi-Fi',value:'Credentials (password hidden)'}
if(!r.data)return{kind,value:'Empty'}
try{return{kind,value:new TextDecoder(r.encoding||'utf-8').decode(r.data)}}catch{return{kind,value:r.data.byteLength+' bytes'}}}
export const explain=e=>({NotAllowedError:'NFC permission denied. Allow it in site settings.',
NotSupportedError:'No usable NFC adapter, or this tag is not supported.',
NotReadableError:'Cannot reach NFC. Turn NFC on and retry.',
NetworkError:'Transfer failed. The tag may be read-only, too small or moved away.',
AbortError:'Cancelled.',TimeoutError:'Timed out. Tap the button and try again.'}[e.name]||e.message)
export async function run(mode,signal,message,opt={}){
const n=new window.NDEFReader()
if(mode==='write')return n.write(message,{signal,overwrite:opt.overwrite!==false})
if(mode==='lock')return n.makeReadOnly({signal})
return new Promise((ok,no)=>{
signal.addEventListener('abort',()=>no(signal.reason))
n.onreading=e=>ok({serial:e.serialNumber||'Not exposed',records:e.message.records.map(decode)})
n.onreadingerror=()=>no(new Error('Tag found but unreadable. It may be unsupported.'))
n.scan({signal}).catch(no)})}
