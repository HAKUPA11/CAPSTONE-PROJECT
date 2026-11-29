/**
 * AuthContext.jsx - Global authentication and session-consent state provider.
 * Keeps React state in sync with authService (localStorage session) and sessionStorage consent,
 * and exposes `homeFor` to route each role to its proper landing screen.
 */
import { createContext, useCallback, useMemo, useState } from 'react'; // React context and memoization hooks
import * as authService from '@/services/authService'; // Auth API/mock functions (login, register, logout, updateProfile)
import { ROLES, ROUTES, STORAGE_KEYS } from '@/utils/constants'; // Role identifiers, route paths, and storage keys
import { session } from '@/utils/helpers'; // Safe JSON wrapper around window.sessionStorage

// Context consumed via useAuth()
export const AuthContext = createContext(null);
// Initial unchecked consent object used before patient grants permissions
const EMPTY_CONSENT = { terms: false, voice: false, docs: false, share: false, at: null };

// Where a signed-in user should land based on role and patient consent status
export const homeFor = (user, consent) => {
  if (!user) return ROUTES.login; // Guests go to login
  if (user.role === ROLES.ADMIN) return ROUTES.admin.dashboard; // Admins go to doctor management dashboard
  if (user.role === ROLES.DOCTOR) return ROUTES.doctor.dashboard; // Doctors go to live OPD queue
  // Patients must complete language + terms consent before entering the visit dashboard
  return consent?.terms ? ROUTES.patient.dashboard : ROUTES.patient.language;
};

export function AuthProvider({ children }) {
  // Hydrate initial user from persisted session (or null if logged out)
  const [user, setUser] = useState(() => authService.getSession()?.user ?? null);
  // Consent lives in sessionStorage: it is cleared when the tab closes or the user logs out
  const [consent, setConsent] = useState(() => session.get(STORAGE_KEYS.consent, EMPTY_CONSENT));

  // Authenticate credentials via authService and store returned user in state
  const login = useCallback(async (credentials) => {
    const { user: u } = await authService.login(credentials);
    setUser(u);
    return u;
  }, []);

  // Create a new patient account and immediately sign them in
  const register = useCallback(async (values) => {
    const { user: u } = await authService.register(values);
    setUser(u);
    return u;
  }, []);

  // Clear persisted auth session, wipe session consent, and reset React state
  const logout = useCallback(() => {
    authService.logout();
    session.remove(STORAGE_KEYS.consent);
    setConsent(EMPTY_CONSENT);
    setUser(null);
  }, []);

  // Save patient's consent choices with an ISO timestamp into sessionStorage + state
  const saveConsent = useCallback((c) => {
    const next = { ...c, at: new Date().toISOString() };
    session.set(STORAGE_KEYS.consent, next);
    setConsent(next);
  }, []);

  // Patch current user's profile details and reflect updates in state
  const updateUser = useCallback(
    async (patch) => {
      const u = await authService.updateProfile(user.id, patch);
      setUser(u);
      return u;
    },
    [user]
  );

  // Memoize context object so consumers only re-render when user or consent changes
  const value = useMemo(
    () => ({ user, consent, isAuthenticated: !!user, login, register, logout, saveConsent, updateUser }),
    [user, consent, login, register, logout, saveConsent, updateUser]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
