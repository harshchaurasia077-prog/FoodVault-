import {supabase} from './supabase'
export async function uploadImage(file,userId){
 if(!file.type.startsWith('image/'))return{error:'Choose an image file.'}
 if(file.size>5*1024*1024)return{error:'Image must be under 5 MB.'}
 const ext=(file.name.split('.').pop()||'jpg').toLowerCase().replace(/[^a-z0-9]/g,'')||'jpg'
 const path=`${userId}/${crypto.randomUUID()}.${ext}`
 const {error}=await supabase.storage.from('product-images').upload(path,file,{contentType:file.type})
 if(error)return{error:error.message}
 return{url:supabase.storage.from('product-images').getPublicUrl(path).data.publicUrl}}
