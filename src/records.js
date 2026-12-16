import {Type,Link,User,Wifi,Phone,Mail,MessageSquare,MapPin,Braces} from 'lucide-react'
import {build} from './nfc.js'
import {uid} from './store.js'
export const F={Text:['Text'],URL:['Web address'],Contact:['Full name','Phone','Email'],'Wi-Fi':['Network name','Password'],Phone:['Phone number'],Email:['Email address','Subject','Message'],SMS:['Phone number','Message'],Location:['Latitude','Longitude'],Custom:['Data','MIME type']}
export const ICON={Text:Type,URL:Link,Contact:User,'Wi-Fi':Wifi,Phone,Email:Mail,SMS:MessageSquare,Location:MapPin,Custom:Braces}
export const TEMPLATES=[
{n:'Website link',t:'URL',f:{a:'https://example.com'}},
{n:'Business card',t:'Contact',f:{a:'Jane Doe',b:'+1 555 0100',c:'jane@example.com'}},
{n:'Guest Wi-Fi',t:'Wi-Fi',f:{a:'Guest network',b:''}},
{n:'Call me',t:'Phone',f:{a:'+1 555 0100'}},
{n:'Email me',t:'Email',f:{a:'hello@example.com',b:'Hello',c:''}},
{n:'Meeting point',t:'Location',f:{a:'48.8584',b:'2.2945'}},
{n:'Text note',t:'Text',f:{a:'Hello from my tag'}}]
const num=a=>{const n=a.replace(/[^\d+]/g,'');if(n.replace(/\D/g,'').length<3)throw new Error('Enter a valid phone number.');return n}
export function make(type,f){
const a=(f.a||'').trim(),b=(f.b||'').trim(),c=(f.c||'').trim()
if(type==='Phone'){if(!a)throw new Error('Fill in the first field.');return build('URL',{a:'tel:'+num(a)})}
if(type==='SMS'){if(!a)throw new Error('Fill in the first field.');return build('URL',{a:'sms:'+num(a)+(b?'?body='+encodeURIComponent(b):'')})}
if(type==='Email'){if(!a)throw new Error('Fill in the first field.');if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(a))throw new Error('Enter a valid email address.')
const q=[b&&'subject='+encodeURIComponent(b),c&&'body='+encodeURIComponent(c)].filter(Boolean).join('&')
return build('URL',{a:'mailto:'+a+(q?'?'+q:'')})}
if(type==='Location'){if(!a)throw new Error('Fill in the first field.');const la=parseFloat(a),lo=parseFloat(b);if(!(Math.abs(la)<=90&&Math.abs(lo)<=180))throw new Error('Latitude is -90 to 90, longitude is -180 to 180.');return build('URL',{a:'geo:'+la+','+lo})}
return build(type,f)}
export const peek=(r,reveal,f)=>{
const k=r.mediaType||r.recordType
if(k==='application/vnd.wfa.wsc'){const p=(f&&f.b)||'';return 'Network '+((f&&f.a)||'')+', password '+(p?(reveal?p:'\u2022'.repeat(Math.min(p.length,12))):'none')}
const t=typeof r.data==='string'?r.data:new TextDecoder().decode(r.data)
return t.length>160?t.slice(0,160)+'...':t}
export const fmtSerial=(sn,o)=>{
if(!sn||sn==='Not exposed')return 'Not exposed'
const v=o.upper?String(sn).toUpperCase():String(sn).toLowerCase()
return o.serial==='plain'?v.replace(/:/g,''):o.serial==='dash'?v.replace(/:/g,'-'):v}
export const ago=t=>{const s=Math.max(0,(Date.now()-t)/1000);if(s<60)return 'just now';if(s<3600)return Math.floor(s/60)+' min ago';if(s<86400)return Math.floor(s/3600)+' h ago';if(s<604800)return Math.floor(s/86400)+' d ago';return new Date(t).toLocaleDateString()}
export const cleanSaved=i=>{
if(!i||!Array.isArray(i.items))return null
const items=i.items.filter(x=>x&&F[x.type]&&x.f&&typeof x.f==='object').slice(0,10).map(x=>({type:x.type,f:{a:String(x.f.a||''),b:String(x.f.b||''),c:String(x.f.c||'')}}))
if(!items.length)return null
return{id:uid(),ts:Date.now(),name:String(i.name||'Imported').slice(0,60),items,folder:String(i.folder||'General').slice(0,30),tags:Array.isArray(i.tags)?i.tags.map(String).slice(0,8):[],pin:!!i.pin,uses:Number(i.uses)||0}}
