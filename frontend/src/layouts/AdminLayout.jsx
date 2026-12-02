/**
 * AdminLayout.jsx - Application shell for hospital administrator pages.
 * Renders the top navigation bar, collapsible admin sidebar, and nested route <Outlet />.
 */
import { useState } from 'react'; // Controls mobile sidebar drawer open/close state
import { Outlet } from 'react-router-dom'; // Renders active child admin route
import { ShieldCheck, Stethoscope, UserPlus } from 'lucide-react'; // Sidebar icons
import Navbar from '@/components/common/Navbar'; // App topbar with preferences, avatar, and logout
import Sidebar from '@/components/common/Sidebar'; // Responsive left navigation drawer
import { useLanguage } from '@/context/LanguageContext'; // UI translations
import { ROUTES } from '@/utils/constants'; // Canonical admin URLs

export default function AdminLayout() {
  const [open, setOpen] = useState(false); // Mobile drawer toggle
  const { t } = useLanguage();
  // Admin navigation links shown in the sidebar
  const items = [
    { to: ROUTES.admin.dashboard, icon: Stethoscope, label: t('admin.navDoctors') },
    { to: ROUTES.admin.registerDoctor, icon: UserPlus, label: t('admin.navRegister') },
  ];
  return (
    <div className="app-shell">
      {/* App topbar; hamburger triggers mobile sidebar */}
      <Navbar variant="app" onMenuClick={() => setOpen(true)} />
      <div className="app-body">
        {/* Role-specific sidebar with admin notice footer */}
        <Sidebar
          items={items} open={open} onClose={() => setOpen(false)} label="Admin navigation"
          footer={<div className="doctor-card"><strong><ShieldCheck size={14} aria-hidden="true" /> {t('admin.roleTitle')}</strong><span>{t('admin.roleNote')}</span></div>}
        />
        {/* Main content area targeted by the accessibility skip link */}
        <main id="main" className="app-main"><Outlet /></main>
      </div>
    </div>
  );
}
