import { useEffect } from 'react'
import { setSplashProgress } from './splash'

/** Reports a reached boot milestone to the splash's progress bar. */
export function useSplashProgress(fraction: number | null) {
  useEffect(() => {
    if (fraction !== null) setSplashProgress(fraction)
  }, [fraction])
}
