import {useState} from 'react'
import {Link,useNavigate} from 'react-router-dom'
import {Leaf} from 'lucide-react'
import {useAuth} from '../hooks/useAuth'
const inp="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 focus:outline-none focus:ring-2 focus:ring-fresh"
const cfg={login:['Welcome back','Log in'],signup:['Create your account','Sign up'],forgot:['Reset your password','Send reset link'],reset:['Choose a new password','Update password']}
export default function Auth({mode}){const a=useAuth(),nav=useNavigate()
 const [v,setV]=useState({name:'',email:'',password:''}),[busy,setBusy]=useState(false),[msg,setMsg]=useState(null),set=k=>e=>setV({...v,[k]:e.target.value})
 const submit=async e=>{e.preventDefault();if(busy)return;setMsg(null)
  if(mode!=='reset'&&!/^\S+@\S+\.\S+$/.test(v.email))return setMsg({bad:1,t:'Enter a valid email.'})
  if(mode!=='forgot'&&v.password.length<8)return setMsg({bad:1,t:'Password must be at least 8 characters.'})
  setBusy(true)
  const r=mode==='login'?await a.signIn(v.email,v.password):mode==='signup'?await a.signUp(v.email,v.password,v.name):mode==='forgot'?await a.forgot(v.email):await a.setPassword(v.password)
  setBusy(false)
  if(r.error)return setMsg({bad:1,t:r.error.message})
  if(mode==='login'||mode==='reset')nav('/')
  else setMsg({t:mode==='signup'?(r.data.session?'Account created.':'Check your email to confirm your account.'):'If that email has an account, a reset link is on its way.'})}
 return <div className="min-h-screen grid place-items-center p-4 bg-gradient-to-br from-mint to-canvas">
  <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-7">
   <div className="flex items-center gap-2 mb-5"><div className="w-9 h-9 rounded-xl bg-gradient-to-br from-forest to-fresh grid place-items-center text-white"><Leaf size={18}/></div><span className="font-bold text-lg">FoodVault</span></div>
   <h1 className="text-xl font-bold">{cfg[mode][0]}</h1>
   <form onSubmit={submit} className="mt-4 space-y-3" noValidate>
    {mode==='signup'&&<label className="block text-sm font-medium">Name<input className={inp} value={v.name} onChange={set('name')}/></label>}
    {mode!=='reset'&&<label className="block text-sm font-medium">Email<input type="email" autoComplete="email" className={inp} value={v.email} onChange={set('email')}/></label>}
    {mode!=='forgot'&&<label className="block text-sm font-medium">{mode==='reset'?'New password':'Password'}<input type="password" autoComplete={mode==='login'?'current-password':'new-password'} className={inp} value={v.password} onChange={set('password')}/></label>}
    {msg&&<p role="alert" className={`text-sm ${msg.bad?'text-red-600':'text-forest'}`}>{msg.t}</p>}
    <button disabled={busy} className="w-full bg-forest hover:bg-fresh text-white font-medium py-3 rounded-xl transition-colors disabled:opacity-60">{busy?'Please wait…':cfg[mode][1]}</button></form>
   {(mode==='login'||mode==='signup')&&<button onClick={()=>a.google().then(r=>r.error&&setMsg({bad:1,t:r.error.message}))} className="mt-3 w-full border border-slate-300 rounded-xl py-2.5 text-sm font-medium hover:bg-slate-50">Continue with Google</button>}
   <div className="mt-5 text-sm text-slate-600 flex justify-between">
    {mode==='login'?<><Link to="/signup" className="text-forest font-medium">Create account</Link><Link to="/forgot">Forgot password?</Link></>:<Link to="/login" className="text-forest font-medium">Back to log in</Link>}</div></div></div>}
