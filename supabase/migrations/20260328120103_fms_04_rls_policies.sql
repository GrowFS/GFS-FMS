-- FMS migration 04/04 — enable RLS and policies
-- Requires: 20260328120102_fms_03_rls_helpers.sql

alter table public.organizations enable row level security;
alter table public.profiles enable row level security;
alter table public.platform_admins enable row level security;
alter table public.departments enable row level security;
alter table public.organization_members enable row level security;
alter table public.invitations enable row level security;
alter table public.process_templates enable row level security;
alter table public.process_template_versions enable row level security;
alter table public.process_template_tasks enable row level security;
alter table public.process_template_dependencies enable row level security;
alter table public.process_instances enable row level security;
alter table public.process_instance_links enable row level security;
alter table public.tasks enable row level security;
alter table public.task_dependencies enable row level security;
alter table public.task_assignments enable row level security;
alter table public.task_status_history enable row level security;
alter table public.task_time_logs enable row level security;
alter table public.task_blockers enable row level security;
alter table public.task_comments enable row level security;
alter table public.notifications enable row level security;
alter table public.notification_preferences enable row level security;
alter table public.process_events enable row level security;
alter table public.audit_logs enable row level security;

create policy profiles_select on public.profiles for select to authenticated
  using (
    id = auth.uid()
    or public.is_platform_admin()
    or exists (
      select 1 from public.organization_members om1
      join public.organization_members om2
        on om1.organization_id = om2.organization_id
      where om1.user_id = auth.uid()
        and om2.user_id = profiles.id
        and om1.is_active and om2.is_active
    )
  );

create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy platform_admins_select on public.platform_admins for select to authenticated
  using (user_id = auth.uid() or public.is_platform_admin());

create policy organizations_select on public.organizations for select to authenticated
  using (public.is_platform_admin() or public.is_org_member(id));

create policy organizations_insert on public.organizations for insert to authenticated
  with check (public.is_platform_admin());

create policy organizations_update on public.organizations for update to authenticated
  using (
    public.is_platform_admin()
    or public.has_org_role(id, array['org_admin'])
  );

create policy org_members_select on public.organization_members for select to authenticated
  using (public.is_platform_admin() or public.is_org_member(organization_id));

create policy org_members_insert on public.organization_members for insert to authenticated
  with check (
    public.is_platform_admin()
    or public.has_org_role(organization_id, array['org_admin'])
  );

create policy org_members_update on public.organization_members for update to authenticated
  using (
    public.is_platform_admin()
    or public.has_org_role(organization_id, array['org_admin'])
  );

do $$
declare
  t text;
begin
  foreach t in array array[
    'departments',
    'invitations',
    'process_templates',
    'process_template_versions',
    'process_template_tasks',
    'process_template_dependencies',
    'process_instances',
    'process_instance_links',
    'tasks',
    'task_dependencies',
    'task_assignments',
    'task_status_history',
    'task_time_logs',
    'task_blockers',
    'task_comments',
    'notifications',
    'notification_preferences',
    'process_events'
  ]
  loop
    execute format(
      'create policy %I_select on public.%I for select to authenticated using (public.is_platform_admin() or public.is_org_member(organization_id))',
      t, t
    );
    execute format(
      'create policy %I_insert on public.%I for insert to authenticated with check (public.is_platform_admin() or public.has_org_role(organization_id, array[''org_admin'', ''process_manager'']))',
      t, t
    );
    execute format(
      'create policy %I_update on public.%I for update to authenticated using (public.is_platform_admin() or public.has_org_role(organization_id, array[''org_admin'', ''process_manager''])) with check (public.is_platform_admin() or public.has_org_role(organization_id, array[''org_admin'', ''process_manager'']))',
      t, t
    );
    execute format(
      'create policy %I_delete on public.%I for delete to authenticated using (public.is_platform_admin() or public.has_org_role(organization_id, array[''org_admin'', ''process_manager'']))',
      t, t
    );
  end loop;
end $$;

create policy audit_logs_select on public.audit_logs for select to authenticated
  using (
    public.is_platform_admin()
    or (organization_id is not null and public.is_org_member(organization_id))
  );
