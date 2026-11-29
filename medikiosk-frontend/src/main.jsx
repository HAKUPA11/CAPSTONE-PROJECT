/**
 * main.jsx - Application bootstrap entry point.
 * Mounts the React root inside index.html and wraps <App /> with global providers
 * (routing, theme/accessibility preferences, language/i18n, toast notifications, and auth).
 */
import React from 'react'; // Core React library (used here for StrictMode)
import ReactDOM from 'react-dom/client'; // React 18 DOM renderer
import { BrowserRouter } from 'react-router-dom'; // Client-side HTML5 history router
import App from './App'; // Top-level app shell containing accessibility skip link and routes
import { ThemeProvider } from '@/context/ThemeContext'; // Provides light/dark theme, large text, and contrast toggles
import { LanguageProvider } from '@/context/LanguageContext'; // Provides active UI language (en/hi/pa) and translator `t`
import { AuthProvider } from '@/context/AuthContext'; // Manages logged-in user session and session-scoped consent
import { ToastProvider } from '@/components/ui/Toast'; // Global toast notification queue
import './styles/globals.css'; // Global design tokens, layout, and component stylesheet

// Find #root in index.html and render the provider tree inside React StrictMode
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <ThemeProvider>
        <LanguageProvider>
          <ToastProvider>
            <AuthProvider>
              <App />
            </AuthProvider>
          </ToastProvider>
        </LanguageProvider>
      </ThemeProvider>
    </BrowserRouter>
  </React.StrictMode>
);
