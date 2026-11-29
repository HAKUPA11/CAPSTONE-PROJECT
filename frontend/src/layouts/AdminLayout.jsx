/**
 * AdminLayout.jsx - Application shell for hospital administrator pages.
 * Renders the top navigation bar, collapsible admin sidebar, and nested route <Outlet />.
 */
import { useState } from 'react'; // Controls mobile sidebar drawer open/close state
import { Outlet } from 'react-router-dom'; // Renders active child admin route
import { ShieldCheck, Stethoscope, UserPlus } from 'lucide-react'; // Sidebar icons
import Navbar from '@/components/common/Navbar'; // App topbar with preferences, avatar, and logout
import Sidebar from '@/components/common/Sidebar'; // Responsive left navigation drawer
import { ROUTES } from '@/utils/constants'; // Canonical admin URLs

export default function AdminLayout() {
  const [open, setOpen] = useState(false); // Mobile drawer toggle
  // Admin navigation links shown in the sidebar
  const items = [
    { to: ROUTES.admin.dashboard, icon: Stethoscope, label: 'Doctors' },
    { to: ROUTES.admin.registerDoctor, icon: UserPlus, label: 'Register a doctor' },
  ];
  return (
    <div className="app-shell">
      {/* App topbar; hamburger triggers mobile sidebar */}
      <Navbar variant="app" onMenuClick={() => setOpen(true)} />
      <div className="app-body">
        {/* Role-specific sidebar with admin notice footer */}
        <Sidebar
          items={items} open={open} onClose={() => setOpen(false)} label="Admin navigation"
          footer={<div className="doctor-card"><strong><ShieldCheck size={14} aria-hidden="true" /> Administrator</strong><span>Only admins can create doctor accounts.</span></div>}
        />
        {/* Main content area targeted by the accessibility skip link */}
        <main id="main" className="app-main"><Outlet /></main>
      </div>
    </div>
  );
}
