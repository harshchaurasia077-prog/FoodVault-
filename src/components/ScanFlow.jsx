import {useEffect,useRef,useState} from 'react'
import {BrowserMultiFormatReader} from '@zxing/browser'
import {X,ScanLine,Camera,Loader2} from 'lucide-react'
import {lookupBarcode} from '../lib/openfoodfacts'
import {supabase} from '../lib/supabase'
const API=import.meta.env.VITE_API_BASE_URL
async function readExpiry(img){
 if(!API)return{error:'Backend address (VITE_API_BASE_URL) is not set.'}
 const {data}=await supabase.auth.getSession(),token=data.session?.access_token
 if(!token)return{error:'Your session expired. Please log in again.'}
 const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),30000)
 try{const r=await fetch(`${API}/api/expiry`,{method:'POST',signal:ctl.signal,headers:{'Content-Type':'application/json',Authorization:`Bearer ${token}`},body:JSON.stringify({image:img})})
  if(!r.ok){const j=await r.json().catch(()=>({}));return{error:j.detail||`Server error (${r.status}).`}}
  return await r.json()
 }catch(e){return{error:e.name==='AbortError'?'The AI took too long. Try again.':'Could not reach the FoodVault server. Check your connection and try again.'}}
 finally{clearTimeout(t)}}
function ScanFlow({onDone,onClose}){
 const vid=useRef(null),cv=useRef(null),stream=useRef(null),prod=useRef(null)
 const [phase,setPhase]=useState('start'),[msg,setMsg]=useState(null),[err,setErr]=useState(null)
 useEffect(()=>{let dead=false
  if(!navigator.mediaDevices?.getUserMedia){setErr('This browser cannot use the camera here (it needs HTTPS). Use the Manual tab.');return}
  navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}}}).then(s=>{
   if(dead){s.getTracks().forEach(t=>t.stop());return}
   stream.current=s;vid.current.srcObject=s;vid.current.play();setPhase('scan')})
  .catch(e=>setErr(e.name==='NotAllowedError'?'Camera permission was denied. Allow camera access in your browser settings and try again.':e.name==='NotFoundError'?'No camera found on this device. Use the Manual tab.':'Could not start the camera. Close other apps using it and try again.'))
  return()=>{dead=true;stream.current?.getTracks().forEach(t=>t.stop())}},[])
 const found=async code=>{setPhase('lookup');const r=await lookupBarcode(code);prod.current=r.error?{barcode:code,error:r.error}:r;setPhase('ready')}
 useEffect(()=>{if(phase!=='scan')return
  const reader=new BrowserMultiFormatReader();let stop=false
  const tick=()=>{if(stop)return;const v=vid.current,c=cv.current
   if(v&&v.videoWidth){c.width=960;c.height=Math.round(960*v.videoHeight/v.videoWidth);c.getContext('2d').drawImage(v,0,0,c.width,c.height)
    try{const res=reader.decodeFromCanvas(c);stop=true;found(res.getText());return}catch{}}
   setTimeout(tick,250)}
  tick();return()=>{stop=true}},[phase])
 const finish=r=>{const p=prod.current||{},lines=[];let warn=false
  if(p.name)lines.push(`Product details came from Open Food Facts: ${p.name}.`)
  else{warn=true;lines.push(p.error?`Product lookup failed (${p.error}) Please enter the name.`:p.barcode?`Barcode ${p.barcode} was not found in Open Food Facts. Please enter the name.`:'No barcode used. Please enter the name.')}
  if(r){if(r.confidence!=='high')warn=true;lines.push(`The AI read "${r.date_text}" (${r.confidence} confidence). Please check the date.`)}
  else{warn=true;lines.push('The expiry date was not read. Please enter it.')}
  onDone({barcode:p.barcode,name:p.name,brand:p.brand,category:p.category,image_url:p.image_url,expiry_date:r?.expiry_date||'',info:{lines,warn}})}
 const shoot=async()=>{const v=vid.current,c=cv.current,s=Math.min(1,1280/v.videoWidth)
  c.width=v.videoWidth*s;c.height=v.videoHeight*s;c.getContext('2d').drawImage(v,0,0,c.width,c.height)
  setPhase('analyzing');setMsg(null);const r=await readExpiry(c.toDataURL('image/jpeg',.85));setPhase('ready')
  if(r.error)return setMsg(r.error)
  if(!r.expiry_date)return setMsg(r.date_text?`I saw "${r.date_text}" but could not be sure what date it means. Retake the photo or enter the date manually.`:'I could not find a date in that photo. Move closer, add light and retake, or enter the date manually.')
  finish(r)}
 const p=prod.current,ok=phase==='ready'&&p?.name
 const border=phase==='scan'?'border-white/80':phase==='lookup'||phase==='analyzing'?'border-white animate-pulse':ok?'border-green-400':'border-amber-400'
 const guide=err||(phase==='start'?'Starting camera…':phase==='scan'?'Point the camera at the barcode. It scans automatically.':phase==='lookup'?'Barcode read. Looking up the product…':phase==='analyzing'?'Reading the expiry date…':
  ok?`✓ ${p.name}. Now hold the expiry date inside the frame and tap the shutter.`:p?.error?`Product lookup failed. You can still photograph the expiry date.`:`Barcode ${p?.barcode} is not in the database. You can still photograph the expiry date and enter the name next.`)
 return <div className="fixed inset-0 z-50 bg-black" role="dialog" aria-label="Smart scan">
  <video ref={video=>{vid.current=video}} className="absolute inset-0 w-full h-full object-cover" muted playsInline/><canvas ref={cv} className="hidden"/>
  <button onClick={onClose} aria-label="Close scanner" className="absolute top-4 right-4 z-10 p-3 rounded-full bg-black/50 text-white"><X size={22}/></button>
  {!err&&<div className={`absolute inset-x-6 top-1/2 -translate-y-1/2 h-44 border-4 rounded-2xl transition-colors pointer-events-none ${border}`}/>}
  <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/90 to-transparent p-5 pb-8 text-center text-white space-y-3">
   <p role="status" className="text-sm">{guide}</p>
   {msg&&<p role="alert" className="text-sm bg-red-500/90 rounded-xl p-3">{msg}</p>}
   {phase==='scan'&&<button onClick={()=>{prod.current={notFound:true};setPhase('ready')}} className="text-xs underline">No barcode? Skip to the expiry photo</button>}
   {(phase==='ready'||phase==='analyzing')&&<div className="flex items-center justify-center gap-4">
     <button onClick={shoot} disabled={phase==='analyzing'} aria-label="Take expiry photo" className="w-16 h-16 rounded-full bg-white grid place-items-center text-forest disabled:opacity-60">{phase==='analyzing'?<Loader2 className="animate-spin"/>:<Camera size={26}/>}</button>
     <button onClick={()=>finish(null)} disabled={phase==='analyzing'} className="text-sm underline disabled:opacity-50">Enter date manually</button></div>}
  </div></div>}
export default function ScanPanel({onDone}){const [open,setOpen]=useState(false)
 return <div className="bg-white border border-slate-200 rounded-2xl p-5 text-center space-y-3">
  <p className="text-sm text-slate-600">One go: scan the barcode, then photograph the expiry date. You confirm everything before it is saved.</p>
  <button onClick={()=>setOpen(true)} className="w-full flex items-center justify-center gap-2 bg-forest hover:bg-fresh text-white font-medium py-3 rounded-xl transition-colors"><ScanLine size={18}/>Start smart scan</button>
  {open&&<ScanFlow onClose={()=>setOpen(false)} onDone={r=>{setOpen(false);onDone(r)}}/>}</div>}
