-- Favourites: per-user rows against the shared catalogue.
--
-- No surrogate key. (user_id, exercise_id) as the primary key makes an insert idempotent
-- under `on conflict do nothing`, so a retried or double-tapped favourite cannot produce a
-- duplicate -- the same property the sync queue will rely on later.
--
-- No update either: a favourite exists or it does not, so the toggle is insert/delete.

create table public.exercise_favourites (
  user_id uuid not null references auth.users (id) on delete cascade,
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, exercise_id)
);

comment on table public.exercise_favourites is
  'Which exercises a user has starred. Presence of a row is the whole state.';

-- The primary key already indexes (user_id, ...) for "my favourites"; this one serves the
-- embed in the other direction, when the catalogue query joins favourites onto exercises.
create index exercise_favourites_exercise_id_idx on public.exercise_favourites (exercise_id);

alter table public.exercise_favourites enable row level security;

grant select, insert, delete on public.exercise_favourites to authenticated;

create policy "a user sees only their own favourites"
on public.exercise_favourites for select to authenticated
using (user_id = (select auth.uid()));

create policy "a user may favourite only as themselves"
on public.exercise_favourites for insert to authenticated
with check (user_id = (select auth.uid()));

create policy "a user may unfavourite only their own"
on public.exercise_favourites for delete to authenticated
using (user_id = (select auth.uid()));
