import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import ErrorBoundary from './components/ErrorBoundary.jsx'

// ErrorBoundary sits outside BrowserRouter/AuthProvider so it catches a
// crash anywhere in the tree, including routing/auth setup itself.
// BrowserRouter enables client-side routing (App.jsx's <Routes>); AuthProvider
// makes useAuth() available to every page/component in the tree.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <App />
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
)
