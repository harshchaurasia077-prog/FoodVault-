import {useState,useMemo} from 'react'
import {ChevronLeft,ChevronRight} from 'lucide-react'
import {useInventory} from '../hooks/useInventory'
import {daysLeft,status} from '../lib/expiry'
import {ItemRow,Empty} from '../components/ui'
const key=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`
const dot={expired:'bg-red-500',today:'bg-orange-500',soon:'bg-orange-500',fresh:'bg-green-500'}
export default function Calendar(){const {batches,loading}=useInventory()
 const [m,setM]=useState(()=>{const d=new Date();return new Date(d.getFullYear(),d.getMonth(),1)}),[sel,setSel]=useState(key(new Date()))
 const byDay=useMemo(()=>{const o={};batches.filter(b=>!b.consumed).forEach(b=>{(o[b.expiry_date]??=[]).push(b)});return o},[batches])
 const lead=m.getDay(),n=new Date(m.getFullYear(),m.getMonth()+1,0).getDate(),today=key(new Date())
 const cells=[...Array(lead).fill(null),...Array.from({length:n},(_,i)=>key(new Date(m.getFullYear(),m.getMonth(),i+1)))]
 const upcoming=Object.values(byDay).flat().filter(b=>daysLeft(b.expiry_date)>=0).sort((a,b)=>a.expiry_date.localeCompare(b.expiry_date)).slice(0,8)
 const shift=d=>setM(new Date(m.getFullYear(),m.getMonth()+d,1))
 return <div className="space-y-5"><h1 className="text-2xl font-bold">Expiry Calendar</h1>
  <div className="grid lg:grid-cols-3 gap-6"><section className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-4">
   <div className="flex items-center justify-between mb-3"><button aria-label="Previous month" onClick={()=>shift(-1)} className="p-2 rounded-lg hover:bg-slate-100"><ChevronLeft size={18}/></button>
    <h2 className="font-semibold">{m.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</h2><button aria-label="Next month" onClick={()=>shift(1)} className="p-2 rounded-lg hover:bg-slate-100"><ChevronRight size={18}/></button></div>
   <div className="grid grid-cols-7 text-center text-xs text-slate-500 mb-1">{['S','M','T','W','T','F','S'].map((d,i)=><span key={i}>{d}</span>)}</div>
   <div className="grid grid-cols-7 gap-1">{cells.map((k,i)=>k?<button key={k} onClick={()=>setSel(k)} aria-label={`${k}, ${byDay[k]?.length||0} items expiring`} aria-pressed={sel===k}
     className={`aspect-square rounded-xl text-sm flex flex-col items-center justify-center gap-1 border ${sel===k?'border-forest bg-mint':'border-transparent hover:bg-slate-50'} ${k===today?'font-bold ring-1 ring-fresh':''}`}>
     {+k.slice(8)}{byDay[k]&&<span className={`w-1.5 h-1.5 rounded-full ${dot[status(k).key]}`}/>}</button>:<span key={`e${i}`}/>)}</div>
   <p className="mt-3 text-xs text-slate-500 flex gap-4"><span><i className="inline-block w-2 h-2 rounded-full bg-red-500 mr-1"/>Expired</span><span><i className="inline-block w-2 h-2 rounded-full bg-orange-500 mr-1"/>Soon</span><span><i className="inline-block w-2 h-2 rounded-full bg-green-500 mr-1"/>Fresh</span></p></section>
  <section className="space-y-3"><h2 className="font-semibold">{new Date(sel+'T00:00').toLocaleDateString(undefined,{day:'numeric',month:'long'})}</h2>
   {(byDay[sel]||[]).map(b=><ItemRow key={b.id} b={b}/>)}{!loading&&!byDay[sel]&&<p className="text-sm text-slate-500">Nothing expires on this day.</p>}
   <h2 className="font-semibold pt-3">Upcoming</h2>{upcoming.map(b=><ItemRow key={b.id} b={b}/>)}{!upcoming.length&&<Empty icon={ChevronRight} title="No upcoming expiries" text="Add products to see them here."/>}</section></div></div>}
