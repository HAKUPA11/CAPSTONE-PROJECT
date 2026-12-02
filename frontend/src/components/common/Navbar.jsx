/**
 * Navbar.jsx - Brand logo, Display & Language preferences dropdown, signed-in AccountActions,
 * and the main header bar supporting both `public` (marketing pages) and `app` (dashboards) variants.
 */
import { useState } from 'react'; // Popover/mobile menu open states
import { Link, NavLink, useNavigate } from 'react-router-dom'; // Navigation links and imperative redirect
import { Contrast, LogOut, Menu, Moon, Phone, Settings2, Sun, Type, X } from 'lucide-react'; // Header icons
import useAuth from '@/hooks/useAuth'; // Current user, consent state, and logout action
import { useTheme } from '@/context/ThemeContext'; // Theme, larger text, and high-contrast toggles
import { useLanguage } from '@/context/LanguageContext'; // Active language & switcher
import { homeFor } from '@/context/AuthContext'; // Resolves landing route for signed-in user
import { EMERGENCY_NUMBER, ROLES, ROUTES } from '@/utils/constants'; // Emergency phone, roles, routes
import { initials } from '@/utils/helpers'; // Generates 2-letter avatar initials
import Button from './Button'; // Shared button primitive

// ---- MediKiosk SVG brand mark + wordmark link ----
export function Logo({ to = ROUTES.home, light = false }) {
  return (
    <Link to={to} className={`logo ${light ? 'logo-light' : ''}`} aria-label="MediKiosk home">
      <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true">
        <rect width="34" height="34" rx="9" className="logo-bg" />
        <path d="M14 8h6v6h6v6h-6v6h-6v-6H8v-6h6z" className="logo-mark" />
      </svg>
      <span>MediKiosk</span>
    </Link>
  );
}

/** Language, theme, large text and contrast controls. Always one tap away. */
export function PreferencesMenu() {
  const [open, setOpen] = useState(false); // Dropdown visibility
  const { theme, toggleTheme, largeText, toggleLargeText, contrast, toggleContrast } = useTheme();
  const { lang, setLang, languages, t } = useLanguage();
  return (
    <div className="prefs">
      <button type="button" className="btn btn-ghost btn-sm" aria-expanded={open} aria-haspopup="true" onClick={() => setOpen((o) => !o)}>
        <Settings2 size={18} aria-hidden="true" /> <span className="hide-sm">{t('prefs.button')}</span>
      </button>
      {open && (
        <>
          {/* Transparent click-away overlay to close the dropdown */}
          <button type="button" className="scrim scrim-clear" aria-label={t('common.close')} onClick={() => setOpen(false)} />
          <div className="prefs-panel" role="group" aria-label={t('prefs.button')}>
            {/* Language segmented control */}
            <p className="prefs-title">{t('prefs.language')}</p>
            <div className="seg">
              {languages.map((l) => (
                <button key={l.code} type="button" className={`seg-btn ${lang === l.code ? 'is-on' : ''}`} onClick={() => setLang(l.code)} aria-pressed={lang === l.code}>
                  {l.native}
                </button>
              ))}
            </div>
            {/* Accessibility & theme switches */}
            <p className="prefs-title">{t('prefs.display')}</p>
            <button type="button" className="pref-row" onClick={toggleTheme}>
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />} {theme === 'light' ? t('prefs.darkMode') : t('prefs.lightMode')}
            </button>
            <button type="button" className="pref-row" onClick={toggleLargeText} aria-pressed={largeText}>
              <Type size={18} /> {t('prefs.largeText')} <span className={`switch ${largeText ? 'is-on' : ''}`} aria-hidden="true" />
            </button>
            <button type="button" className="pref-row" onClick={toggleContrast} aria-pressed={contrast}>
              <Contrast size={18} /> {t('prefs.highContrast')} <span className={`switch ${contrast ? 'is-on' : ''}`} aria-hidden="true" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}

// ---- Reusable signed-in user avatar chip + Log out button ----
export function AccountActions() {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  if (!user) return null; // Render nothing for unauthenticated visitors
  const handleLogout = () => { logout(); navigate(ROUTES.home); };
  return (
    <>
      <div className="user-chip" title={user.name}>
        <span className="avatar" aria-hidden="true">{initials(user.name)}</span>
        <span className="hide-sm">{user.name}</span>
      </div>
      <Button variant="ghost" size="sm" icon={LogOut} onClick={handleLogout} aria-label={t('common.logout')}>
        <span className="hide-sm">{t('common.logout')}</span>
      </Button>
    </>
  );
}

// ---- Main header bar (`app` inside portals, `public` on landing/about pages) ----
export default function Navbar({ variant = 'public', onMenuClick }) {
  const { user, consent } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false); // Mobile public nav drawer state

  // ---- Authenticated portal topbar ----
  if (variant === 'app') {
    return (
      <header className="topbar">
        <button type="button" className="icon-btn menu-btn" onClick={onMenuClick} aria-label="Open menu"><Menu size={22} /></button>
        <Logo to={homeFor(user, consent)} />
        <div className="topbar-right">
          <PreferencesMenu />
          <AccountActions />
        </div>
      </header>
    );
  }

  // ---- Public marketing header ----
  const links = [
    { to: ROUTES.home, label: t('nav.home'), end: true },
    { to: ROUTES.about, label: t('nav.about') },
  ];
  return (
    <header className="site-header">
      {/* Top government/emergency utility strip */}
      <div className="utility-bar">
        <div className="wrap utility-inner">
          <span>{t('nav.org')}</span>
          <a href={`tel:${EMERGENCY_NUMBER}`} className="utility-call"><Phone size={14} aria-hidden="true" /> {t('nav.emergency')} {EMERGENCY_NUMBER}</a>
        </div>
      </div>
      <div className="wrap nav-inner">
        <Logo />
        {/* Primary navigation links (collapses into mobile menu below 860px) */}
        <nav className={`nav ${open ? 'is-open' : ''}`} aria-label="Primary">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={({ isActive }) => `nav-link ${isActive ? 'is-active' : ''}`} onClick={() => setOpen(false)}>{l.label}</NavLink>
          ))}
          <Link to={`${ROUTES.home}#how`} className="nav-link" onClick={() => setOpen(false)}>{t('nav.howItWorks')}</Link>
          <Link to={`${ROUTES.home}#features`} className="nav-link" onClick={() => setOpen(false)}>{t('nav.features')}</Link>
        </nav>
        {/* Right-hand controls: preferences + either dashboard/account actions or login/register */}
        <div className="nav-actions">
          <PreferencesMenu />
          {user ? (
            <>
              <Button size="sm" onClick={() => navigate(homeFor(user, consent))}>{user.role === ROLES.ADMIN ? t('nav.adminDash') : user.role === ROLES.DOCTOR ? t('nav.doctorDash') : t('nav.myVisit')}</Button>
              <AccountActions />
            </>
          ) : (
            <>
              <Link to={ROUTES.login} className="btn btn-outline btn-sm">{t('nav.login')}</Link>
              <Link to={ROUTES.register} className="btn btn-primary btn-sm hide-sm">{t('nav.register')}</Link>
            </>
          )}
          <button type="button" className="icon-btn nav-toggle" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu" aria-expanded={open}>
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </header>
  );
}
