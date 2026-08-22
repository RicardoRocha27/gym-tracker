# `generated/` — the backend contract · never hand-edited

A peer of `lib/`, not one of the five layers: product-specific but not infrastructure and
owned by no slice.

Regenerate with `pnpm gen:types` (`supabase gen types typescript`). Committed so CI can
fail on drift between the schema and the client.

Importable by `core/`, `modules/` and `app/`. **Never by `components/`** — that single
line keeps the presentation layer independent of the backend's release schedule.
