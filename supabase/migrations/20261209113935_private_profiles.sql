begin;
create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null check (
    display_name = btrim(display_name) and char_length(display_name) between 1 and 80
  )
);
alter table public.profiles enable row level security;
revoke all privileges on public.profiles from public, anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
create policy read_own_profile on public.profiles for select to authenticated
  using (user_id = (select auth.uid()));
create policy create_own_profile on public.profiles for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy edit_own_profile on public.profiles for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
commit;
