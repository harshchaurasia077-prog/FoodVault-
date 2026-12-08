import {useState} from 'react'
import {Search,Trash2,Check,Package,Pencil,Minus,Plus,LayoutGrid,List} from 'lucide-react'
import {useInventory} from '../hooks/useInventory'
import {status,remaining} from '../lib/expiry'
import {ItemRow,Empty,StatusBadge} from '../components/ui'
import EditModal from '../components/EditModal'
export default function Inventory(){const {batches,update,remove,edit,loading,error}=useInventory()
 const [q,setQ]=useState(''),[st,setSt]=useState('all'),[sort,setSort]=useState('expiry'),[view,setView]=useState('list'),[cat,setCat]=useState('all'),[loc,setLoc]=useState('all'),[ed,setEd]=useState(null)
 const act=batches.filter(b=>!b.consumed),cats=[...new Set(act.map(b=>b.category).filter(Boolean))],locs=[...new Set(act.map(b=>b.location).filter(Boolean))]
 const list=act.filter(b=>(b.name+b.brand).toLowerCase().includes(q.toLowerCase())).filter(b=>st==='all'||status(b.expiry_date).key===st).filter(b=>cat==='all'||b.category===cat).filter(b=>loc==='all'||b.location===loc)
  .sort((a,b)=>sort==='expiry'?a.expiry_date.localeCompare(b.expiry_date):b.added_at.localeCompare(a.added_at))
 const s="rounded-xl border border-slate-300 px-3 py-2.5 bg-white text-sm"
 const done=b=>update(b.id,{consumed:true,consumed_at:new Date().toISOString()}),del=b=>confirm(`Delete ${b.name}?`)&&remove(b.id)
 const Btn=({l,onClick,children,cls=''})=><button aria-label={l} title={l} onClick={onClick} className={`p-2 rounded-lg hover:bg-slate-100 ${cls}`}>{children}</button>
 const Qty=({b})=><span className="flex items-center"><Btn l="Decrease" onClick={()=>b.quantity>1&&update(b.id,{quantity:b.quantity-1})}><Minus size={14}/></Btn><Btn l="Increase" onClick={()=>update(b.id,{quantity:b.quantity+1})}><Plus size={14}/></Btn></span>
 const Actions=({b})=><><Qty b={b}/><Btn l="Edit" onClick={()=>setEd(b)}><Pencil size={16}/></Btn><Btn l="Mark consumed" cls="text-forest" onClick={()=>done(b)}><Check size={16}/></Btn><Btn l="Delete" cls="text-red-600" onClick={()=>del(b)}><Trash2 size={16}/></Btn></>
 return <div className="space-y-5"><div className="flex items-center justify-between"><h1 className="text-2xl font-bold">My Inventory</h1>
   <div className="flex bg-slate-100 rounded-xl p-1">{[['list',List],['grid',LayoutGrid]].map(([k,I])=><button key={k} aria-label={`${k} view`} aria-pressed={view===k} onClick={()=>setView(k)} className={`p-2 rounded-lg ${view===k?'bg-white text-forest shadow-sm':'text-slate-500'}`}><I size={16}/></button>)}</div></div>
  <div className="flex flex-wrap gap-2"><div className="relative flex-1 min-w-[200px]"><Search size={16} className="absolute left-3 top-3.5 text-slate-400"/><input aria-label="Search" placeholder="Search name or brand" value={q} onChange={e=>setQ(e.target.value)} className={`${s} w-full pl-9`}/></div>
   <select aria-label="Status" className={s} value={st} onChange={e=>setSt(e.target.value)}><option value="all">All status</option><option value="fresh">Fresh</option><option value="soon">Expiring Soon</option><option value="today">Expiring Today</option><option value="expired">Expired</option></select>
   <select aria-label="Category" className={s} value={cat} onChange={e=>setCat(e.target.value)}><option value="all">All categories</option>{cats.map(c=><option key={c}>{c}</option>)}</select>
   <select aria-label="Location" className={s} value={loc} onChange={e=>setLoc(e.target.value)}><option value="all">All locations</option>{locs.map(c=><option key={c}>{c}</option>)}</select>
   <select aria-label="Sort" className={s} value={sort} onChange={e=>setSort(e.target.value)}><option value="expiry">Sort: expiry</option><option value="added">Sort: date added</option></select></div>
  {error&&<p role="alert" className="text-sm text-red-600">{error}</p>}
  {loading&&<div className="space-y-2">{[0,1,2].map(i=><div key={i} className="h-[72px] rounded-xl bg-slate-200 animate-pulse"/>)}</div>}
  {!loading&&view==='list'&&<div className="space-y-2">{list.map(b=><ItemRow key={b.id} b={b}><Actions b={b}/></ItemRow>)}</div>}
  {!loading&&view==='grid'&&<div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{list.map(b=><div key={b.id} className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
    <div className="h-32 bg-slate-100">{b.image_url&&<img src={b.image_url} alt={b.name} className="w-full h-full object-cover"/>}</div>
    <div className="p-4"><div className="flex justify-between gap-2"><p className="font-semibold truncate">{b.name}</p><StatusBadge date={b.expiry_date}/></div>
     <p className="text-xs text-slate-500 mt-1">{b.brand||'No brand'} · {b.quantity} {b.unit} · {b.location}</p>
     <p className="text-xs text-slate-500">Expires {new Date(b.expiry_date).toLocaleDateString()} ({remaining(b.expiry_date)})</p>
     <div className="mt-2 flex flex-wrap -ml-2"><Actions b={b}/></div></div></div>)}</div>}
  {!loading&&!list.length&&<Empty icon={Package} title="No products found" text="Add a product or adjust your filters."/>}
  {ed&&<EditModal b={ed} onClose={()=>setEd(null)} onSave={f=>edit(ed.id,ed.product_id,f)}/>}</div>}
