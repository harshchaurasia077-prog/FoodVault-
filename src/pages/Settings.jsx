import {useEffect,useState} from 'react'
import {supabase} from '../lib/supabase'
import {useAuth} from '../hooks/useAuth'
const places=['Refrigerator','Freezer','Kitchen Shelf','Pantry','Other']
const inp="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-fresh"
export default function Settings(){const {user,signOut}=useAuth()
 const [p,setP]=useState({full_name:'',household_name:'',default_location:'Refrigerator',units:'metric'}),[ok,setOk]=useState(null),[loading,setLoading]=useState(true)
 useEffect(()=>{supabase.from('profiles').select('*').eq('id',user.id).maybeSingle().then(({data})=>{if(data)setP(x=>({...x,...data}));setLoading(false)})},[user.id])
 const set=k=>e=>setP({...p,[k]:e.target.value})
 const save=async e=>{e.preventDefault();setOk(null)
  const {error}=await supabase.from('profiles').upsert({id:user.id,full_name:p.full_name,household_name:p.household_name,default_location:p.default_location,units:p.units})
  setOk(error?{bad:1,t:error.message}:{t:'Settings saved.'})}
 return <div className="max-w-xl space-y-5"><h1 className="text-2xl font-bold">Settings</h1>
  <form onSubmit={save} className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
   <p className="text-sm text-slate-500">Signed in as {user.email}</p>
   <label className="block text-sm font-medium">Name<input className={inp} disabled={loading} value={p.full_name||''} onChange={set('full_name')}/></label>
   <label className="block text-sm font-medium">Household name<input className={inp} disabled={loading} value={p.household_name||''} onChange={set('household_name')}/></label>
   <label className="block text-sm font-medium">Default storage location<select className={inp} value={p.default_location} onChange={set('default_location')}>{places.map(x=><option key={x}>{x}</option>)}</select></label>
   <label className="block text-sm font-medium">Units<select className={inp} value={p.units} onChange={set('units')}><option value="metric">Metric</option><option value="imperial">Imperial</option></select></label>
   {ok&&<p role="status" className={`text-sm ${ok.bad?'text-red-600':'text-forest'}`}>{ok.t}</p>}
   <button className="bg-forest hover:bg-fresh text-white font-medium px-5 py-2.5 rounded-xl">Save changes</button></form>
  <button onClick={signOut} className="border border-red-200 text-red-600 rounded-xl px-5 py-2.5 text-sm font-medium hover:bg-red-50">Log out</button></div>}
