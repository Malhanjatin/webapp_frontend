import '@fontsource-variable/inter'
import '@fontsource-variable/inter/wght-italic.css'
import '@/shared/styles/base.css'
import '@/shared/styles/components.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from '@/app/App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
