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

## Markup, not behaviour

A component in this repo renders and nothing else: no `useState`, no `useEffect`, no
async handlers, no data massaging. Behaviour lives in a hook the component calls, which is
what makes the behaviour testable without a DOM and the markup reviewable without
tracing state -- and every hook we own carries a sibling test, enforced by
`src/test/every-hook-is-tested.test.ts`.

Branching on props or on a value a hook returned is still markup -- `status === 'loading'
? <Spinner/> : <Outlet/>` is fine. The line is *owning* state or effects, not reading them.

## No i18n in this layer

Strings arrive as props, already translated. `useTranslation` reaches into `core/i18n`,
which this layer may not import -- and rightly so, because a product-blind component has
no business knowing your copy. `Spinner` takes `label`; it does not look one up.

`generated/` is forbidden here, and it is the rule worth most: a component whose prop
type is regenerated from the backend schema is a component the backend can break.
Charts take data props — they must not know what "volume" or "e1RM" means.
