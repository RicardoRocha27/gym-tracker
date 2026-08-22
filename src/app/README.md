# L4 `app/` — routes · composition · the only wiring layer

Route definitions, layouts, provider wiring, and the composition of slices into pages.
May import anything, which is why it must stay thin: the one layer with no mechanical
constraints, so discipline here is social.

**Working rule:** a file here reads as imports and JSX. Layout conditionals, yes. Data
transformation or business rules, no — when a file here grows a function worth testing,
that function is telling you which slice it wants to live in.

**Membership test:** would this code survive a change of routing library? If yes, it does
not belong here.

The route↔slice mapping is many-to-many, and holding it is this layer's entire job. A
slice is not a page: `/routines`, `/routines/:id` and `/routines/new` are all one slice,
while `/` composes several.

Pages with no slice of their own for now: the dashboard, and the calendar (a read over
completed workouts until scheduling gives it data of its own).
