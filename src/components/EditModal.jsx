import {useState} from 'react'
import {motion} from 'framer-motion'
const units=['pieces','packets','kg','g','litres','ml'],places=['Refrigerator','Freezer','Kitchen Shelf','Pantry','Other']
const inp="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-fresh"
export default function EditModal({b,onSave,onClose}){
 const [f,setF]=useState({name:b.name,brand:b.brand||'',category:b.category||'',expiry_date:b.expiry_date,quantity:b.quantity,unit:b.unit,location:b.location,price:b.price??''})
 const [err,setErr]=useState(null),[busy,setBusy]=useState(false),set=k=>e=>setF({...f,[k]:e.target.value})
 const save=async e=>{e.preventDefault();if(busy)return
  if(!f.name.trim()||!f.expiry_date||!(+f.quantity>0))return setErr('Name, expiry date and a quantity above 0 are required.')
  setBusy(true);const r=await onSave(f);setBusy(false);r?.error?setErr(r.error):onClose()}
 const L=({t,children})=><label className="block text-sm font-medium">{t}{children}</label>
 return <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{duration:.2}} className="fixed inset-0 z-40 bg-black/40 grid place-items-end sm:place-items-center" onClick={onClose}>
  <motion.form initial={{y:24,opacity:0}} animate={{y:0,opacity:1}} transition={{duration:.2}} onClick={e=>e.stopPropagation()} onSubmit={save} role="dialog" aria-label="Edit product"
   className="bg-white w-full sm:max-w-lg rounded-t-2xl sm:rounded-2xl p-5 grid grid-cols-2 gap-3 max-h-[90vh] overflow-y-auto">
   <h2 className="col-span-2 font-bold text-lg">Edit product</h2>
   <div className="col-span-2"><L t="Name"><input className={inp} value={f.name} onChange={set('name')}/></L></div>
   <L t="Brand"><input className={inp} value={f.brand} onChange={set('brand')}/></L>
   <L t="Category"><input className={inp} value={f.category} onChange={set('category')}/></L>
   <L t="Expiry date"><input type="date" className={inp} value={f.expiry_date} onChange={set('expiry_date')}/></L>
   <L t="Quantity"><input type="number" step="any" className={inp} value={f.quantity} onChange={set('quantity')}/></L>
   <L t="Unit"><select className={inp} value={f.unit} onChange={set('unit')}>{units.map(u=><option key={u}>{u}</option>)}</select></L>
   <L t="Location"><select className={inp} value={f.location} onChange={set('location')}>{places.map(u=><option key={u}>{u}</option>)}</select></L>
   <L t="Price"><input type="number" step="any" className={inp} value={f.price} onChange={set('price')}/></L>
   {err&&<p role="alert" className="col-span-2 text-sm text-red-600">{err}</p>}
   <div className="col-span-2 flex gap-2 justify-end"><button type="button" onClick={onClose} className="px-4 py-2.5 rounded-xl border border-slate-300 text-sm">Cancel</button>
    <button disabled={busy} className="px-5 py-2.5 rounded-xl bg-forest hover:bg-fresh text-white text-sm font-medium disabled:opacity-60">{busy?'Saving…':'Save'}</button></div>
  </motion.form></motion.div>}
