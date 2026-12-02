/**
 * DoctorLayout.jsx - Application shell for doctor portal pages.
 * Displays the app topbar, doctor navigation sidebar (with signed-in doctor badge), and <Outlet />.
 */
import { useState } from 'react'; // Controls mobile sidebar drawer state
import { Outlet } from 'react-router-dom'; // Renders active doctor route
import { LayoutDashboard, Users } from 'lucide-react'; // Sidebar icons
import Navbar from '@/components/common/Navbar'; // App topbar
import Sidebar from '@/components/common/Sidebar'; // Responsive left navigation drawer
import useAuth from '@/hooks/useAuth'; // Signed-in doctor metadata for sidebar footer
import { useLanguage } from '@/context/LanguageContext'; // UI translations
import { ROUTES } from '@/utils/constants'; // Canonical doctor routes

export default function DoctorLayout() {
  const [open, setOpen] = useState(false); // Mobile sidebar open/closed flag
  const { user } = useAuth(); // Current signed-in doctor profile
  const { t } = useLanguage();
  const d = ROUTES.doctor;
  // Doctor navigation links
  const items = [
    { to: d.dashboard, icon: LayoutDashboard, label: t('doctor.navQueue') },
    { to: d.patients, icon: Users, label: t('doctor.navPatients') },
  ];
  return (
    <div className="app-shell">
      <Navbar variant="app" onMenuClick={() => setOpen(true)} />
      <div className="app-body">
        {/* Sidebar showing doctor's name, department, and council registration no. in footer */}
        <Sidebar
          items={items}
          open={open}
          onClose={() => setOpen(false)}
          label="Doctor navigation"
          footer={
            <div className="doctor-card">
              <strong>{user?.name}</strong>
              <span>{user?.department}</span>
              <span>{t('doctor.regPrefix')} {user?.registrationNo}</span>
            </div>
          }
        />
        <main id="main" className="app-main"><Outlet /></main>
      </div>
    </div>
  );
}
