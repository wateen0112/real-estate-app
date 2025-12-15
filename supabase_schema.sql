-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Properties Table
create table properties (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  description text,
  area numeric not null,
  floor_number int, -- Nullable for shops/land
  type text not null check (type in ('home', 'shop')),
  listing_type text not null check (listing_type in ('sale', 'rent')),
  price numeric not null,
  images text[] default array[]::text[],
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  user_id uuid references auth.users(id)
);

-- Ads Table
create table ads (
  id uuid default uuid_generate_v4() primary key,
  title text not null,
  image_url text not null,
  link_type text not null check (link_type in ('internal', 'external')),
  link_value text not null,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Storage Buckets
insert into storage.buckets (id, name, public) values ('property-images', 'property-images', true) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('ad-images', 'ad-images', true) on conflict (id) do nothing;

-- Storage Policies
-- Property Images
create policy "Public Access Property Images" on storage.objects for select using ( bucket_id = 'property-images' );
create policy "Auth Upload Property Images" on storage.objects for insert with check ( bucket_id = 'property-images' and auth.role() = 'authenticated' );
create policy "Auth Update Property Images" on storage.objects for update using ( bucket_id = 'property-images' and auth.role() = 'authenticated' );
create policy "Auth Delete Property Images" on storage.objects for delete using ( bucket_id = 'property-images' and auth.role() = 'authenticated' );

-- Ad Images
create policy "Public Access Ad Images" on storage.objects for select using ( bucket_id = 'ad-images' );
create policy "Auth Upload Ad Images" on storage.objects for insert with check ( bucket_id = 'ad-images' and auth.role() = 'authenticated' );
create policy "Auth Update Ad Images" on storage.objects for update using ( bucket_id = 'ad-images' and auth.role() = 'authenticated' );
create policy "Auth Delete Ad Images" on storage.objects for delete using ( bucket_id = 'ad-images' and auth.role() = 'authenticated' );


-- RLS Policies (Simple version)
alter table properties enable row level security;
alter table ads enable row level security;

-- Public read access
create policy "Public properties are viewable by everyone" on properties for select using (true);
create policy "Public ads are viewable by everyone" on ads for select using (true);

-- Authenticated insert/update/delete (Since only admin logs in)
create policy "Users can insert their own properties" on properties for insert with check (auth.uid() = user_id);
create policy "Users can update their own properties" on properties for update using (auth.uid() = user_id);
create policy "Users can delete their own properties" on properties for delete using (auth.uid() = user_id);

-- Ads management (authenticated only)
create policy "Authenticated users can manage ads" on ads for all using (auth.role() = 'authenticated');
