-- ============================================================================
-- TaskFlow — Supabase Database Schema
-- Run this SQL inside your Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================================

-- 1. Create the `tasks` table
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text default '',
  priority text not null default 'Medium' check (priority in ('Low', 'Medium', 'High')),
  due_date date,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. Enable Row Level Security (RLS)
alter table public.tasks enable row level security;

-- 3. Create an open policy for this student assignment demo
-- Note: For a multi-user production app with login, restrict this policy using auth.uid().
drop policy if exists "Allow public CRUD access on tasks" on public.tasks;

create policy "Allow public CRUD access on tasks"
  on public.tasks
  for all
  to anon, authenticated
  using (true)
  with check (true);
