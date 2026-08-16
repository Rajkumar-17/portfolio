import { createRoot } from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'

const container = document.getElementById('root')
if (!container) throw new Error('Root container #root is missing from index.html')

/**
 * Deliberately not wrapped in <StrictMode>.
 *
 * react-pageflip pushes child DOM nodes into an internal array from a ref
 * callback that never removes them, so StrictMode's double mount hands
 * StPageFlip 24 leaves for a 12-page book and the spread breaks. Everything
 * else in the app is StrictMode-clean; this is the one dependency that isn't.
 */
createRoot(container).render(
  <HelmetProvider>
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <App />
    </BrowserRouter>
  </HelmetProvider>,
)
