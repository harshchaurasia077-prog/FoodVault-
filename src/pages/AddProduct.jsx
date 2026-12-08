import {useState} from 'react'
import {useNavigate,useSearchParams} from 'react-router-dom'
import {ScanLine,ImagePlus,PenLine} from 'lucide-react'
import {useInventory} from '../hooks/useInventory'
import {useAuth} from '../hooks/useAuth'
import ScanPanel from '../components/ScanFlow'
import {uploadImage} from '../lib/upload'
const tabs=[['barcode',ScanLine,'Smart Scan'],['manual',PenLine,'Manual']]
const units=['pieces','packets','kg','g','litres','ml'], places=['Refrigerator','Freezer','Kitchen Shelf','Pantry','Other']
const F=({label,error,children})=><label className="block text-sm font-medium">{label}{children}{error&&<span className="text-xs text-red-600">{error}</span>}</label>
const inp="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-fresh"
export default function AddProduct(){const [sp,setSp]=useSearchParams(),m=sp.get('m')==='manual'?'manual':'barcode',nav=useNavigate(),{add}=useInventory(),{user}=useAuth(),[file,setFile]=useState(null),[off,setOff]=useState(null),[info,setInfo]=useState(null)
 const [f,setF]=useState({name:'',brand:'',category:'',expiry_date:'',purchase_date:new Date().toISOString().slice(0,10),quantity:1,unit:'pieces',location:'Refrigerator',price:'',barcode:''})
 const [err,setErr]=useState({}),[busy,setBusy]=useState(false),set=k=>e=>setF({...f,[k]:e.target.value})
 const submit=async e=>{e.preventDefault();if(busy)return
  const x={};if(!f.name.trim())x.name='Name is required';if(!f.expiry_date)x.expiry_date='Expiry date is required';if(!(+f.quantity>0))x.quantity='Must be above 0'
  setErr(x);if(Object.keys(x).length)return;setBusy(true);let image_url=null;if(file){const u=await uploadImage(file,user.id);if(u.error){setBusy(false);return setErr({form:u.error})}image_url=u.url}else image_url=off;const r=await add({...f,image_url,quantity:+f.quantity,price:f.price?+f.price:null});setBusy(false);if(r.error)return setErr({form:r.error});nav('/inventory')}
 return <div className="max-w-2xl space-y-6"><h1 className="text-2xl font-bold">Add Product</h1>
  <div role="tablist" className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-2xl">{tabs.map(([k,I,l])=><button key={k} role="tab" aria-selected={m===k} onClick={()=>setSp({m:k})} className={`flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium ${m===k?'bg-white shadow-sm text-forest':'text-slate-600'}`}><I size={16}/>{l}</button>)}</div>
  {m==='barcode'&&<ScanPanel onDone={r=>{setF(x=>({...x,barcode:r.barcode||x.barcode,name:r.name||x.name,brand:r.brand||x.brand,category:r.category||x.category,expiry_date:r.expiry_date||x.expiry_date}));setOff(r.image_url||null);setInfo(r.info)}}/>}
  {info&&<div role="status" className={`rounded-2xl border p-4 text-sm space-y-1 ${info.warn?'bg-amber-50 border-amber-200 text-amber-800':'bg-mint/60 border-green-200 text-forest'}`}><p className="font-semibold">Confirm the details below before saving</p>{info.lines.map((l,i)=><p key={i}>{l}</p>)}</div>}
  <form onSubmit={submit} className="bg-white border border-slate-200 rounded-2xl p-5 grid sm:grid-cols-2 gap-4" noValidate>
   <F label="Product name *" error={err.name}><input className={inp} value={f.name} onChange={set('name')}/></F>
   <F label="Brand"><input className={inp} value={f.brand} onChange={set('brand')}/></F>
   <F label="Category"><input className={inp} value={f.category} onChange={set('category')}/></F>
   <F label="Expiry date *" error={err.expiry_date}><input type="date" className={inp} value={f.expiry_date} onChange={set('expiry_date')}/></F>
   <F label="Purchase date"><input type="date" className={inp} value={f.purchase_date} onChange={set('purchase_date')}/></F>
   <F label="Quantity *" error={err.quantity}><input type="number" step="any" className={inp} value={f.quantity} onChange={set('quantity')}/></F>
   <F label="Unit"><select className={inp} value={f.unit} onChange={set('unit')}>{units.map(u=><option key={u}>{u}</option>)}</select></F>
   <F label="Storage location"><select className={inp} value={f.location} onChange={set('location')}>{places.map(u=><option key={u}>{u}</option>)}</select></F>
   <F label="Price (optional)"><input type="number" step="any" className={inp} value={f.price} onChange={set('price')}/></F>
   <F label="Barcode (optional)"><input className={inp} value={f.barcode} onChange={set('barcode')}/></F>
   <F label="Product image (optional)"><input type="file" accept="image/*" className={inp} onChange={e=>setFile(e.target.files[0]||null)}/></F>
   {err.form&&<p role="alert" className="sm:col-span-2 text-sm text-red-600">Could not save: {err.form}</p>}
   <button disabled={busy} className="sm:col-span-2 bg-forest hover:bg-fresh text-white font-medium py-3 rounded-xl transition-colors disabled:opacity-60">{busy?'Saving…':'Save Product'}</button></form></div>}
