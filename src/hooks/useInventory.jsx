import {createContext,useContext,useState,useMemo,useEffect,useCallback} from 'react'
import {supabase} from '../lib/supabase'
import {useAuth} from './useAuth'
const Ctx=createContext(null)
const flat=r=>({id:r.id,product_id:r.product_id,name:r.products.name,brand:r.products.brand||'',category:r.products.category,barcode:r.products.barcode,image_url:r.products.image_url,
 expiry_date:r.expiry_date,purchase_date:r.purchase_date,quantity:Number(r.quantity),unit:r.unit,location:r.location,price:r.price,consumed:r.status==='consumed',consumed_at:r.consumed_at,added_at:r.created_at})
export const InventoryProvider=({children})=>{
 const {user}=useAuth(),[batches,setBatches]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(null)
 const load=useCallback(async()=>{if(!user){setBatches([]);return}
  setLoading(true);setError(null)
  const {data,error:e}=await supabase.from('product_batches').select('*,products(*)').neq('status','discarded').order('created_at',{ascending:false})
  if(e)setError(e.message);else setBatches(data.map(flat));setLoading(false)},[user])
 useEffect(()=>{load()},[load])
 const api=useMemo(()=>({batches,loading,error,reload:load,
  // Each save creates a NEW batch; the product row is reused (same barcode, or same name+brand).
  async add(b){const name=b.name.trim(),brand=b.brand?.trim()||null,barcode=b.barcode?.trim()||null
   let q=supabase.from('products').select('id,brand')
   q=barcode?q.eq('barcode',barcode):q.ilike('name',name)
   const {data:found,error:e1}=await q;if(e1)return{error:e1.message}
   let pid=(found||[]).find(p=>barcode||(p.brand||null)===brand)?.id
   if(!pid){const {data,error:e2}=await supabase.from('products').insert({name,brand,barcode,category:b.category?.trim()||null,image_url:b.image_url||null}).select('id').single()
    if(e2)return{error:e2.message};pid=data.id}
   const {error:e3}=await supabase.from('product_batches').insert({product_id:pid,expiry_date:b.expiry_date,purchase_date:b.purchase_date||null,quantity:b.quantity,unit:b.unit,location:b.location,price:b.price})
   if(e3)return{error:e3.message};await load();return{}},
  async update(id,patch){const row={}
   if('consumed' in patch){row.status=patch.consumed?'consumed':'active';row.consumed_at=patch.consumed?(patch.consumed_at||new Date().toISOString()):null}
   if('quantity' in patch)row.quantity=patch.quantity
   const {error:e}=await supabase.from('product_batches').update(row).eq('id',id)
   if(e){setError(e.message);return{error:e.message}}
   setBatches(p=>p.map(b=>b.id===id?{...b,...patch}:b));return{}},
  async edit(id,pid,f){const {error:e1}=await supabase.from('products').update({name:f.name.trim(),brand:f.brand?.trim()||null,category:f.category?.trim()||null}).eq('id',pid)
   if(e1)return{error:e1.message}
   const {error:e2}=await supabase.from('product_batches').update({expiry_date:f.expiry_date,quantity:+f.quantity,unit:f.unit,location:f.location,price:f.price===''||f.price==null?null:+f.price}).eq('id',id)
   if(e2)return{error:e2.message};await load();return{}},
  async remove(id){const {error:e}=await supabase.from('product_batches').delete().eq('id',id)
   if(e){setError(e.message);return{error:e.message}}
   setBatches(p=>p.filter(b=>b.id!==id));return{}}}),[batches,loading,error,load])
 return <Ctx.Provider value={api}>{children}</Ctx.Provider>}
export const useInventory=()=>useContext(Ctx)
