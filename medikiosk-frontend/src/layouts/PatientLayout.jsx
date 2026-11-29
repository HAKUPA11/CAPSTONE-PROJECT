/**
 * PatientLayout.jsx - Application shell for consented patient visit pages.
 * Translates sidebar labels using LanguageContext and includes a sticky 112 emergency SOS link.
 */
import { useState } from 'react'; // Mobile sidebar toggle state
import { Outlet } from 'react-router-dom'; // Active patient page
import { ClipboardList, FileUp, History, Home, MessageCircle, Phone, UserRound } from 'lucide-react'; // Nav & SOS icons
import Navbar from '@/components/common/Navbar'; // App topbar
import Sidebar from '@/components/common/Sidebar'; // Responsive left navigation
import { useLanguage } from '@/context/LanguageContext'; // Translation helper `t`
import { EMERGENCY_NUMBER, ROUTES } from '@/utils/constants'; // Emergency helpline + patient routes

export default function PatientLayout() {
  const [open, setOpen] = useState(false); // Mobile sidebar open/closed flag
  const { t } = useLanguage(); // Active UI language translator
  const p = ROUTES.patient;
  // Localized patient sidebar links
  const items = [
    { to: p.dashboard, icon: Home, label: t('nav.dashboard') },
    { to: p.intake, icon: MessageCircle, label: t('nav.intake') },
    { to: p.documents, icon: FileUp, label: t('nav.documents') },
    { to: p.summary, icon: ClipboardList, label: t('nav.summary') },
    { to: p.history, icon: History, label: t('nav.history') },
    { to: p.profile, icon: UserRound, label: t('nav.profile') },
  ];
  return (
    <div className="app-shell">
      <Navbar variant="app" onMenuClick={() => setOpen(true)} />
      <div className="app-body">
        {/* Patient navigation with emergency tel:112 footer */}
        <Sidebar
          items={items}
          open={open}
          onClose={() => setOpen(false)}
          footer={
            <a className="sos" href={`tel:${EMERGENCY_NUMBER}`}>
              <Phone size={18} aria-hidden="true" /> {t('common.emergency')}
            </a>
          }
        />
        <main id="main" className="app-main"><Outlet /></main>
      </div>
    </div>
  );
}
