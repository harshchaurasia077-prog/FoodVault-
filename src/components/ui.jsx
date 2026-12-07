import {motion} from 'framer-motion'
import {status,remaining} from '../lib/expiry'
export const StatusBadge=({date})=>{const s=status(date);return <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${s.cls}`}>{s.label}</span>}
export const StatCard=({icon:I,label,value,hint,tone='text-forest bg-mint'})=>(
 <motion.div whileHover={{y:-2}} transition={{duration:.2}} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
  <div className={`w-10 h-10 rounded-xl grid place-items-center ${tone}`}><I size={20}/></div>
  <p className="mt-4 text-3xl font-bold">{value}</p><p className="text-sm font-medium">{label}</p><p className="text-xs text-slate-500">{hint}</p>
 </motion.div>)
export const Empty=({icon:I,title,text,action})=>(
 <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center">
  <div className="mx-auto w-12 h-12 rounded-full bg-mint text-forest grid place-items-center"><I size={22}/></div>
  <h3 className="mt-4 font-semibold">{title}</h3><p className="text-sm text-slate-500 mt-1">{text}</p>{action&&<div className="mt-4">{action}</div>}
 </div>)
export const ItemRow=({b,children})=>(
 <div className="flex items-center gap-3 bg-white border border-slate-200 rounded-xl p-3">
  <div className="w-12 h-12 rounded-lg bg-slate-100 overflow-hidden shrink-0">{b.image_url&&<img src={b.image_url} alt="" className="w-full h-full object-cover"/>}</div>
  <div className="min-w-0 flex-1"><p className="font-medium truncate">{b.name}</p>
   <p className="text-xs text-slate-500">{b.quantity} {b.unit} · {new Date(b.expiry_date).toLocaleDateString()} · {remaining(b.expiry_date)}</p></div>
  <StatusBadge date={b.expiry_date}/>{children}
 </div>)
