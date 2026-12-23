-- Template default assignee / target offset; notifications scoped to recipient

alter table public.process_template_tasks
  add column if not exists default_assignee_id uuid references public.profiles (id) on delete set null,
  add column if not exists default_target_days integer
    check (default_target_days is null or default_target_days >= 0);

drop policy if exists notifications_select on public.notifications;
drop policy if exists notifications_insert on public.notifications;
drop policy if exists notifications_update on public.notifications;
drop policy if exists notifications_delete on public.notifications;

create policy notifications_select on public.notifications
  for select to authenticated
  using (user_id = auth.uid());

create policy notifications_update on public.notifications
  for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());