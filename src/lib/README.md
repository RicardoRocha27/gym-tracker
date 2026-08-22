# L0 `lib/` — pure · generic · zero coupling

Things that would be equally correct in someone else's product: formatting, generic
hooks, design tokens, generic TS helpers.

**Membership test:** the file contains no `@/` import. Not "few" — none. Enforced by
`style/noRestrictedImports` in `biome.json`.

This is the one layer where grouping by technical kind is correct (`hooks/`, `format/`,
`tokens/`) because everything here is generic by definition. Everywhere else, group by
concern.

Named `lib/` and not `shared/` or `common/` on purpose: the name should not invite
deposits.
