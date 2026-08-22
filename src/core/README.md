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

`config` → `api` → `i18n` → `auth` → `db` → `sync` → `prefs` → `navigation`

A concern keeps everything about itself together, and grows the same folders a slice does
once it has earned them -- `auth/` currently has `components/`, `hooks/` and `i18n/`
alongside its provider and actions. Three levels (`core/<concern>/<kind>/`) is the same
depth limit slices get.

Keep that a shallow DAG. Same-layer imports are allowed (`api` needs `auth` for a
token), which is why `suspicious/noImportCycles` is scoped to this layer — core has no
structural defence against cycles the way slices do, and it is where a cycle hurts most.

## Translations belong to the concern that uses them

`core/i18n` holds the *setup* and nothing else. Each concern owns its own messages under
`<concern>/i18n/` and exports them; `app/i18n.ts` is what hands the namespaces over,
because `core/` may not import a slice and so must never hold the list of them. A new
slice adds one line there and `core/i18n` never learns any feature's name.

Every string is namespaced -- `defaultNS` is off deliberately, so a lookup that forgets
its namespace fails loudly instead of resolving somewhere surprising. Keys are typed
through the module augmentation in `app/i18next.d.ts`, which sits in `app/` for the same
reason the runtime list does.

`components/` may never import `core/`. That asymmetry is what keeps the pair acyclic,
and it is why generic utilities live in `lib/` rather than here.
