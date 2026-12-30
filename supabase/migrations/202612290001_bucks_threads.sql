begin;
create table public.bucks_entitlements (
  user_id uuid primary key references auth.users(id) on delete cascade,
  enabled boolean not null default false,
  granted_at timestamptz
);
alter table public.bucks_entitlements enable row level security;
grant select on public.bucks_entitlements to authenticated;
create policy bucks_entitlements_owner_read on public.bucks_entitlements for select to authenticated using ((select auth.uid())=user_id);
create table public.bucks_threads (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  consent_version text not null check(consent_version='2026-12-30'),
  consented_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index bucks_threads_owner_created on public.bucks_threads(user_id,created_at desc);
create table public.bucks_messages (
  id uuid primary key default gen_random_uuid(),
  sequence bigint generated always as identity unique,
  thread_id uuid not null references public.bucks_threads(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check(role in ('user','bucks')),
  content text not null check(char_length(content) between 1 and 4000),
  context_version text,
  source_ids text[] not null default '{}'::text[] check(cardinality(source_ids)<=30),
  created_at timestamptz not null default now()
);
create index bucks_messages_thread_sequence on public.bucks_messages(thread_id,sequence);
alter table public.bucks_threads enable row level security;
alter table public.bucks_messages enable row level security;
grant select on public.bucks_threads,public.bucks_messages to authenticated;
create policy bucks_threads_owner_read on public.bucks_threads for select to authenticated using ((select auth.uid())=user_id);
create policy bucks_messages_owner_read on public.bucks_messages for select to authenticated using ((select auth.uid())=user_id);
create table public.bucks_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  usage_day date not null,
  calls integer not null default 0,
  primary key(user_id,usage_day)
);
alter table public.bucks_usage enable row level security;
revoke all on public.bucks_usage from anon,authenticated;
create function public.consume_bucks_quota(subject uuid) returns boolean
language plpgsql security definer set search_path='' as $$
declare consumed integer;
begin
  insert into public.bucks_usage as u(user_id,usage_day,calls) values(subject,(now() at time zone 'Asia/Kolkata')::date,1)
  on conflict(user_id,usage_day) do update set calls=u.calls+1 where u.calls<30
  returning calls into consumed;
  return consumed is not null;
end; $$;
revoke all on function public.consume_bucks_quota(uuid) from public,anon,authenticated;
grant execute on function public.consume_bucks_quota(uuid) to service_role;
notify pgrst,'reload schema';
commit;
