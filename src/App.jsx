import {Routes,Route,Navigate} from 'react-router-dom'
import {supabaseConfigured} from './lib/supabase'
import {useAuth} from './hooks/useAuth'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import AddProduct from './pages/AddProduct'
import Inventory from './pages/Inventory'
import Settings from './pages/Settings'
import Auth from './pages/Auth'
import Calendar from './pages/Calendar'
import Soon from './pages/ComingSoon'
const Setup=()=><div className="min-h-screen grid place-items-center p-6"><div className="max-w-md bg-white border border-slate-200 rounded-2xl p-6"><h1 className="font-bold text-lg">Supabase not configured</h1>
 <p className="text-sm text-slate-600 mt-2">Copy <code>.env.example</code> to <code>.env</code>, set <code>VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code>, run <code>supabase/schema.sql</code> and <code>supabase/phase2.sql</code>, then restart the dev server.</p></div></div>
const Guard=({children})=>{const {session,ready}=useAuth()
 if(!supabaseConfigured)return <Setup/>
 if(!ready)return <div className="min-h-screen grid place-items-center text-slate-500">Loading…</div>
 return session?children:<Navigate to="/login" replace/>}
export default()=>supabaseConfigured?<Routes>
 <Route path="/login" element={<Auth mode="login"/>}/><Route path="/signup" element={<Auth mode="signup"/>}/>
 <Route path="/forgot" element={<Auth mode="forgot"/>}/><Route path="/reset" element={<Auth mode="reset"/>}/>
 <Route element={<Guard><Layout/></Guard>}>
  <Route index element={<Dashboard/>}/><Route path="add" element={<AddProduct/>}/><Route path="inventory" element={<Inventory/>}/>
  <Route path="calendar" element={<Calendar/>}/>
  <Route path="notifications" element={<Soon title="Notifications" phase="Phase 6"/>}/>
  <Route path="analytics" element={<Soon title="Analytics & Reports" phase="Phase 7"/>}/>
  <Route path="settings" element={<Settings/>}/></Route></Routes>:<Setup/>
