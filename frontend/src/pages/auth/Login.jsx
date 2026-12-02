/**
 * Login.jsx - Shared sign-in page for Patient, Doctor, and Administrator roles.
 * - On `/login`, renders Patient/Doctor tabs and a link to `/admin/login`.
 * - On `/admin/login`, `fixedRole={ROLES.ADMIN}` locks the form to admin email sign-in.
 */
import { useEffect, useState } from 'react'; // Form state, tab role state, and route-reset effect
import { Link, useLocation, useNavigate } from 'react-router-dom'; // Links, post-login return path, redirect
import { Eye, EyeOff, Lock, UserRound } from 'lucide-react'; // Input icons
import Button from '@/components/common/Button'; // Submit and demo fill buttons
import Input from '@/components/ui/Input'; // Form input primitive
import { useToast } from '@/components/ui/Toast'; // Welcome toast feedback
import useAuth from '@/hooks/useAuth'; // Auth context `login` action & `consent` state
import { useLanguage } from '@/context/LanguageContext'; // UI translations
import { homeFor } from '@/context/AuthContext'; // Resolves landing route per user role
import { ROLES, ROUTES } from '@/utils/constants'; // Role & route enums
import { validateLogin } from '@/utils/validation'; // Role-aware client-side field checks

// Prefill credentials displayed in the demo box for quick prototype testing
const DEMO = {
  patient: { identifier: '9876543210', password: 'patient123', label: 'Patient: 9876543210 / patient123' },
  doctor: { identifier: 'doctor@aiia.gov.in', password: 'doctor123', label: 'Doctor: doctor@aiia.gov.in / doctor123' },
  admin: { identifier: 'admin@aiia.gov.in', password: 'admin123', label: 'Admin: admin@aiia.gov.in / admin123' },
};

export default function Login({ fixedRole }) {
  const { login, consent } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const [role, setRole] = useState(fixedRole ?? ROLES.PATIENT); // Selected tab when `fixedRole` is omitted
  const activeRole = fixedRole ?? role; // Always lock to `fixedRole` when rendered on /admin/login
  const [values, setValues] = useState({ identifier: '', password: '' }); // Form inputs
  const [errors, setErrors] = useState({}); // Field-level and form-level error messages
  const [show, setShow] = useState(false); // Password visibility toggle
  const [loading, setLoading] = useState(false); // Submit spinner state

  // Reset form state whenever `fixedRole` changes (e.g. navigating between /login and /admin/login)
  useEffect(() => {
    setRole(fixedRole ?? ROLES.PATIENT);
    setValues({ identifier: '', password: '' });
    setErrors({});
    setShow(false);
  }, [fixedRole]);

  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));
  const switchRole = (r) => { setRole(r); setErrors({}); setValues({ identifier: '', password: '' }); };

  // Validate inputs, call authService.login with activeRole, and redirect to destination
  const submit = async (e) => {
    e.preventDefault();
    const errs = validateLogin(values, activeRole);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      const user = await login({ ...values, role: activeRole });
      toast.success(t('auth.welcome', { name: user.name }));
      // Return to originally requested route if role matches, otherwise go to role home
      navigate(location.state?.from && user.role === activeRole ? location.state.from : homeFor(user, consent), { replace: true });
    } catch (err) {
      setErrors({ form: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="stack">
      <div>
        <h1 className="h-xl">{fixedRole ? t('auth.adminLoginTitle') : t('auth.loginTitle')}</h1>
        <p className="muted">{fixedRole ? t('auth.adminLoginSub') : t('auth.loginSub')}</p>
      </div>

      {/* Patient / Doctor role switcher (hidden on /admin/login) */}
      {!fixedRole && <div className="seg seg-wide" role="tablist" aria-label="Account type">
        {[ROLES.PATIENT, ROLES.DOCTOR].map((r) => (
          <button key={r} type="button" role="tab" aria-selected={activeRole === r} className={`seg-btn ${activeRole === r ? 'is-on' : ''}`} onClick={() => switchRole(r)}>
            {r === ROLES.PATIENT ? t('auth.patient') : t('auth.doctor')}
          </button>
        ))}
      </div>}

      {errors.form && <div className="alert alert-danger" role="alert">{errors.form}</div>}

      {/* Identifier field: work email for doctor/admin, phone or ABHA ID for patient */}
      <Input
        label={activeRole !== ROLES.PATIENT ? t('auth.workEmail') : t('auth.phoneOrAbha')}
        icon={UserRound} autoComplete="username" inputMode={activeRole !== ROLES.PATIENT ? 'email' : 'numeric'}
        value={values.identifier} onChange={set('identifier')} error={errors.identifier}
      />
      {/* Password field with show/hide eye toggle */}
      <Input
        label={t('auth.password')} icon={Lock} type={show ? 'text' : 'password'} autoComplete="current-password"
        value={values.password} onChange={set('password')} error={errors.password}
        trailing={<button type="button" className="icon-btn" onClick={() => setShow((s) => !s)} aria-label={show ? 'Hide password' : 'Show password'}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button>}
      />
      <div className="row row-between">
        <Link to={ROUTES.forgot} className="link">{t('auth.forgotPw')}</Link>
      </div>
      <Button type="submit" size="lg" block loading={loading}>{t('nav.login')}</Button>

      {/* One-click demo credentials helper */}
      <div className="demo-box">
        <p><strong>{t('auth.demoAccount')}</strong></p>
        <p className="muted">{DEMO[activeRole].label}</p>
        <Button variant="outline" size="sm" onClick={() => setValues({ identifier: DEMO[activeRole].identifier, password: DEMO[activeRole].password })}>{t('auth.fillDemo')}</Button>
      </div>

      {!fixedRole && <p className="center muted">{t('auth.adminCreatedNote')} <Link to={ROUTES.admin.login} className="link">{t('auth.adminLoginTitle')}</Link></p>}
      {activeRole === ROLES.PATIENT && <p className="center muted">{t('auth.newHere')} <Link to={ROUTES.register} className="link">{t('footer.registerPatient')}</Link></p>}
    </form>
  );
}
