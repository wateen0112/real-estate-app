-- Rename table 'ads' to 'promotions' to avoid ad-blockers
alter table if exists ads rename to promotions;

-- Rename the RLS policy if it exists
do $$
begin
  if exists (select 1 from pg_policies where tablename = 'promotions' and policyname = 'Authenticated users can manage ads') then
    alter policy "Authenticated users can manage ads" on promotions rename to "Authenticated users can manage promotions";
  end if;
end
$$;

-- If policy didn't exist or was dropped, ensure it exists on the new table
drop policy if exists "Authenticated users can manage promotions" on promotions;
create policy "Authenticated users can manage promotions" on promotions for all using (auth.role() = 'authenticated');

-- Ensure public access policy exists
drop policy if exists "Public ads are viewable by everyone" on promotions;
create policy "Public promotions are viewable by everyone" on promotions for select using (true);
