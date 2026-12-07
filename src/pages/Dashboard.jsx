import {Link} from 'react-router-dom'
import {Package,Clock,AlertTriangle,Leaf,ScanLine,PenLine,ImagePlus,Check} from 'lucide-react'
import {BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer} from 'recharts'
import {useInventory} from '../hooks/useInventory'
import {daysLeft} from '../lib/expiry'
import {StatCard,ItemRow,Empty} from '../components/ui'
export default function Dashboard(){const {batches,update}=useInventory()
 const active=batches.filter(b=>!b.consumed), consumed=batches.filter(b=>b.consumed)
 const soon=active.filter(b=>{const d=daysLeft(b.expiry_date);return d>=0&&d<=3}), expired=active.filter(b=>daysLeft(b.expiry_date)<0)
 const chart=Array.from({length:7},(_,i)=>({day:i===0?'Today':`+${i}d`,count:active.filter(b=>daysLeft(b.expiry_date)===i).length}))
 const urgent=active.filter(b=>daysLeft(b.expiry_date)<=3).sort((a,b)=>a.expiry_date.localeCompare(b.expiry_date))
 const qa=[[ScanLine,'Scan Barcode','/add?m=barcode'],[PenLine,'Add Manually','/add?m=manual'],[ImagePlus,'Upload Image','/add?m=image'],[Package,'View Inventory','/inventory']]
 return <div className="space-y-8">
  <div><h1 className="text-2xl font-bold">Dashboard</h1><p className="text-slate-500 text-sm">Your kitchen at a glance.</p></div>
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
   <StatCard icon={Package} label="Total Products" value={active.length} hint="Currently in stock"/>
   <StatCard icon={Clock} label="Expiring Soon" value={soon.length} hint="Within 3 days" tone="text-amber-700 bg-amber-50"/>
   <StatCard icon={AlertTriangle} label="Already Expired" value={expired.length} hint="Needs attention" tone="text-red-700 bg-red-50"/>
   <StatCard icon={Leaf} label="Marked Consumed" value={consumed.length} hint="Items used, not wasted"/></div>
  <div className="grid lg:grid-cols-3 gap-6">
   <section className="lg:col-span-2 space-y-3"><h2 className="font-semibold">Urgent expiry</h2>
    {urgent.length?urgent.map(b=><ItemRow key={b.id} b={b}><button onClick={()=>update(b.id,{consumed:true,consumed_at:new Date().toISOString()})} className="p-2 rounded-lg hover:bg-mint text-forest" aria-label="Mark consumed"><Check size={18}/></button></ItemRow>)
    :<Empty icon={Leaf} title="Nothing urgent" text="No items expire in the next 3 days." action={<Link to="/add" className="text-forest font-medium text-sm">Add a product</Link>}/>}</section>
   <section className="bg-white border border-slate-200 rounded-2xl p-5"><h2 className="font-semibold mb-3">Next 7 days</h2>
    <div className="h-48"><ResponsiveContainer><BarChart data={chart}><XAxis dataKey="day" fontSize={11}/><YAxis allowDecimals={false} fontSize={11} width={24}/><Tooltip/><Bar dataKey="count" fill="#22A06B" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div></section></div>
  <section><h2 className="font-semibold mb-3">Quick actions</h2><div className="grid grid-cols-2 md:grid-cols-4 gap-3">
   {qa.map(([I,l,to])=><Link key={l} to={to} className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col items-center gap-2 hover:border-fresh hover:shadow-sm transition"><I className="text-forest"/><span className="text-sm font-medium">{l}</span></Link>)}</div></section>
  <section className="space-y-3"><h2 className="font-semibold">Recently added</h2>
   {batches.slice(0,4).map(b=><ItemRow key={b.id} b={b}/>)}{!batches.length&&<p className="text-sm text-slate-500">Nothing added yet.</p>}</section></div>}
