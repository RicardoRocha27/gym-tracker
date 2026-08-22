# L3 `modules/` — the vertical slices · where the product lives

One folder per feature, holding everything it needs: API calls, schemas, state,
components, hooks, tests. When a requirement changes, you open one folder.

**Membership test:** can you name this folder with a word the product team already uses?
If the best name is `shared`, `common`, `utils` or `misc`, it is not a slice — it is
something not yet classified. `modules/shared` is banned outright.

**No sibling imports.** Generated per-slice by `scripts/gen-layer-rules.mjs` into
`biome.json`; `pnpm layers` regenerates, `pnpm layers:check` fails on drift.

Its components are markup and its logic is in hooks -- the same rule as
`components/`, see that README. Its user-facing strings live in `<slice>/i18n/` and are
registered from `app/i18n.ts`.

Inside a grown slice:

```
api/
  types.ts        row and filter types, and the column list
  keys.ts         query keys
  actions/        one file per call -- the raw fetch, no React
  queries/        one useQuery hook per read
  mutations/      one useMutation hook per write (arrives with the first write)
utils/            pure helpers and domain data owned by the slice
hooks/            feature logic
components/       feature UI, composed from components/ primitives
i18n/             en.json, pt.json, index.ts
constants.ts
```

Splitting `actions/` from `queries/` is what keeps correctness testable without React: a
query-building test drives the action directly, and the hook above it stays thin enough
that a light test covers it.

URL state uses **nuqs** (`useQueryStates`), whose `parseAsStringLiteral` is what makes an
edited URL safe -- a value outside the list reads as null instead of reaching the query.

A slice starts as **one file** and earns its folders. Do not scaffold `api/`, `hooks/`,
`components/` up front — that teaches people the structure is a form to fill in. No
`index.ts` barrel either: a slice's only consumer is `app/`, so there is nothing to hide
from. Deep imports from `app/` are fine.

Planned slices: `exercises`, `routines`, `workouts`, `analytics`, `goals`, `profile`.

`workouts` deliberately holds both the live session and history — same tables, same set
types, same validation, so they would share every pull request. History is a *place*,
not a noun.

## When one slice needs another

In order; the first that fits is the answer:

1. **Compose in `app/`** — most cross-slice needs are layout in disguise.
2. **Invert it** — the slice declares a slot and its type; `app/` passes the component.
3. **Promote to `core/`** — only when all three conditions above hold.
4. **Duplicate it** — two twelve-line lookalikes are not a DRY violation.

If it is the *data* that crosses, it is an API-shape problem, not a folder problem: have
the endpoint return it denormalised. "Last time" is exactly this — one RPC returning each
exercise with its previous sets, not a browser join against history.
