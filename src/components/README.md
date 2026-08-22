# L1 `components/` — presentation · product-blind

Knows about interaction and appearance. Knows nothing about routines, workouts, sets,
or the backend's field names. May import `lib/` only.

**Membership test:** could this be dropped into an unrelated product and still make
sense, given the right props? If answering needs "well, it also fetches…", it is a slice
component.

Tiers, composing one way — `{vendor, atoms} → molecules → organisms`. The first two are
siblings, not levels: what separates them is provenance, not composition depth.

| tier | what |
|---|---|
| `vendor/` | shadcn/Radix primitives in their upstream shape. 61 of them; `components.json` points here. Excluded from lint and format. |
| `atoms/` | our own primitives: markup and styling, indivisible. Imports nothing of ours. |
| `molecules/` | compose atoms and vendored primitives. |
| `organisms/` | compose anything in the layer. |

`generated/` is forbidden here, and it is the rule worth most: a component whose prop
type is regenerated from the backend schema is a component the backend can break.
Charts take data props — they must not know what "volume" or "e1RM" means.
