import {useState} from 'react'
import {Search,Trash2,Check,Package} from 'lucide-react'
import {useInventory} from '../hooks/useInventory'
import {status} from '../lib/expiry'
import {ItemRow,Empty} from '../components/ui'
export default function Inventory(){const {batches,update,remove,loading,error}=useInventory()
 const [q,setQ]=useState(''),[st,setSt]=useState('all'),[sort,setSort]=useState('expiry')
 const list=batches.filter(b=>!b.consumed).filter(b=>(b.name+b.brand).toLowerCase().includes(q.toLowerCase())).filter(b=>st==='all'||status(b.expiry_date).key===st)
  .sort((a,b)=>sort==='expiry'?a.expiry_date.localeCompare(b.expiry_date):b.added_at.localeCompare(a.added_at))
 const s="rounded-xl border border-slate-300 px-3 py-2.5 bg-white text-sm"
 return <div className="space-y-5"><h1 className="text-2xl font-bold">My Inventory</h1>
  <div className="flex flex-wrap gap-2"><div className="relative flex-1 min-w-[200px]"><Search size={16} className="absolute left-3 top-3.5 text-slate-400"/><input aria-label="Search" placeholder="Search name or brand" value={q} onChange={e=>setQ(e.target.value)} className={`${s} w-full pl-9`}/></div>
   <select aria-label="Status" className={s} value={st} onChange={e=>setSt(e.target.value)}><option value="all">All status</option><option value="fresh">Fresh</option><option value="soon">Expiring Soon</option><option value="today">Expiring Today</option><option value="expired">Expired</option></select>
   <select aria-label="Sort" className={s} value={sort} onChange={e=>setSort(e.target.value)}><option value="expiry">Sort: expiry</option><option value="added">Sort: date added</option></select></div>
  {error&&<p role="alert" className="text-sm text-red-600">{error}</p>}
  {loading&&<div className="space-y-2">{[0,1,2].map(i=><div key={i} className="h-[72px] rounded-xl bg-slate-200 animate-pulse"/>)}</div>}
  <div className="space-y-2">{!loading&&list.map(b=><ItemRow key={b.id} b={b}>
   <button aria-label="Mark consumed" onClick={()=>update(b.id,{consumed:true,consumed_at:new Date().toISOString()})} className="p-2 rounded-lg hover:bg-mint text-forest"><Check size={18}/></button>
   <button aria-label="Delete" onClick={()=>confirm(`Delete ${b.name}?`)&&remove(b.id)} className="p-2 rounded-lg hover:bg-red-50 text-red-600"><Trash2 size={18}/></button></ItemRow>)}
   {!loading&&!list.length&&<Empty icon={Package} title="No products found" text="Add a product or adjust your filters."/>}</div></div>}
