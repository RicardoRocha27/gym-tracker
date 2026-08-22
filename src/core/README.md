# L2 `core/` — product infrastructure · small on purpose

The platform features run on. Product-specific — it knows this app exists — but owned by
no single feature. `core/` is the slice with no domain of its own: the one everybody is
allowed to stand on.

**Membership test:** if every feature were deleted tomorrow, would this still need to
exist for the app to boot and render a page? Yes → core. No → it belongs to a slice.

Gate additions on **all three**, not one:

1. More than one slice genuinely needs it *today*, not hypothetically.
2. No slice can reasonably claim ownership of it.
3. Leaving it out would force a slice to import another slice.

Group by concern, one folder each, never `core/hooks/` or `core/utils/` — kind-grouping
here is how the junk drawer starts. Planned concerns, in dependency order:

`config` → `api` → `auth` → `db` → `sync` → `prefs` → `navigation`

Keep that a shallow DAG. Same-layer imports are allowed (`api` needs `auth` for a
token), which is why `suspicious/noImportCycles` is scoped to this layer — core has no
structural defence against cycles the way slices do, and it is where a cycle hurts most.

`components/` may never import `core/`. That asymmetry is what keeps the pair acyclic,
and it is why generic utilities live in `lib/` rather than here.
