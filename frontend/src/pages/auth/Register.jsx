/**
 * Register.jsx - Patient self-registration page (`/register`).
 * Validates personal details and optional ABHA ID, registers the patient via AuthContext,
 * and sends them directly into step 1 of onboarding (/patient/language).
 */
import { useState } from 'react'; // Form values, validation errors, submit loading state
import { Link, useNavigate } from 'react-router-dom'; // Login link and post-signup navigation
import Button from '@/components/common/Button'; // Submit button
import Input from '@/components/ui/Input'; // Form input primitive
import Select from '@/components/ui/Select'; // Gender dropdown
import { useToast } from '@/components/ui/Toast'; // Confirmation toast
import useAuth from '@/hooks/useAuth'; // AuthContext `register` action
import { ROUTES, INDIAN_STATES } from '@/utils/constants'; // Canonical routes + state list
import { formatAbha } from '@/utils/helpers'; // Auto-formats 14-digit ABHA ID with hyphens
import { validateRegister } from '@/utils/validation'; // Client-side field checks

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [values, setValues] = useState({ name: '', phone: '', dob: '', gender: '', state: '', abha: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));

  // Validate registration fields, create patient account, and open language selection
  const submit = async (e) => {
    e.preventDefault();
    const errs = validateRegister(values);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      await register(values);
      toast.success('Your account is ready. Next, choose your language.');
      navigate(ROUTES.patient.language, { replace: true });
    } catch (err) {
      setErrors({ form: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="stack">
      <div>
        <h1 className="h-xl">Register as a patient</h1>
        <p className="muted">It takes a minute. You can add your ABHA ID now or later.</p>
      </div>
      {errors.form && <div className="alert alert-danger" role="alert">{errors.form}</div>}
      <Input label="Full name" autoComplete="name" value={values.name} onChange={set('name')} error={errors.name} />
      <div className="grid-2">
        <Input label="Mobile number" inputMode="numeric" maxLength={10} autoComplete="tel-national" value={values.phone} onChange={set('phone')} error={errors.phone} />
        <Input label="Date of birth" type="date" max={new Date().toISOString().slice(0, 10)} value={values.dob} onChange={set('dob')} error={errors.dob} />
      </div>
      <div className="grid-2">
        <Select label="Gender" placeholder="Select" value={values.gender} onChange={set('gender')} error={errors.gender}
          options={[{ value: 'female', label: 'Female' }, { value: 'male', label: 'Male' }, { value: 'other', label: 'Other' }]} />
        <Select
          label="State / UT"
          placeholder="Select your state"
          value={values.state}
          onChange={set('state')}
          error={errors.state}
          options={INDIAN_STATES.map((s) => ({ value: s, label: s }))}
        />
      </div>
      <div className="grid-2">
        <Input label="ABHA ID (optional)" inputMode="numeric" placeholder="00-0000-0000-0000" value={values.abha}
          onChange={(e) => setValues((v) => ({ ...v, abha: formatAbha(e.target.value) }))} error={errors.abha} />
      </div>
      <div className="grid-2">
        <Input label="Password" type="password" autoComplete="new-password" hint="At least 6 characters" value={values.password} onChange={set('password')} error={errors.password} />
        <Input label="Confirm password" type="password" autoComplete="new-password" value={values.confirm} onChange={set('confirm')} error={errors.confirm} />
      </div>
      <Button type="submit" size="lg" block loading={loading}>Create account</Button>
      <p className="center muted">Already registered? <Link to={ROUTES.login} className="link">Log in</Link></p>
    </form>
  );
}
