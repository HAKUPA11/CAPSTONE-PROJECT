/**
 * Footer.jsx - Site-wide footer rendered on public landing and about pages.
 * Contains brand summary, navigation links, privacy highlights, and emergency disclaimer.
 */
import { Link } from 'react-router-dom'; // Internal router links
import { Logo } from './Navbar'; // Light-variant SVG brand logo
import { useLanguage } from '@/context/LanguageContext'; // UI translations
import { ROUTES } from '@/utils/constants'; // Route constants

export default function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        {/* Brand column */}
        <div>
          <Logo light />
          <p className="footer-note">{t('footer.tagline')}</p>
        </div>
        {/* Quick navigation links */}
        <div>
          <h4>{t('footer.explore')}</h4>
          <ul>
            <li><Link to={ROUTES.about}>{t('footer.about')}</Link></li>
            <li><Link to={ROUTES.register}>{t('footer.registerPatient')}</Link></li>
            <li><Link to={ROUTES.login}>{t('footer.doctorLogin')}</Link></li>
          </ul>
        </div>
        {/* Compliance & standards summary */}
        <div>
          <h4>{t('footer.privacy')}</h4>
          <ul>
            <li>{t('footer.p1')}</li>
            <li>{t('footer.p2')}</li>
            <li>{t('footer.p3')}</li>
          </ul>
        </div>
      </div>
      {/* Bottom legal/emergency bar */}
      <div className="wrap footer-base">
        <span>{t('footer.demoNote')}</span>
        <span>{t('common.emergency')}.</span>
      </div>
    </footer>
  );
}
