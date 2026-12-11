import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/cherry-bomb-one/latin-400.css'
import '@fontsource/caveat/latin-500.css'
import '@fontsource/caveat/latin-700.css'
import '@fontsource/dm-serif-display/latin-400.css'
import '@fontsource/great-vibes/latin-400.css'
import '@fontsource/nunito/latin-400.css'
import '@fontsource/nunito/latin-700.css'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
