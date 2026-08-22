// Regenerates the per-slice sibling rules in biome.json from the folders in
// src/modules. Run with --check in CI to fail on drift.
//
// It owns exactly the override blocks whose `includes` is ["src/modules/<slice>/**"],
// and leaves every hand-written layer block alone. The vendor/generated exclusion
// must stay last, so generated blocks are spliced in before it.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const configPath = resolve(root, 'biome.json')
const sliceBlock = /^src\/modules\/([^/]+)\/\*\*$/

const slices = readdirSync(resolve(root, 'src/modules'), { withFileTypes: true })
  .filter((e) => e.isDirectory())
  .map((e) => e.name)
  .sort()

const config = JSON.parse(readFileSync(configPath, 'utf8'))
const isGenerated = (o) => o.includes?.length === 1 && sliceBlock.test(o.includes[0])
const isVendorExclusion = (o) => o.includes?.some((p) => p.startsWith('src/components/vendor'))

const handWritten = (config.overrides ?? []).filter((o) => !isGenerated(o))
const tail = handWritten.filter(isVendorExclusion)
const head = handWritten.filter((o) => !isVendorExclusion(o))

const message = (slice) =>
  `Slice "${slice}" may not import another slice. Compose them in app/, invert with a prop or slot, ` +
  `promote the shared thing to core/, or duplicate it -- in that order. If the data is what crosses, ` +
  `the fix is usually one denormalised field on the endpoint. A cross-slice edge is a reviewed ` +
  `exception targeting modules/<slice>/public.ts, declared here with a reason.`

config.overrides = [
  ...head,
  ...slices.map((slice) => ({
    includes: [`src/modules/${slice}/**`],
    linter: {
      rules: {
        style: {
          noRestrictedImports: {
            level: 'error',
            options: {
              patterns: [
                { group: ['@/modules/**', `!@/modules/${slice}/**`], message: message(slice) },
              ],
            },
          },
        },
      },
    },
  })),
  ...tail,
]

const current = readFileSync(configPath, 'utf8')
const label = slices.join(', ') || 'none'

// Compared as parsed JSON, not as text: biome formats biome.json itself (it collapses
// short arrays onto one line), so a byte comparison would report drift after every fix.
const drifted = JSON.stringify(JSON.parse(current).overrides) !== JSON.stringify(config.overrides)

if (process.argv.includes('--check')) {
  if (drifted) {
    console.error(
      `biome.json is out of date with src/modules (${slices.length} slice(s): ${label}).\nRun: pnpm layers`,
    )
    process.exit(1)
  }
  console.log(`layer rules up to date (${slices.length} slice(s): ${label})`)
} else {
  writeFileSync(configPath, `${JSON.stringify(config, null, 2)}\n`)
  console.log(`wrote sibling rules for ${slices.length} slice(s): ${label}`)
}
