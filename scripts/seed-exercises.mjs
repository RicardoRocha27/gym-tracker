// Fetches the free-exercise-db dataset and writes data/exercises.seed.json in our row
// shape. A dataset rather than a runtime API: one less request, no third-party
// dependency at runtime, and the catalogue is versioned with the code.
//
//   pnpm seed:exercises            reuse the cached download if present
//   pnpm seed:exercises --refresh  re-download from GitHub
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { mapExercise } from './lib/map-exercise.mjs'

const SOURCE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json'
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const cachePath = resolve(root, 'data/exercises.source.json')
const outPath = resolve(root, 'data/exercises.seed.json')

mkdirSync(resolve(root, 'data'), { recursive: true })

if (process.argv.includes('--refresh') || !existsSync(cachePath)) {
  console.log(`fetching ${SOURCE}`)
  const response = await fetch(SOURCE)
  if (!response.ok) throw new Error(`${response.status} ${response.statusText}`)
  writeFileSync(cachePath, await response.text())
}

const source = JSON.parse(readFileSync(cachePath, 'utf8'))
const rows = source.map(mapExercise).sort((a, b) => a.name.localeCompare(b.name))

const duplicates = rows.length - new Set(rows.map((r) => r.slug)).size
if (duplicates > 0) throw new Error(`${duplicates} duplicate slug(s) in the dataset`)

writeFileSync(outPath, `${JSON.stringify(rows, null, 2)}\n`)

const tally = (key) =>
  Object.entries(
    rows.reduce((acc, r) => {
      const k = r[key] ?? 'null'
      acc[k] = (acc[k] ?? 0) + 1
      return acc
    }, {}),
  )
    .sort((a, b) => b[1] - a[1])
    .map(([k, n]) => `${k}=${n}`)
    .join('  ')

console.log(`wrote ${rows.length} exercises to data/exercises.seed.json`)
console.log(`  tracking_format  ${tally('tracking_format')}`)
console.log(`  category         ${tally('category')}`)
console.log(`  unilateral       ${rows.filter((r) => r.is_unilateral).length}`)
