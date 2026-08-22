// Hotlinked from the dataset's repository for now: free, no upload step, and the images
// are public domain. The trade is a third-party dependency at runtime and nothing to show
// offline -- revisit by copying them into Supabase Storage when offline support lands.
const IMAGE_BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises'

export function exerciseImageUrl(path: string | undefined) {
  return path ? `${IMAGE_BASE}/${path}` : undefined
}
