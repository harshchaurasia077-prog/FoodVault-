import {createContext,useContext,useEffect,useState} from 'react'
import {supabase,supabaseConfigured} from '../lib/supabase'
const Ctx=createContext(null)
export const AuthProvider=({children})=>{
 const [session,setSession]=useState(null),[ready,setReady]=useState(!supabaseConfigured)
 useEffect(()=>{if(!supabaseConfigured)return
  supabase.auth.getSession().then(({data})=>{setSession(data.session);setReady(true)})
  const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,s)=>setSession(s))
  return()=>subscription.unsubscribe()},[])
 const api={session,user:session?.user??null,ready,
  signIn:(email,password)=>supabase.auth.signInWithPassword({email,password}),
  signUp:(email,password,full_name)=>supabase.auth.signUp({email,password,options:{data:{full_name},emailRedirectTo:window.location.origin}}),
  google:()=>supabase.auth.signInWithOAuth({provider:'google',options:{redirectTo:window.location.origin}}),
  forgot:email=>supabase.auth.resetPasswordForEmail(email,{redirectTo:`${window.location.origin}/reset`}),
  setPassword:password=>supabase.auth.updateUser({password}),
  signOut:()=>supabase.auth.signOut()}
 return <Ctx.Provider value={api}>{children}</Ctx.Provider>}
export const useAuth=()=>useContext(Ctx)
