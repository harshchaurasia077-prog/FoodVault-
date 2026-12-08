-- Run after phase2.sql. Creates the image bucket; users can only write inside their own folder.
insert into storage.buckets(id,name,public) values('product-images','product-images',true) on conflict do nothing;
create policy "img insert own" on storage.objects for insert to authenticated with check(bucket_id='product-images' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "img update own" on storage.objects for update to authenticated using(bucket_id='product-images' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "img delete own" on storage.objects for delete to authenticated using(bucket_id='product-images' and (storage.foldername(name))[1]=auth.uid()::text);
