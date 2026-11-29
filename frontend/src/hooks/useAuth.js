/**
 * useAuth.js - Convenience hook to read AuthContext.
 * Throws a clear error if used outside <AuthProvider>.
 */
import { useContext } from 'react'; // React context reader
import { AuthContext } from '@/context/AuthContext'; // Auth state + login/register/logout/consent actions

export default function useAuth() {
  const ctx = useContext(AuthContext); // Read current auth context value
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>'); // Guard against missing provider
  return ctx;
}
