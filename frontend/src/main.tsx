import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { WelcomeGate } from './components/auth/WelcomeGate.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <WelcomeGate />
  </StrictMode>,
)
