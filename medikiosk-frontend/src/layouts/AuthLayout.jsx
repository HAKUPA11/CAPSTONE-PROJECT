/**
 * AuthLayout.jsx - Shared layout for authentication and patient onboarding screens.
 * Supports two modes:
 * - `centered = true`: clean centered card used for /patient/language and /patient/consent
 * - `centered = false`: split brand panel + form card used for /login, /register, /forgot-password, /admin/login
 */
import { Link, Outlet } from 'react-router-dom'; // Back-to-home link and child page outlet
import { Mic, ScanText, ShieldCheck } from 'lucide-react'; // Feature highlights on the brand panel
import { AccountActions, Logo, PreferencesMenu } from '@/components/common/Navbar'; // Shared header controls
import useAuth from '@/hooks/useAuth'; // Current user & consent state for logo routing
import { homeFor } from '@/context/AuthContext'; // Resolves role-appropriate home route

/** Split brand panel + form (login/register) or a centred card (language/consent). */
export default function AuthLayout({ centered = false }) {
  const { user, consent } = useAuth(); // Used in centered onboarding so logo keeps unconsented patients in onboarding

  // ---- Centered onboarding layout (Language & Consent) ----
  if (centered) {
    return (
      <div className="centered-shell">
        <header className="centered-top">
          {/* Links to homeFor(user, consent) so unconsented patients stay in onboarding rather than jumping to / */}
          <Logo to={homeFor(user, consent)} />
          <div className="topbar-right">
            <PreferencesMenu />
            <AccountActions />
          </div>
        </header>
        <main id="main" className="centered-main"><Outlet /></main>
      </div>
    );
  }

  // ---- Split auth layout (Login, Register, Forgot Password, Admin Login) ----
  return (
    <div className="auth-shell">
      {/* Left branding panel (hidden on small screens via CSS) */}
      <aside className="auth-brand">
        <Logo light />
        <div>
          <h1 className="h-xl">Your doctor should hear your story before the first question.</h1>
          <ul className="auth-points">
            <li><Mic size={20} aria-hidden="true" /> Speak in Hindi, Punjabi or English, or just tap.</li>
            <li><ScanText size={20} aria-hidden="true" /> Old prescriptions and reports are read for you.</li>
            <li><ShieldCheck size={20} aria-hidden="true" /> You choose what is shared, and can change it later.</li>
          </ul>
        </div>
        <p className="auth-foot">All India Institute of Ayurveda · Ministry of Ayush</p>
      </aside>
      {/* Right form column */}
      <main id="main" className="auth-main">
        <div className="auth-top">
          <Link to="/" className="muted">← Back to home</Link>
          <PreferencesMenu />
        </div>
        <div className="auth-card"><Outlet /></div>
      </main>
    </div>
  );
}
