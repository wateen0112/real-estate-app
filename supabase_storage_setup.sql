-- 1. Create the storage buckets (idempotent)
insert into storage.buckets (id, name, public) values ('property-images', 'property-images', true) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('ad-images', 'ad-images', true) on conflict (id) do nothing;

-- 2. Drop existing policies to avoid "already exists" errors
drop policy if exists "Public Access Property Images" on storage.objects;
drop policy if exists "Auth Upload Property Images" on storage.objects;
drop policy if exists "Auth Update Property Images" on storage.objects;
drop policy if exists "Auth Delete Property Images" on storage.objects;

drop policy if exists "Public Access Ad Images" on storage.objects;
drop policy if exists "Auth Upload Ad Images" on storage.objects;
drop policy if exists "Auth Update Ad Images" on storage.objects;
drop policy if exists "Auth Delete Ad Images" on storage.objects;

-- 3. Create policies for property-images
create policy "Public Access Property Images" on storage.objects for select using ( bucket_id = 'property-images' );
create policy "Auth Upload Property Images" on storage.objects for insert with check ( bucket_id = 'property-images' and auth.role() = 'authenticated' );
create policy "Auth Update Property Images" on storage.objects for update using ( bucket_id = 'property-images' and auth.role() = 'authenticated' );
create policy "Auth Delete Property Images" on storage.objects for delete using ( bucket_id = 'property-images' and auth.role() = 'authenticated' );

-- 4. Create policies for ad-images
create policy "Public Access Ad Images" on storage.objects for select using ( bucket_id = 'ad-images' );
create policy "Auth Upload Ad Images" on storage.objects for insert with check ( bucket_id = 'ad-images' and auth.role() = 'authenticated' );
create policy "Auth Update Ad Images" on storage.objects for update using ( bucket_id = 'ad-images' and auth.role() = 'authenticated' );
create policy "Auth Delete Ad Images" on storage.objects for delete using ( bucket_id = 'ad-images' and auth.role() = 'authenticated' );
