import {useEffect,useRef,useState} from 'react'
import {BrowserMultiFormatReader} from '@zxing/browser'
import {X} from 'lucide-react'
export default function BarcodeScanner({onDetect,onClose}){
 const video=useRef(null),[err,setErr]=useState(null)
 useEffect(()=>{let controls,done=false
  new BrowserMultiFormatReader().decodeFromVideoDevice(undefined,video.current,(res,_e,c)=>{if(res&&!done){done=true;c.stop();onDetect(res.getText())}})
   .then(c=>{controls=c;if(done)c.stop()})
   .catch(e=>setErr(e.name==='NotAllowedError'?'Camera permission was denied. Allow camera access in your browser settings, or type the barcode instead.':`Could not start the camera (${e.name||'error'}). You can type the barcode instead.`))
  return()=>{done=true;controls?.stop()}},[])
 return <div className="fixed inset-0 z-50 bg-black flex flex-col" role="dialog" aria-label="Barcode scanner">
  <button onClick={onClose} aria-label="Close scanner" className="absolute top-4 right-4 z-10 p-3 rounded-full bg-white/20 text-white"><X size={22}/></button>
  <video ref={video} className="flex-1 w-full object-cover" muted playsInline/>
  <div className="absolute inset-x-8 top-1/2 -translate-y-1/2 h-40 border-2 border-fresh rounded-2xl pointer-events-none"/>
  <p className="absolute bottom-8 inset-x-4 text-center text-white text-sm">{err||'Point the camera at the barcode'}</p></div>}
