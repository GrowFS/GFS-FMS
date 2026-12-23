-- FMS migration 02/04 — all tables, indexes, auth profile trigger
-- Requires: 20260328120100_fms_01_extensions.sql

-- Organisation & access
create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.platform_admins (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.departments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  name text not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, name)
);

create table public.organization_members (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null check (
    role in ('org_admin', 'process_manager', 'employee', 'viewer')
  ),
  department_id uuid references public.departments (id) on delete set null,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, user_id)
);

create table public.invitations (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  email text not null,
  role text not null check (
    role in ('org_admin', 'process_manager', 'employee', 'viewer')
  ),
  invited_by uuid not null references public.profiles (id) on delete cascade,
  token_hash text not null unique,
  expires_at timestamptz not null,
  accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index idx_organization_members_user on public.organization_members (user_id);
create index idx_organization_members_org on public.organization_members (organization_id);
create index idx_departments_org on public.departments (organization_id);

-- Process templates & instances
create table public.process_templates (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  name text not null,
  description text,
  is_active boolean not null default true,
  created_by uuid not null references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.process_template_versions (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  process_template_id uuid not null references public.process_templates (id) on delete cascade,
  version_number integer not null check (version_number > 0),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  published_at timestamptz,
  published_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (process_template_id, version_number)
);

create table public.process_template_tasks (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  process_template_version_id uuid not null references public.process_template_versions (id) on delete cascade,
  title text not null,
  description text,
  sort_order integer not null default 0,
  estimated_effort_hours numeric(10, 2),
  default_duration_days integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.process_template_dependencies (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  process_template_version_id uuid not null references public.process_template_versions (id) on delete cascade,
  predecessor_task_id uuid not null references public.process_template_tasks (id) on delete cascade,
  successor_task_id uuid not null references public.process_template_tasks (id) on delete cascade,
  dependency_type text not null default 'finish_to_start' check (
    dependency_type in ('finish_to_start', 'start_to_start', 'finish_to_finish', 'start_to_finish')
  ),
  logic_type text not null default 'and' check (logic_type in ('and', 'or')),
  created_at timestamptz not null default now(),
  check (predecessor_task_id <> successor_task_id)
);

create table public.process_instances (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  process_template_version_id uuid not null references public.process_template_versions (id) on delete restrict,
  name text not null,
  status text not null default 'planned' check (
    status in ('planned', 'active', 'on_hold', 'completed', 'cancelled')
  ),
  process_manager_id uuid references public.profiles (id) on delete set null,
  planned_start_at timestamptz,
  planned_end_at timestamptz,
  forecast_start_at timestamptz,
  forecast_end_at timestamptz,
  actual_start_at timestamptz,
  actual_end_at timestamptz,
  created_by uuid not null references public.profiles (id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.process_instance_links (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  source_process_instance_id uuid not null references public.process_instances (id) on delete cascade,
  target_process_instance_id uuid not null references public.process_instances (id) on delete cascade,
  link_type text not null default 'related',
  created_at timestamptz not null default now(),
  check (source_process_instance_id <> target_process_instance_id)
);

-- Task execution
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  process_instance_id uuid not null references public.process_instances (id) on delete cascade,
  process_template_task_id uuid references public.process_template_tasks (id) on delete set null,
  title text not null,
  description text,
  status text not null default 'pending' check (
    status in (
      'pending',
      'ready',
      'in_progress',
      'blocked',
      'completed',
      'cancelled'
    )
  ),
  planned_start_at timestamptz,
  planned_end_at timestamptz,
  forecast_start_at timestamptz,
  forecast_end_at timestamptz,
  actual_start_at timestamptz,
  actual_end_at timestamptz,
  committed_deadline_at timestamptz,
  estimated_effort_hours numeric(10, 2),
  actual_effort_hours numeric(10, 2),
  is_blocked boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.task_dependencies (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  process_instance_id uuid not null references public.process_instances (id) on delete cascade,
  predecessor_task_id uuid not null references public.tasks (id) on delete cascade,
  successor_task_id uuid not null references public.tasks (id) on delete cascade,
  dependency_type text not null default 'finish_to_start',
  logic_type text not null default 'and' check (logic_type in ('and', 'or')),
  created_at timestamptz not null default now(),
  check (predecessor_task_id <> successor_task_id)
);

create table public.task_assignments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  task_id uuid not null references public.tasks (id) on delete cascade,
  assignee_id uuid not null references public.profiles (id) on delete cascade,
  assigned_by uuid references public.profiles (id) on delete set null,
  is_primary boolean not null default true,
  created_at timestamptz not null default now(),
  unique (task_id, assignee_id)
);

create table public.task_status_history (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  task_id uuid not null references public.tasks (id) on delete cascade,
  from_status text,
  to_status text not null,
  changed_by uuid not null references public.profiles (id) on delete restrict,
  note text,
  created_at timestamptz not null default now()
);

create table public.task_time_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  task_id uuid not null references public.tasks (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  hours numeric(10, 2) not null check (hours >= 0),
  logged_at timestamptz not null default now(),
  note text,
  created_at timestamptz not null default now()
);

create table public.task_blockers (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  task_id uuid not null references public.tasks (id) on delete cascade,
  reported_by uuid not null references public.profiles (id) on delete restrict,
  description text not null,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.task_comments (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  task_id uuid not null references public.tasks (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- System
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  payload jsonb not null default '{}'::jsonb,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.notification_preferences (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  channel text not null default 'in_app',
  event_type text not null,
  enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, user_id, channel, event_type)
);

create table public.process_events (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.organizations (id) on delete cascade,
  process_instance_id uuid references public.process_instances (id) on delete cascade,
  task_id uuid references public.tasks (id) on delete cascade,
  event_type text not null,
  payload jsonb not null default '{}'::jsonb,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references public.organizations (id) on delete set null,
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create trigger organizations_updated before update on public.organizations
  for each row execute function public.set_updated_at();
create trigger profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger organization_members_updated before update on public.organization_members
  for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(new.raw_user_meta_data ->> 'full_name', null)
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
