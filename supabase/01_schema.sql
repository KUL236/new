-- IS LOOPX — Supabase (PostgreSQL) schema. Run once in Supabase → SQL Editor.

create extension if not exists pgcrypto;

-- Who is allowed into the admin panel
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  email text not null check (char_length(email) between 5 and 200),
  company text,
  project_type text not null,
  message text not null check (char_length(message) between 10 and 5000),
  status text not null default 'new' check (status in ('new','in_progress','done','spam')),
  admin_notes text,
  ip_hash text
);

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text,
  email text,
  rating int not null check (rating between 1 and 5),
  message text not null check (char_length(message) between 3 and 3000),
  status text not null default 'new' check (status in ('new','reviewed','archived')),
  admin_notes text,
  ip_hash text
);

create table if not exists public.chat_logs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  session_id text not null,
  user_message text not null,
  agent_reply text not null,
  ip_hash text
);

create index if not exists inquiries_created_idx on public.inquiries (created_at desc);
create index if not exists feedback_created_idx on public.feedback (created_at desc);
create index if not exists chat_logs_session_idx on public.chat_logs (session_id, created_at);
create index if not exists inquiries_iphash_idx on public.inquiries (ip_hash, created_at);
create index if not exists feedback_iphash_idx on public.feedback (ip_hash, created_at);
create index if not exists chat_logs_iphash_idx on public.chat_logs (ip_hash, created_at);

-- Row Level Security: visitors can NEVER read or write directly.
-- Public forms go through Netlify Functions (service-role key, server side only).
-- Only signed-in admins listed in admin_users can read / manage data.
alter table public.admin_users enable row level security;
alter table public.inquiries enable row level security;
alter table public.feedback enable row level security;
alter table public.chat_logs enable row level security;

create or replace function public.is_admin() returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

drop policy if exists "admin reads self" on public.admin_users;
create policy "admin reads self" on public.admin_users for select to authenticated using (user_id = auth.uid());

drop policy if exists "admin all inquiries" on public.inquiries;
create policy "admin all inquiries" on public.inquiries for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin all feedback" on public.feedback;
create policy "admin all feedback" on public.feedback for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "admin all chat_logs" on public.chat_logs;
create policy "admin all chat_logs" on public.chat_logs for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Table permissions. Newer Supabase projects do not grant these automatically.
-- Visitors (anon) get nothing; signed-in users are still limited to admins by the policies above.
grant usage on schema public to service_role, authenticated;
grant select, insert, update, delete on public.inquiries, public.feedback, public.chat_logs to service_role;
grant select, update, delete on public.inquiries, public.feedback, public.chat_logs to authenticated;
grant select on public.admin_users to authenticated;
