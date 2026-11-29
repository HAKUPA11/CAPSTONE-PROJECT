/**
 * PrivateRoute.jsx - Route guard for authenticated, role-restricted sections.
 * Checks:
 * 1. User is logged in (redirects to /admin/login or /login, saving intended URL in state.from)
 * 2. User matches the required role (otherwise sends them to their own role's home)
 * 3. For patient visit pages (requireConsent), patient has accepted terms in this session
 */
import { Navigate, Outlet, useLocation } from 'react-router-dom'; // Navigation redirect, nested route outlet, and current URL
import useAuth from '@/hooks/useAuth'; // Auth context hook providing `user` and `consent`
import { homeFor } from '@/context/AuthContext'; // Computes default landing route for a user's role/consent
import { ROLES, ROUTES } from '@/utils/constants'; // Role constants and route paths

/**
 * Guards a group of routes.
 *   role           -> only this role may enter (others go to their own home)
 *   requireConsent -> patients must have accepted the terms this session
 */
export default function PrivateRoute({ role, requireConsent = false }) {
  const { user, consent } = useAuth(); // Read current authenticated user and session consent state
  const location = useLocation(); // Capture requested pathname to return here after login

  // Redirect unauthenticated users to the appropriate login page
  if (!user) return <Navigate to={role === ROLES.ADMIN ? ROUTES.admin.login : ROUTES.login} replace state={{ from: location.pathname }} />;
  // Prevent users of one role (e.g., patient) from opening another role's routes (e.g., doctor/admin)
  if (role && user.role !== role) return <Navigate to={homeFor(user, consent)} replace />;
  // Force patients through language selection & consent before entering the dashboard/visit pages
  if (requireConsent && user.role === ROLES.PATIENT && !consent.terms)
    return <Navigate to={ROUTES.patient.language} replace />;
  // Authorized: render the matched child route
  return <Outlet />;
}
