-- Optional dev seed (run manually after first user signup).
-- Replace UUIDs with your auth user id from Authentication → Users.

-- Example:
-- insert into public.platform_admins (user_id) values ('YOUR_USER_UUID');
--
-- insert into public.organizations (name, slug) values ('Acme Demo', 'acme-demo');
--
-- insert into public.organization_members (organization_id, user_id, role)
-- select o.id, 'YOUR_USER_UUID', 'org_admin'
-- from public.organizations o where o.slug = 'acme-demo';

-- Backfill assignments for instances launched before step 3 (assign to process manager):
-- insert into public.task_assignments (organization_id, task_id, assignee_id, assigned_by, is_primary)
-- select t.organization_id, t.id, pi.process_manager_id, pi.created_by, true
-- from public.tasks t
-- join public.process_instances pi on pi.id = t.process_instance_id
-- where not exists (select 1 from public.task_assignments ta where ta.task_id = t.id);
