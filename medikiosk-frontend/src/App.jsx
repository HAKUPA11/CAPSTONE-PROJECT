/**
 * App.jsx - Root application component.
 * Renders a keyboard-accessibility skip link and delegates page rendering to AppRoutes.
 */
import AppRoutes from '@/routes'; // Central route table mapping URL paths to layouts and pages

export default function App() {
  return (
    <>
      {/* Allows keyboard/screen-reader users to jump straight past navigation to #main */}
      <a href="#main" className="skip-link">Skip to content</a>
      {/* All public, auth, patient, doctor, and admin routes */}
      <AppRoutes />
    </>
  );
}
