-- IT Operational Intelligence Center schema
-- Run inside Supabase SQL editor

create extension if not exists "uuid-ossp";

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role text not null default 'analyst',
  created_at timestamptz not null default now()
);

create table if not exists tickets (
  id uuid primary key default uuid_generate_v4(),
  ticket_no text unique not null,
  title text not null,
  priority text not null check (priority in ('P1','P2','P3','P4')),
  status text not null check (status in ('Open','In Progress','Resolved','Blocked')),
  team text not null,
  opened_at timestamptz not null default now(),
  closed_at timestamptz
);

create index if not exists idx_tickets_status on tickets(status);
create index if not exists idx_tickets_opened_at on tickets(opened_at desc);

create table if not exists assets (
  id uuid primary key default uuid_generate_v4(),
  asset_no text unique not null,
  name text not null,
  owner text not null,
  type text not null check (type in ('Laptop','Server','Network','Mobile')),
  health text not null check (health in ('Healthy','Warning','Critical')),
  last_seen timestamptz not null default now()
);

create index if not exists idx_assets_health on assets(health);

create table if not exists employee_lifecycle (
  id uuid primary key default uuid_generate_v4(),
  employee_no text unique not null,
  full_name text not null,
  department text not null,
  stage text not null check (stage in ('Onboarding','Active','Transition','Offboarding')),
  compliance text not null check (compliance in ('Compliant','Action Needed')),
  device_state text not null check (device_state in ('Ready','Pending','Issue')),
  updated_at timestamptz not null default now()
);

create index if not exists idx_employee_stage on employee_lifecycle(stage);

create table if not exists ai_insights (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  summary text not null,
  confidence int not null check (confidence between 0 and 100),
  impact text not null check (impact in ('High','Medium','Low')),
  created_at timestamptz not null default now()
);

create table if not exists activity_timeline (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  details text not null,
  severity text not null check (severity in ('info','warning','critical')),
  created_at timestamptz not null default now()
);

alter table profiles enable row level security;
alter table tickets enable row level security;
alter table assets enable row level security;
alter table employee_lifecycle enable row level security;
alter table ai_insights enable row level security;
alter table activity_timeline enable row level security;

create policy "authenticated read profiles"
  on profiles for select
  to authenticated
  using (true);

create policy "authenticated read tickets"
  on tickets for select
  to authenticated
  using (true);

create policy "authenticated read assets"
  on assets for select
  to authenticated
  using (true);

create policy "authenticated read employee lifecycle"
  on employee_lifecycle for select
  to authenticated
  using (true);

create policy "authenticated read ai insights"
  on ai_insights for select
  to authenticated
  using (true);

create policy "authenticated read timeline"
  on activity_timeline for select
  to authenticated
  using (true);

insert into tickets (ticket_no, title, priority, status, team)
values
('INC-10039', 'VPN gateway intermittent auth failures', 'P1', 'In Progress', 'Network Operations'),
('INC-10021', 'Mail relay latency for external recipients', 'P2', 'Open', 'Messaging'),
('REQ-9122', 'Device replacement for executive laptop', 'P3', 'Resolved', 'Workplace IT')
on conflict (ticket_no) do nothing;

insert into assets (asset_no, name, owner, type, health)
values
('AST-001', 'MacBook Pro 14', 'Finance', 'Laptop', 'Healthy'),
('AST-002', 'Dell PowerEdge R760', 'Core Infra', 'Server', 'Warning'),
('AST-003', 'Cisco C9300', 'Network', 'Network', 'Critical')
on conflict (asset_no) do nothing;

insert into employee_lifecycle (employee_no, full_name, department, stage, compliance, device_state)
values
('EMP-001', 'Avery Nguyen', 'Operations', 'Active', 'Compliant', 'Ready'),
('EMP-002', 'Jordan Patel', 'Security', 'Onboarding', 'Action Needed', 'Pending'),
('EMP-003', 'Riley Chen', 'Engineering', 'Transition', 'Compliant', 'Issue')
on conflict (employee_no) do nothing;

insert into ai_insights (title, summary, confidence, impact)
values
('SLA Risk in Tier-1 Queue', 'Ticket inflow between 09:00-11:00 exceeds staffing by 18%.', 92, 'High'),
('Recurring Patch Drift', '23 devices in two offices repeatedly miss patch window.', 88, 'Medium')
on conflict do nothing;

insert into activity_timeline (title, details, severity)
values
('Priority incident mitigated', 'Gateway failover completed and packet loss stabilized.', 'critical'),
('Asset compliance sync completed', 'MDM policy applied to 412 endpoints.', 'info')
on conflict do nothing;
