# Gym Tracker

A mobile-first web app for strength training. Plan your routines, log each set in a couple
of taps, and see what you lifted last time right where you need it.

![Three screens: home with a weekly goal and training calendar, a workout in progress, and a progress chart](docs/images/screens.png)

_Screenshots use sample data._

## What it does

- **Routines:** build a plan with target sets, reps, weight and rest, then start a workout from it.
- **Live workout:** tick off sets, see last time's numbers next to each exercise, and get a
  rest timer. You can add, reorder or swap exercises halfway through.
- **Progress:** personal records after each workout, a chart per exercise, a training
  calendar and a weekly goal.
- **Exercise library:** 873 exercises with search and filters, plus your own.
- **English and Portuguese.**

## Technical decisions

**Features can't import each other.** Each one (`exercises`, `routines`, `workouts`,
`progress`, `goals`) owns its data, logic and screens. They only meet in `app/`. Lint rules
enforce this, a script generates them from the folders on disk, and CI fails if they are out
of date.

**Ticking a set doesn't wait for the network.** The screen updates straight away and rolls
back if the save fails.

**Multi-step writes happen in one transaction.** Saving a routine or starting a workout is a
single Postgres function, so a failure can't leave half a workout behind. A unique index
allows only one active workout per user, so a double tap can't start two.

**Past workouts don't change.** A workout keeps its own copy of the exercises and sets, so
editing or deleting a routine never rewrites history.

**The database protects the data.** Every table has Row Level Security, so users can only
reach their own data, whatever the client asks for.

**Conventions are tested, not just written down.** The test suite fails if a custom hook has
no test, or if a translation exists in only one language. A mistyped translation key is a
type error.

## Stack

React 19, TypeScript, Vite, Tailwind CSS 4, shadcn/ui, React Router, TanStack Query and Form,
Supabase (Postgres and Google sign-in), Recharts, i18next, Biome and Vitest.

## Status

The features above work. There's no public demo at the moment.

Next up is **offline support**. Today the app needs a connection to save. The plan is to
store the active workout on the device and sync it in the background, as described in the
[engineering brief](docs/gym-tracker-engineering-brief.md). The profile page is also still to come.

## Running it

You need Node 22, pnpm and a Supabase project with Google sign-in turned on.

```bash
pnpm install
cp .env.example .env.local   # add your Supabase URL and publishable key
pnpm exec supabase link      # choose your project
pnpm db:push                 # create the tables and load the exercises
pnpm dev
```

`pnpm check` runs the import rules, lint, types and tests.

## More detail

- [Development guide](docs/development.md): commands, databases, deployment and architecture
- [Product brief](docs/gym-tracker-product-brief.md)
- [Engineering brief](docs/gym-tracker-engineering-brief.md)

Exercise data comes from [free-exercise-db](https://github.com/yuhonas/free-exercise-db)
(public domain).
