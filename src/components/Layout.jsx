import {NavLink,Outlet,Link,useLocation} from 'react-router-dom'
import {AnimatePresence,motion} from 'framer-motion'
import {LayoutDashboard,PlusCircle,Package,CalendarDays,Bell,BarChart3,Settings,Leaf} from 'lucide-react'
const nav=[['/',LayoutDashboard,'Dashboard'],['/add',PlusCircle,'Add Product'],['/inventory',Package,'My Inventory'],['/calendar',CalendarDays,'Expiry Calendar'],['/notifications',Bell,'Notifications'],['/analytics',BarChart3,'Analytics & Reports'],['/settings',Settings,'Settings']]
const cls=({isActive})=>`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${isActive?'bg-mint text-forest':'text-slate-600 hover:bg-slate-100'}`
export default function Layout(){const loc=useLocation()
 return <div className="min-h-screen md:pl-64">
  <aside className="hidden md:flex fixed inset-y-0 left-0 w-64 flex-col bg-white border-r border-slate-200 p-4">
   <div className="flex items-center gap-2 px-2 py-3"><div className="w-9 h-9 rounded-xl bg-gradient-to-br from-forest to-fresh grid place-items-center text-white"><Leaf size={18}/></div><span className="font-bold text-lg">FoodVault</span></div>
   <nav className="mt-4 space-y-1">{nav.map(([to,I,l])=><NavLink key={to} to={to} end={to==='/'} className={cls}><I size={18}/>{l}</NavLink>)}</nav>
   <p className="mt-auto text-xs text-slate-400 px-2">Smart food inventory. Less waste. Fresher living.</p>
  </aside>
  <header className="sticky top-0 z-20 bg-white/80 backdrop-blur border-b border-slate-200 h-14 px-4 flex items-center justify-between">
   <span className="md:hidden font-bold text-forest">FoodVault</span><span className="hidden md:block text-sm text-slate-500">Welcome back</span>
   <div className="flex items-center gap-2"><Link to="/settings" className="hidden sm:block text-sm px-2 text-slate-600">Account</Link><Link to="/notifications" aria-label="Notifications" className="p-2 rounded-full hover:bg-slate-100"><Bell size={18}/></Link>
   <Link to="/add" className="bg-forest text-white text-sm font-medium px-4 py-2 rounded-full hover:bg-fresh transition-colors">Quick Add</Link></div>
  </header>
  <main className="p-4 md:p-8 pb-24 md:pb-8 max-w-6xl mx-auto">
   <AnimatePresence mode="wait"><motion.div key={loc.pathname} initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:.2}}><Outlet/></motion.div></AnimatePresence>
  </main>
  <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 grid grid-cols-5 pb-[env(safe-area-inset-bottom)]">
   {[nav[0],nav[2],nav[1],nav[3],nav[4]].map(([to,I,l])=><NavLink key={to} to={to} end={to==='/'} className={({isActive})=>`flex flex-col items-center py-2 text-[11px] ${isActive?'text-forest':'text-slate-500'}`}><I size={20}/>{l.split(' ')[0]}</NavLink>)}
  </nav></div>}
