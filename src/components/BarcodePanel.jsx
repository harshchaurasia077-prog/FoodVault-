import {useState} from 'react'
import {ScanLine} from 'lucide-react'
import BarcodeScanner from './BarcodeScanner'
import {lookupBarcode} from '../lib/openfoodfacts'
export default function BarcodePanel({onFound}){
 const [scan,setScan]=useState(false),[code,setCode]=useState(''),[busy,setBusy]=useState(false),[msg,setMsg]=useState(null)
 const run=async c=>{setBusy(true);setMsg(null);const r=await lookupBarcode(c);setBusy(false)
  if(r.error)return setMsg({bad:1,t:r.error})
  if(r.notFound){onFound({barcode:r.barcode});return setMsg({bad:1,t:`No product found for ${r.barcode}. The barcode is filled in below. Enter the details manually and save.`})}
  onFound(r);setMsg({t:'Product found. Check the details below, add the expiry date and save.'})}
 return <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
  <button onClick={()=>setScan(true)} className="w-full flex items-center justify-center gap-2 bg-forest hover:bg-fresh text-white font-medium py-3 rounded-xl transition-colors"><ScanLine size={18}/>Scan with camera</button>
  <form onSubmit={e=>{e.preventDefault();!busy&&run(code)}} className="flex gap-2"><input inputMode="numeric" aria-label="Barcode number" placeholder="Or type the barcode number" value={code} onChange={e=>setCode(e.target.value)} className="flex-1 rounded-xl border border-slate-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-fresh"/>
   <button disabled={busy} className="px-4 rounded-xl border border-slate-300 text-sm font-medium hover:bg-slate-50 disabled:opacity-60">{busy?'Looking…':'Look up'}</button></form>
  {msg&&<p role="status" className={`text-sm ${msg.bad?'text-amber-700':'text-forest'}`}>{msg.t}</p>}
  {scan&&<BarcodeScanner onClose={()=>setScan(false)} onDetect={c=>{setScan(false);setCode(c);run(c)}}/>}</div>}
