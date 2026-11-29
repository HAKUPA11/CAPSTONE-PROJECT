/**
 * Footer.jsx - Site-wide footer rendered on public landing and about pages.
 * Contains brand summary, navigation links, privacy highlights, and emergency disclaimer.
 */
import { Link } from 'react-router-dom'; // Internal router links
import { Logo } from './Navbar'; // Light-variant SVG brand logo
import { ROUTES } from '@/utils/constants'; // Route constants

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        {/* Brand column */}
        <div>
          <Logo light />
          <p className="footer-note">An AI clinical history platform for hospital OPDs, built around the Ayushman Bharat Digital Mission (ABDM).</p>
        </div>
        {/* Quick navigation links */}
        <div>
          <h4>Explore</h4>
          <ul>
            <li><Link to={ROUTES.about}>About MediKiosk</Link></li>
            <li><Link to={ROUTES.register}>Register as a patient</Link></li>
            <li><Link to={ROUTES.login}>Doctor login</Link></li>
          </ul>
        </div>
        {/* Compliance & standards summary */}
        <div>
          <h4>Privacy</h4>
          <ul>
            <li>Consent first, always revocable</li>
            <li>Digital Personal Data Protection Act 2023</li>
            <li>ABDM and FHIR ready</li>
          </ul>
        </div>
      </div>
      {/* Bottom legal/emergency bar */}
      <div className="wrap footer-base">
        <span>Prototype for demonstration. Not for clinical use.</span>
        <span>In an emergency call 112.</span>
      </div>
    </footer>
  );
}
