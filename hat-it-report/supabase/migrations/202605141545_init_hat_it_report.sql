-- HAT IT report schema (Phase 2)
-- Apply in Supabase SQL editor or via supabase migration tooling.

create extension if not exists pgcrypto;

create table if not exists public.user_roles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('viewer', 'editor', 'admin')),
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  month_key text not null unique,
  meeting_date date,
  participant text,
  source_file text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.issues (
  id uuid primary key default gen_random_uuid(),
  report_id uuid not null references public.reports(id) on delete cascade,
  issue_no integer not null,
  title text not null,
  ticket text,
  category text not null,
  status text not null check (status in ('d', 'p', 'h', 'n')),
  comment text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (report_id, issue_no)
);

create table if not exists public.issue_notes (
  id uuid primary key default gen_random_uuid(),
  issue_id uuid not null references public.issues(id) on delete cascade,
  note_text text not null,
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_reports_month_key on public.reports(month_key);
create index if not exists idx_issues_report_status on public.issues(report_id, status);
create index if not exists idx_issues_report_category on public.issues(report_id, category);
create index if not exists idx_issue_notes_issue_updated on public.issue_notes(issue_id, updated_at desc);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_reports_updated_at on public.reports;
create trigger trg_reports_updated_at
before update on public.reports
for each row execute function public.set_updated_at();

drop trigger if exists trg_issues_updated_at on public.issues;
create trigger trg_issues_updated_at
before update on public.issues
for each row execute function public.set_updated_at();

drop trigger if exists trg_issue_notes_updated_at on public.issue_notes;
create trigger trg_issue_notes_updated_at
before update on public.issue_notes
for each row execute function public.set_updated_at();

-- Role helpers
create or replace function public.my_role()
returns text
language sql
stable
as $$
  select coalesce((select role from public.user_roles where user_id = auth.uid()), 'viewer');
$$;

-- RLS
alter table public.user_roles enable row level security;
alter table public.reports enable row level security;
alter table public.issues enable row level security;
alter table public.issue_notes enable row level security;

-- user_roles policies
DROP POLICY IF EXISTS "user_roles_select_self_or_admin" ON public.user_roles;
create policy "user_roles_select_self_or_admin"
on public.user_roles
for select
using (auth.uid() = user_id or public.my_role() = 'admin');

DROP POLICY IF EXISTS "user_roles_admin_all" ON public.user_roles;
create policy "user_roles_admin_all"
on public.user_roles
for all
using (public.my_role() = 'admin')
with check (public.my_role() = 'admin');

-- reports policies
DROP POLICY IF EXISTS "reports_select_all_auth" ON public.reports;
create policy "reports_select_all_auth"
on public.reports
for select
using (auth.uid() is not null);

DROP POLICY IF EXISTS "reports_write_editor_admin" ON public.reports;
create policy "reports_write_editor_admin"
on public.reports
for insert
with check (public.my_role() in ('editor', 'admin'));

DROP POLICY IF EXISTS "reports_update_editor_admin" ON public.reports;
create policy "reports_update_editor_admin"
on public.reports
for update
using (public.my_role() in ('editor', 'admin'))
with check (public.my_role() in ('editor', 'admin'));

DROP POLICY IF EXISTS "reports_delete_admin" ON public.reports;
create policy "reports_delete_admin"
on public.reports
for delete
using (public.my_role() = 'admin');

-- issues policies
DROP POLICY IF EXISTS "issues_select_all_auth" ON public.issues;
create policy "issues_select_all_auth"
on public.issues
for select
using (auth.uid() is not null);

DROP POLICY IF EXISTS "issues_write_editor_admin" ON public.issues;
create policy "issues_write_editor_admin"
on public.issues
for insert
with check (public.my_role() in ('editor', 'admin'));

DROP POLICY IF EXISTS "issues_update_editor_admin" ON public.issues;
create policy "issues_update_editor_admin"
on public.issues
for update
using (public.my_role() in ('editor', 'admin'))
with check (public.my_role() in ('editor', 'admin'));

DROP POLICY IF EXISTS "issues_delete_admin" ON public.issues;
create policy "issues_delete_admin"
on public.issues
for delete
using (public.my_role() = 'admin');

-- issue_notes policies
DROP POLICY IF EXISTS "issue_notes_select_all_auth" ON public.issue_notes;
create policy "issue_notes_select_all_auth"
on public.issue_notes
for select
using (auth.uid() is not null);

DROP POLICY IF EXISTS "issue_notes_insert_editor_admin" ON public.issue_notes;
create policy "issue_notes_insert_editor_admin"
on public.issue_notes
for insert
with check (public.my_role() in ('editor', 'admin'));

DROP POLICY IF EXISTS "issue_notes_update_editor_admin" ON public.issue_notes;
create policy "issue_notes_update_editor_admin"
on public.issue_notes
for update
using (public.my_role() in ('editor', 'admin'))
with check (public.my_role() in ('editor', 'admin'));

DROP POLICY IF EXISTS "issue_notes_delete_admin" ON public.issue_notes;
create policy "issue_notes_delete_admin"
on public.issue_notes
for delete
using (public.my_role() = 'admin');
