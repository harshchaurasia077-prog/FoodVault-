// Public Open Food Facts API (no key needed). Only returns what the database actually has.
export async function lookupBarcode(raw){
 const c=String(raw).replace(/\D/g,'')
 if(c.length<8||c.length>14)return{error:'Enter a valid barcode (8–14 digits).'}
 try{const r=await fetch(`https://world.openfoodfacts.org/api/v2/product/${c}?fields=product_name,brands,categories,image_front_url`)
  if(!r.ok)return{error:`Lookup failed (${r.status}). Try again or enter the product manually.`}
  const j=await r.json()
  if(j.status!==1||!j.product)return{notFound:true,barcode:c}
  const p=j.product
  return{barcode:c,name:p.product_name||'',brand:(p.brands||'').split(',')[0].trim(),category:(p.categories||'').split(',')[0].trim(),image_url:p.image_front_url||null}
 }catch{return{error:'Could not reach Open Food Facts. Check your connection and try again.'}}}
