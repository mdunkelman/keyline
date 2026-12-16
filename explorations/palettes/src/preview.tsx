// frame-setup must run before the app module reads the theme and route.
import { kind } from './frame-setup'
import './preview.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from '../../../src/app/App'
import { Specimen } from './Specimen'

createRoot(document.getElementById('root')!).render(
  <StrictMode>{kind === 'components' ? <Specimen /> : <App />}</StrictMode>,
)
