-- A goal, which the brief wants motivating rather than punishing: no streaks to break, no
-- record of failure. A period either met the target or it did not, and the next one starts
-- clean.
--
-- Only the weekly workout count is offered at first -- the brief's own release order puts a
-- basic weekly goal early and everything else late. The shape generalises so the rest arrives
-- as new enum values rather than as a new table: kind says what is counted, period says over
-- how long, target says how many.

create type goal_kind as enum ('workout_count');
create type goal_period as enum ('week');

create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind goal_kind not null,
  period goal_period not null,
  target integer not null check (target between 1 and 100),
  -- Paused rather than deleted, for the injuries, travel and plan changes the brief names.
  -- The target is still there to come back to.
  paused_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One goal per thing measured. Two weekly workout counts would be two answers to one question,
-- and it makes the write an upsert rather than a decision about which row to keep.
create unique index goals_one_per_kind on public.goals (user_id, kind, period);

create trigger goals_touch_updated_at
before update on public.goals
for each row execute function public.touch_updated_at();

alter table public.goals enable row level security;

grant select, insert, update, delete on public.goals to authenticated;

create policy "a user reaches only their own goals"
on public.goals for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));
