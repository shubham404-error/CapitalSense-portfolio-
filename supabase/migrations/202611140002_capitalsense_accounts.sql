begin;

-- CapitalSense-wide identity. Stride's existing public.profiles table remains
-- intact while every ecosystem app adopts this smaller shared account record.
create table if not exists public.account_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (display_name is null or char_length(trim(display_name)) between 1 and 80),
  username text unique check (username is null or username ~ '^[a-z][a-z0-9_]{2,29}$'),
  avatar_url text check (avatar_url is null or char_length(avatar_url) <= 2048),
  locale text not null default 'en-IN' check (char_length(locale) between 2 and 16),
  timezone text not null default 'Asia/Kolkata' check (char_length(timezone) between 3 and 64),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.account_profiles enable row level security;
revoke all on public.account_profiles from anon, authenticated;
grant select, insert, update, delete on public.account_profiles to authenticated;
drop policy if exists "Account owners can read their profile" on public.account_profiles;
create policy "Account owners can read their profile" on public.account_profiles
  for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "Account owners can create their profile" on public.account_profiles;
create policy "Account owners can create their profile" on public.account_profiles
  for insert to authenticated with check ((select auth.uid()) = user_id);
drop policy if exists "Account owners can update their profile" on public.account_profiles;
create policy "Account owners can update their profile" on public.account_profiles
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
drop policy if exists "Account owners can delete their profile" on public.account_profiles;
create policy "Account owners can delete their profile" on public.account_profiles
  for delete to authenticated using ((select auth.uid()) = user_id);

create or replace function public.create_capitalsense_account_profile()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.account_profiles (user_id, display_name, avatar_url)
  values (
    new.id,
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', '')), ''),
    nullif(trim(coalesce(new.raw_user_meta_data ->> 'avatar_url', new.raw_user_meta_data ->> 'picture', '')), '')
  )
  on conflict (user_id) do nothing;
  return new;
end;
$$;

revoke all on function public.create_capitalsense_account_profile() from public;
drop trigger if exists create_capitalsense_account_profile on auth.users;
create trigger create_capitalsense_account_profile
  after insert on auth.users
  for each row execute function public.create_capitalsense_account_profile();

-- Backfill current Stride/Supabase users without changing their auth IDs.
insert into public.account_profiles (user_id, display_name, avatar_url)
select
  id,
  nullif(trim(coalesce(raw_user_meta_data ->> 'full_name', raw_user_meta_data ->> 'name', '')), ''),
  nullif(trim(coalesce(raw_user_meta_data ->> 'avatar_url', raw_user_meta_data ->> 'picture', '')), '')
from auth.users
on conflict (user_id) do nothing;

update public.account_profiles account
set display_name = coalesce(account.display_name, stride.name),
    username = coalesce(account.username, stride.username),
    updated_at = now()
from public.profiles stride
where account.user_id = stride.user_id;

create table if not exists public.bhavcheck_watchlists (
  user_id uuid primary key references auth.users(id) on delete cascade,
  symbols text[] not null default '{}' check (cardinality(symbols) <= 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.bhavcheck_watchlists enable row level security;
revoke all on public.bhavcheck_watchlists from anon, authenticated;
grant select, insert, update, delete on public.bhavcheck_watchlists to authenticated;
drop policy if exists "Account owners manage their BhavCheck watchlist" on public.bhavcheck_watchlists;
create policy "Account owners manage their BhavCheck watchlist" on public.bhavcheck_watchlists
  for all to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

commit;
