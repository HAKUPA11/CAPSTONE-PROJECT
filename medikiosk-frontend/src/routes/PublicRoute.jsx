/**
 * PublicRoute.jsx - Route guard for guest-only auth pages (/login, /register, /forgot-password, /admin/login).
 * Prevents already signed-in users from seeing login/registration forms again.
 */
import { Navigate, Outlet } from 'react-router-dom'; // Redirect helper and child route placeholder
import useAuth from '@/hooks/useAuth'; // Auth context hook providing `user` and `consent`
import { homeFor } from '@/context/AuthContext'; // Resolves the right home route for the signed-in user

/** Login / register pages: signed-in users are sent to their own home instead. */
export default function PublicRoute() {
  const { user, consent } = useAuth(); // Check if a session is already active
  // Redirect signed-in users to their role home; otherwise render the auth route
  return user ? <Navigate to={homeFor(user, consent)} replace /> : <Outlet />;
}
