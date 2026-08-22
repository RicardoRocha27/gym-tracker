# Gym Tracker

A local-first, mobile-first gym companion: plan routines, log sets in seconds, see what
you lifted last time, and watch progress over months. Strength training only — no step
counts, no heart rate.

- [Product brief](docs/gym-tracker-product-brief.md)
- [Engineering brief](docs/gym-tracker-engineering-brief.md)

## Commands

| Command | What it does |
|---|---|
| `pnpm dev` | Vite dev server |
| `pnpm check` | The full gate: layer rules → lint + format → types → tests |
| `pnpm fix` | Apply every safe lint and format fix |
| `pnpm layers` | Regenerate the per-slice import rules in `biome.json` |
| `pnpm dev:docker` | Dev server against the local Docker Supabase |
| `pnpm db:reset` | Recreate the local database and replay every migration |
| `pnpm db:push` | Apply migrations to the linked hosted project |
| `pnpm gen:types` | Regenerate `src/generated/database.types.ts` from the hosted schema |
| `pnpm seed:exercises` | Rebuild the catalogue seed and its migration from free-exercise-db |

## Deploying

Vercel builds it from `vercel.json`. Two things it needs that the repo cannot carry:

- **Environment variables** -- `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`,
  set for Production and Preview. They are read at runtime and validated on load, so a
  missing one fails with a readable message rather than an opaque 401.
- **Supabase must be told about the domain** -- add the deployment origin to
  Authentication -> URL Configuration -> Redirect URLs, and set Site URL to it. Without
  that, Google sign-in lands back on whatever Site URL currently says. Preview
  deployments get a new hostname each time, so a wildcard entry saves repeating this.

The SPA rewrite in `vercel.json` is what stops a refresh on `/exercises` returning a 404.

## Two databases, one set of migrations

`supabase/migrations/` drives both, which is what keeps them honest.

| | hosted project | local Docker stack |
|---|---|---|
| Used by | `pnpm dev`, `pnpm build`, deploys | `pnpm dev:docker` |
| Env file | `.env.local` | `.env.docker.local` |
| Google sign-in | works | **does not** -- no OAuth provider configured |
| Good for | anything touching auth, and day-to-day work | proving a migration before it reaches real data |

So the default is the hosted project: Google is the only way in, so local dev without it
cannot get past the sign-in screen. Docker earns its keep for schema work -- `pnpm
db:reset` replays every migration from scratch in seconds, which is how the catalogue's
category-enum mismatch was caught before it ever ran against real data -- and later for
exercising the offline sync queue without polluting real history.

Copy `.env.example` for the shape of both files. Vite gives `.env.<mode>.local` priority
over `.env.local`, which is the whole mechanism behind the override; putting the hosted
values in `.env.local` rather than `.env.development.local` is deliberate, so that
`pnpm build` and `pnpm preview` resolve them too.

## Architecture

Vertical slices on layered foundations. Features are vertical — each owns its data, logic
and screens, and never reaches sideways into another. Everything they stand on is
horizontal: three thin, strictly ordered layers.

| layer | what | may import |
|---|---|---|
| `lib/` | pure, generic, zero coupling | — |
| `components/` | presentation, product-blind | `lib/` |
| `core/` | product infrastructure no feature owns | `lib/`, `components/`, `generated/`, itself |
| `modules/` | the vertical slices | everything below, and its own slice |
| `app/` | routes and composition | everything |

`generated/` is a peer of `lib/`: the backend contract, never hand-edited, and never
imported by `components/`.

The whole rule set is a strict layer order plus one carve-out — slices may not import
each other. Each layer's README holds its membership test; `src/modules/README.md` holds
the four moves for when one slice needs another.

### What enforces it

One `noRestrictedImports` block per layer in `biome.json`, plus `noImportCycles` scoped
to `core/` and `components/` (the two layers that allow same-layer imports; the
no-siblings rule already makes cycles impossible inside `modules/`).

The per-slice sibling rules are generated from `src/modules/` by
`scripts/gen-layer-rules.mjs`, so they cannot drift from the folders on disk — `pnpm
layers` writes them, `pnpm layers:check` fails CI if they are stale. Cross-slice edges,
if any are ever granted, are declared there with a reason, which makes that file the
architecture's changelog.

The load-bearing property: the bands do not grow when you add features. A new feature
adds a folder to `modules/` and touches nothing below. If `core/` grows with the feature
count, a boundary was drawn in the wrong place.

## Two conventions worth knowing before writing a component

**Components are markup; logic lives in hooks.** No `useState`, `useEffect` or async
handlers in a component -- it calls a hook and renders what comes back. Reading state is
markup; owning it is not.

**Every hook we own has a sibling test.** Behaviour-only -- what the hook does, not how.
`src/test/every-hook-is-tested.test.ts` enforces the pairing, so an untested hook fails the
suite by name rather than by anyone noticing in review. Vendored code is exempt; we do not
own its shape.

**Every user-facing string is translated, namespaced by the concern that owns it.**
`core/i18n` holds only the setup; `core/auth/i18n/` holds auth's messages, and
`app/i18n.ts` is the single place that knows the full namespace list -- necessarily, since
`core/` may not import a slice. `en` and `pt` both ship, and a test fails if a key exists
in one and not the other. Keys are **typed**: `src/app/i18next.d.ts` augments i18next's
`CustomTypeOptions` from the English bundles, so `t('headlineTypo')` is a compile error
rather than a string that silently renders its own key. Components in `components/` take already-translated strings as
props, because that layer is product-blind and cannot reach i18n at all.

## Stack

React 19 + TypeScript + Vite · Tailwind v4 + shadcn/ui (Radix, Nova preset) · React
Router · TanStack Query · Dexie (IndexedDB) · Supabase (Google auth + Postgres + RLS) ·
Recharts · i18next + react-i18next · Biome (lint + format) · Vitest.

## Local-first, in one paragraph

IndexedDB is the source of truth for the active workout; TanStack Query is a cache, never
the durable store. Every row carries a client-generated UUIDv7 primary key, which makes
a retried sync an upsert of a row whose identity the client already chose — so "safe to
retry without duplicating a set" holds by construction rather than by policy. Completed
sets are append-only and cannot meaningfully conflict; routine names and notes are
last-write-wins on `updated_at`.

## The exercise catalogue

873 exercises from [free-exercise-db](https://github.com/yuhonas/free-exercise-db)
(Unlicense / public domain), shipped as a dataset rather than called as an API: one less
request, no runtime third party, and the catalogue is versioned with the code.

The dataset says nothing about how to *log* a movement, which is the field the product
actually turns on, so `tracking_format`, `default_rest_seconds` and `is_unilateral` are
derived in `scripts/lib/map-exercise.mjs` — heuristically, and meant to be corrected by
hand where the guess is poor.
