import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { App } from '@/app/App'
import { bootProgress, hideSplashEventually, setSplashProgress } from '@/core/boot/splash'

// The bundle has evaluated, which is the first milestone worth reporting.
setSplashProgress(bootProgress.bundleReady)

const container = document.getElementById('root')
if (!container) throw new Error('Missing #root element in index.html')

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Screens dismiss the splash when they have content. This is only the backstop, so a screen
// that never reports ready cannot leave it up for ever.
hideSplashEventually()
