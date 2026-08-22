import { existsSync, readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

// The convention is only real if something checks it. Every hook we own carries a sibling
// test file; vendored code is exempt because we do not own its shape.
const src = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const EXEMPT = ['components/vendor', 'generated']
const IS_HOOK = /^use[-A-Z].*\.tsx?$/

function hookFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (EXEMPT.some((skip) => path.includes(skip))) return []
    if (entry.isDirectory()) return hookFiles(path)
    if (path.includes('.test.')) return []
    return IS_HOOK.test(entry.name) ? [path] : []
  })
}

describe('every hook we own has a sibling test', () => {
  const hooks = hookFiles(src)

  it('finds hooks to check at all, so a broken walk cannot pass vacuously', () => {
    expect(hooks.length).toBeGreaterThan(0)
  })

  it.each(hooks.map((h) => h.replace(`${src}/`, '')))('%s', (relative) => {
    const base = join(src, relative).replace(/\.tsx?$/, '')
    const hasTest = existsSync(`${base}.test.ts`) || existsSync(`${base}.test.tsx`)
    expect(hasTest, `missing ${relative.replace(/\.tsx?$/, '')}.test.ts`).toBe(true)
  })
})
