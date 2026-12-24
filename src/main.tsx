import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/dm-sans/index.css'
import '@fontsource-variable/source-serif-4/index.css'
import '@fontsource-variable/source-serif-4/wght-italic.css'
import './styles.css'
import { App } from './App'

const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
if (device.connection?.saveData || (device.deviceMemory ?? 8) <= 2 || navigator.hardwareConcurrency <= 2) {
  document.documentElement.classList.add('economy')
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
