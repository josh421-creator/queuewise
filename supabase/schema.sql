create extension if not exists pgcrypto;

create table if not exists public.org_members (
  org_id uuid not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('staff', 'admin')),
  created_at timestamptz not null default now(),
  primary key (org_id, user_id)
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null,
  name text not null check (length(trim(name)) between 1 and 80),
  average_service_minutes integer not null default 10 check (average_service_minutes between 1 and 240),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (org_id, id)
);

create table if not exists public.queue_entries (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null,
  service_id uuid not null,
  ticket_code text not null check (ticket_code ~ '^[A-Z0-9-]{2,32}$'),
  status text not null default 'waiting' check (status in ('waiting', 'serving', 'done', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (org_id, service_id) references public.services(org_id, id),
  unique (org_id, ticket_code)
);

create index if not exists queue_entries_waiting_idx
  on public.queue_entries (org_id, service_id, created_at)
  where status = 'waiting';

alter table public.org_members enable row level security;
alter table public.services enable row level security;
alter table public.queue_entries enable row level security;

create policy "members can read own membership"
  on public.org_members for select to authenticated
  using (user_id = (select auth.uid()));

create policy "members can read services"
  on public.services for select to authenticated
  using (exists (
    select 1 from public.org_members m
    where m.org_id = services.org_id and m.user_id = (select auth.uid())
  ));

create policy "members can read queue"
  on public.queue_entries for select to authenticated
  using (exists (
    select 1 from public.org_members m
    where m.org_id = queue_entries.org_id and m.user_id = (select auth.uid())
  ));

create policy "members can add queue entries"
  on public.queue_entries for insert to authenticated
  with check (exists (
    select 1 from public.org_members m
    where m.org_id = queue_entries.org_id and m.user_id = (select auth.uid())
  ));

create policy "members can update queue entries"
  on public.queue_entries for update to authenticated
  using (exists (
    select 1 from public.org_members m
    where m.org_id = queue_entries.org_id and m.user_id = (select auth.uid())
  ))
  with check (exists (
    select 1 from public.org_members m
    where m.org_id = queue_entries.org_id and m.user_id = (select auth.uid())
  ));
