alter table public.quiz_questions enable row level security;
alter table public.badges enable row level security;

create policy "quiz questions readable" on public.quiz_questions
  for select using (true);

create policy "badges readable" on public.badges
  for select using (true);

create or replace function public.delete_my_data()
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then
    raise exception 'Not authenticated';
  end if;

  delete from storage.objects
  where name like uid::text || '/%';

  delete from public.user_badges where user_id = uid;
  delete from public.quiz_attempts where user_id = uid;
  delete from public.user_stats where user_id = uid;
  delete from public.reminders where user_id = uid;
  delete from public.medications where user_id = uid;
  delete from public.documents where user_id = uid;
  delete from public.health_notes where user_id = uid;
  delete from public.audit_log where user_id = uid;

  delete from public.messages
  where conversation_id in (select id from public.conversations where user_id = uid);
  delete from public.tool_calls
  where agent_run_id in (
    select r.id from public.agent_runs r
    join public.conversations c on c.id = r.conversation_id
    where c.user_id = uid
  );
  delete from public.agent_runs
  where conversation_id in (select id from public.conversations where user_id = uid);
  delete from public.conversations where user_id = uid;
  delete from public.profiles where user_id = uid;
end;
$$;

revoke all on function public.delete_my_data() from public;
grant execute on function public.delete_my_data() to authenticated;
