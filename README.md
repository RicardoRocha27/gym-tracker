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
| `pnpm seed:exercises` | Rebuild `data/exercises.seed.json` from free-exercise-db |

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

## Stack

React 19 + TypeScript + Vite · Tailwind v4 + shadcn/ui (Radix, Nova preset) · React
Router · TanStack Query · Dexie (IndexedDB) · Supabase (Google auth + Postgres + RLS) ·
Recharts · Biome (lint + format) · Vitest.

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
