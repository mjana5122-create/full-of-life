-- Full of Life: run this once in Supabase > SQL Editor > New query > Run.

-- One row per person, holding their entries.
create table if not exists public.journals (
  user_id uuid primary key references auth.users (id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.journals enable row level security;

-- Let signed-in people reach the table (the rules below still limit them to their own row).
revoke all on public.journals from anon;
grant select, insert, update, delete on public.journals to authenticated;

drop policy if exists "Read own journal" on public.journals;
drop policy if exists "Add own journal" on public.journals;
drop policy if exists "Change own journal" on public.journals;
drop policy if exists "Delete own journal" on public.journals;
create policy "Read own journal" on public.journals for select to authenticated using ((select auth.uid()) = user_id);
create policy "Add own journal" on public.journals for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Change own journal" on public.journals for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Delete own journal" on public.journals for delete to authenticated using ((select auth.uid()) = user_id);

-- Private photo storage: each person gets a folder named after their account id.
insert into storage.buckets (id, name, public)
values ('photos', 'photos', false)
on conflict (id) do nothing;

drop policy if exists "Read own photos" on storage.objects;
drop policy if exists "Add own photos" on storage.objects;
drop policy if exists "Change own photos" on storage.objects;
drop policy if exists "Delete own photos" on storage.objects;
create policy "Read own photos" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Add own photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Change own photos" on storage.objects for update to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "Delete own photos" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
