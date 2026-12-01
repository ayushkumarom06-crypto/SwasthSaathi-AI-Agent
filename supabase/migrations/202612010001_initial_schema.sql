create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade unique,
  display_name text,
  preferred_language text not null default 'en',
  age_range text,
  region text,
  companion_settings jsonb not null default '{}'::jsonb,
  unlocked_items jsonb not null default '{}'::jsonb,
  leaderboard_opt_in boolean not null default false,
  nickname text
);

create table if not exists public.health_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null,
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null,
  doc_type text not null,
  extracted_json jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  role text not null check (role in ('user','assistant','system')),
  agent text,
  content text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.agent_runs (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  agent text not null,
  input_summary text,
  output jsonb not null default '{}'::jsonb,
  status text not null,
  duration_ms integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.tool_calls (
  id uuid primary key default gen_random_uuid(),
  agent_run_id uuid not null references public.agent_runs(id) on delete cascade,
  tool_name text not null,
  input jsonb not null default '{}'::jsonb,
  output jsonb not null default '{}'::jsonb,
  status text not null,
  duration_ms integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.medications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  dosage text,
  schedule jsonb not null default '[]'::jsonb,
  start_date date,
  end_date date,
  taken_log jsonb not null default '[]'::jsonb
);

create table if not exists public.reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  medication_id uuid references public.medications(id) on delete cascade,
  remind_at timestamptz not null,
  status text not null default 'scheduled'
);

create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  action text not null,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  options jsonb not null,
  correct_index integer not null,
  explanation text not null,
  category text not null,
  difficulty text not null
);

create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id uuid references public.quiz_questions(id),
  selected_index integer not null,
  correct boolean not null,
  xp_earned integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.user_stats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade unique,
  xp integer not null default 0,
  level integer not null default 1,
  streak_count integer not null default 0,
  last_active_date date
);

create table if not exists public.badges (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  icon text
);

create table if not exists public.user_badges (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  badge_id uuid not null references public.badges(id) on delete cascade,
  earned_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.health_notes enable row level security;
alter table public.documents enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.agent_runs enable row level security;
alter table public.tool_calls enable row level security;
alter table public.medications enable row level security;
alter table public.reminders enable row level security;
alter table public.audit_log enable row level security;
alter table public.quiz_attempts enable row level security;
alter table public.user_stats enable row level security;
alter table public.user_badges enable row level security;

create policy "profiles own data" on public.profiles for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "health notes own data" on public.health_notes for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "documents own data" on public.documents for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "medications own data" on public.medications for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "reminders own data" on public.reminders for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "audit own data" on public.audit_log for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "quiz attempts own data" on public.quiz_attempts for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "stats own data" on public.user_stats for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "badges own data" on public.user_badges for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create policy "own conversations" on public.conversations for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own messages" on public.messages for all
  using (exists (select 1 from public.conversations c where c.id = conversation_id and c.user_id = auth.uid()))
  with check (exists (select 1 from public.conversations c where c.id = conversation_id and c.user_id = auth.uid()));
create policy "own agent runs" on public.agent_runs for all
  using (exists (select 1 from public.conversations c where c.id = conversation_id and c.user_id = auth.uid()))
  with check (exists (select 1 from public.conversations c where c.id = conversation_id and c.user_id = auth.uid()));
create policy "own tool calls" on public.tool_calls for all
  using (exists (select 1 from public.agent_runs r join public.conversations c on c.id=r.conversation_id where r.id=agent_run_id and c.user_id=auth.uid()))
  with check (exists (select 1 from public.agent_runs r join public.conversations c on c.id=r.conversation_id where r.id=agent_run_id and c.user_id=auth.uid()));

create or replace view public.leaderboard as
select p.nickname, p.companion_settings->>'companion_id' as companion_id, s.xp,
       case
         when s.xp >= 3000 then 'Gold'
         when s.xp >= 1500 then 'Silver'
         else 'Bronze'
       end as league
from public.profiles p
join public.user_stats s on s.user_id = p.user_id
where p.leaderboard_opt_in = true;
