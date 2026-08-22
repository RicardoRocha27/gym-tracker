import { z } from 'zod'

// Validated once, at module load, so a missing or malformed value fails immediately with
// a readable message instead of surfacing later as an opaque 401 from PostgREST.
const schema = z.object({
  VITE_SUPABASE_URL: z.url(),
  VITE_SUPABASE_PUBLISHABLE_KEY: z.string().min(1),
})

const parsed = schema.safeParse(import.meta.env)

if (!parsed.success) {
  const missing = Object.keys(z.flattenError(parsed.error).fieldErrors).join(', ')
  throw new Error(
    `Invalid environment: ${missing}. Copy .env.example to .env.local and fill it in.`,
  )
}

export const env = {
  supabaseUrl: parsed.data.VITE_SUPABASE_URL,
  supabasePublishableKey: parsed.data.VITE_SUPABASE_PUBLISHABLE_KEY,
} as const
