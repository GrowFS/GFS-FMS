-- Step 3: employees can update tasks they are assigned to; assignees can log status history

create or replace function public.is_task_assignee(p_task_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.task_assignments ta
    where ta.task_id = p_task_id
      and ta.assignee_id = auth.uid()
  );
$$;

revoke all on function public.is_task_assignee(uuid) from public;
grant execute on function public.is_task_assignee(uuid) to authenticated;

create policy tasks_update_assignee on public.tasks
  for update to authenticated
  using (
    public.is_task_assignee(id)
    and public.is_org_member(organization_id)
  )
  with check (
    public.is_task_assignee(id)
    and public.is_org_member(organization_id)
  );

create policy task_status_history_insert_assignee on public.task_status_history
  for insert to authenticated
  with check (
    public.is_org_member(organization_id)
    and changed_by = auth.uid()
    and public.is_task_assignee(task_id)
  );

create policy task_assignments_select_assignee on public.task_assignments
  for select to authenticated
  using (
    assignee_id = auth.uid()
    or public.is_platform_admin()
    or public.is_org_member(organization_id)
  );