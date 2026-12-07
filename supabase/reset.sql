-- DANGER: deletes all FoodVault tables and their data. Run ONLY to start clean.
drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user();
drop table if exists achievements, shopping_list, notifications, product_batches, products, profiles cascade;
