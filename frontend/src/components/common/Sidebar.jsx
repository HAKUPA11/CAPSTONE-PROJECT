/**
 * Sidebar.jsx - Responsive side navigation drawer shared by Patient, Doctor, and Admin layouts.
 * Slides in over a backdrop scrim on narrow screens and stays pinned on desktop.
 */
import { NavLink } from 'react-router-dom'; // Highlights active route automatically

export default function Sidebar({ items, open, onClose, footer, label = 'Main navigation' }) {
  return (
    <>
      {/* Backdrop scrim shown only when mobile drawer is open */}
      {open && <button type="button" className="scrim" onClick={onClose} aria-label="Close menu" />}
      <aside className={`sidebar ${open ? 'is-open' : ''}`} aria-label={label}>
        <nav className="side-nav">
          {/* Render each navigation item; clicking closes mobile drawer */}
          {items.map(({ to, icon: Icon, label: text, end }) => (
            <NavLink key={to} to={to} end={end} onClick={onClose} className={({ isActive }) => `side-link ${isActive ? 'is-active' : ''}`}>
              <Icon size={20} aria-hidden="true" />
              <span>{text}</span>
            </NavLink>
          ))}
        </nav>
        {/* Optional role-specific footer (SOS button for patients, role card for doctors/admins) */}
        {footer && <div className="side-foot">{footer}</div>}
      </aside>
    </>
  );
}
