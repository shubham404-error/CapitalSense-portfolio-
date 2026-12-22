begin;

create extension if not exists citext with schema extensions;

create table if not exists public.newsletter_subscriptions (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email extensions.citext not null unique,
  display_name text,
  status text not null default 'subscribed' check (status in ('subscribed', 'unsubscribed', 'suppressed')),
  source text not null default 'account_sign_in',
  consent_version text not null default '2026-11-18',
  consented_at timestamptz,
  unsubscribed_at timestamptz,
  provider_contact_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.newsletter_consent_events (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  email extensions.citext not null,
  action text not null check (action in ('subscribed', 'unsubscribed', 'suppressed')),
  source text not null,
  consent_version text not null,
  occurred_at timestamptz not null default now()
);

create table if not exists public.newsletter_campaigns (
  id uuid primary key default gen_random_uuid(),
  subject text not null,
  preview_text text,
  canonical_url text,
  provider_broadcast_id text,
  status text not null default 'draft' check (status in ('draft', 'scheduled', 'sent', 'failed', 'cancelled')),
  scheduled_at timestamptz,
  sent_at timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.newsletter_subscriptions enable row level security;
alter table public.newsletter_consent_events enable row level security;
alter table public.newsletter_campaigns enable row level security;

drop policy if exists "newsletter subscriber reads own preference" on public.newsletter_subscriptions;
create policy "newsletter subscriber reads own preference"
  on public.newsletter_subscriptions for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "newsletter subscriber updates own preference" on public.newsletter_subscriptions;

create index if not exists newsletter_subscriptions_status_idx
  on public.newsletter_subscriptions(status, consented_at desc);
create index if not exists newsletter_consent_events_user_idx
  on public.newsletter_consent_events(user_id, occurred_at desc);
create index if not exists newsletter_campaigns_created_by_idx
  on public.newsletter_campaigns(created_by);

create or replace function public.touch_newsletter_updated_at()
returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists newsletter_subscriptions_touch on public.newsletter_subscriptions;
create trigger newsletter_subscriptions_touch before update on public.newsletter_subscriptions
for each row execute function public.touch_newsletter_updated_at();

drop trigger if exists newsletter_campaigns_touch on public.newsletter_campaigns;
create trigger newsletter_campaigns_touch before update on public.newsletter_campaigns
for each row execute function public.touch_newsletter_updated_at();

revoke all on public.newsletter_subscriptions from anon;
revoke all on public.newsletter_subscriptions from authenticated, service_role;
revoke all on public.newsletter_consent_events from anon, authenticated, service_role;
revoke all on public.newsletter_campaigns from anon, authenticated, service_role;
revoke all on function public.touch_newsletter_updated_at() from public;

grant select on public.newsletter_subscriptions to authenticated;
grant select, insert, update on public.newsletter_subscriptions to service_role;
grant select, insert on public.newsletter_consent_events to service_role;
grant select, insert, update on public.newsletter_campaigns to service_role;
grant usage, select on sequence public.newsletter_consent_events_id_seq to service_role;

create or replace function public.record_newsletter_preference(
  p_user_id uuid,
  p_email extensions.citext,
  p_display_name text,
  p_action text,
  p_source text,
  p_consent_version text,
  p_occurred_at timestamptz default now()
)
returns public.newsletter_subscriptions
language plpgsql
security invoker
set search_path = ''
as $$
declare
  saved public.newsletter_subscriptions;
begin
  if p_action not in ('subscribed', 'unsubscribed') then
    raise exception 'Unsupported newsletter preference';
  end if;

  insert into public.newsletter_subscriptions (
    user_id, email, display_name, status, source, consent_version,
    consented_at, unsubscribed_at, provider_contact_id
  ) values (
    p_user_id, p_email, p_display_name, p_action, p_source, p_consent_version,
    case when p_action = 'subscribed' then p_occurred_at else null end,
    case when p_action = 'unsubscribed' then p_occurred_at else null end,
    null
  )
  on conflict (user_id) do update set
    email = excluded.email,
    display_name = excluded.display_name,
    status = excluded.status,
    source = excluded.source,
    consent_version = excluded.consent_version,
    consented_at = excluded.consented_at,
    unsubscribed_at = excluded.unsubscribed_at,
    provider_contact_id = null
  returning * into saved;

  insert into public.newsletter_consent_events (
    user_id, email, action, source, consent_version, occurred_at
  ) values (
    p_user_id, p_email, p_action, p_source, p_consent_version, p_occurred_at
  );

  return saved;
end;
$$;

revoke all on function public.record_newsletter_preference(uuid, extensions.citext, text, text, text, text, timestamptz) from public, anon, authenticated;
grant execute on function public.record_newsletter_preference(uuid, extensions.citext, text, text, text, text, timestamptz) to service_role;

notify pgrst, 'reload schema';
commit;
