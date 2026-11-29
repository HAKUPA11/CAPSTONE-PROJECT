/**
 * ForgotPassword.jsx - 3-step password reset flow (`/forgot-password`).
 * Step 1: Enter phone or email to request an OTP (demo OTP is 123456).
 * Step 2: Enter the 6-digit OTP and choose a new password.
 * Step 3: Confirmation view linking back to login.
 */
import { useState } from 'react'; // Multi-step form state
import { Link } from 'react-router-dom'; // Back-to-login links
import Button from '@/components/common/Button'; // Submit button
import Input from '@/components/ui/Input'; // Form input field
import { requestOtp, resetPassword } from '@/services/authService'; // OTP request & reset APIs
import { ROUTES } from '@/utils/constants'; // Login route constant
import { validatePasswordReset } from '@/utils/validation'; // Password length & match checks

export default function ForgotPassword() {
  const [step, setStep] = useState(1); // 1 identify, 2 code + new password, 3 done
  const [identifier, setIdentifier] = useState(''); // Phone number or email
  const [otp, setOtp] = useState(''); // 6-digit verification code
  const [pw, setPw] = useState({ password: '', confirm: '' }); // New password fields
  const [errors, setErrors] = useState({});
  const [hint, setHint] = useState(''); // Displays demo OTP hint returned by mock API
  const [loading, setLoading] = useState(false);

  // Step 1 handler: verify account exists and move to OTP entry
  const sendCode = async (e) => {
    e.preventDefault();
    if (!identifier.trim()) return setErrors({ identifier: 'Enter your mobile number or email.' });
    setLoading(true);
    try {
      const res = await requestOtp(identifier);
      setHint(res.hint ?? '');
      setErrors({});
      setStep(2);
    } catch (err) { setErrors({ identifier: err.message }); } finally { setLoading(false); }
  };

  // Step 2 handler: validate OTP + password strength, update user password, move to step 3
  const reset = async (e) => {
    e.preventDefault();
    const errs = validatePasswordReset(pw);
    if (!otp.trim()) errs.otp = 'Enter the 6-digit code.';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      await resetPassword({ identifier, otp, password: pw.password });
      setStep(3);
    } catch (err) { setErrors({ otp: err.message }); } finally { setLoading(false); }
  };

  // ---- Step 3: Success state ----
  if (step === 3)
    return (
      <div className="stack">
        <h1 className="h-xl">Password changed</h1>
        <p>You can now log in with your new password.</p>
        <Link to={ROUTES.login} className="btn btn-primary btn-lg">Go to log in</Link>
      </div>
    );

  // ---- Steps 1 & 2 form ----
  return (
    <form onSubmit={step === 1 ? sendCode : reset} noValidate className="stack">
      <div>
        <h1 className="h-xl">Reset your password</h1>
        <p className="muted">{step === 1 ? 'We will send a 6-digit code to your phone or email.' : 'Enter the code and choose a new password.'}</p>
      </div>
      {step === 1 ? (
        <Input label="Mobile number or email" value={identifier} onChange={(e) => setIdentifier(e.target.value)} error={errors.identifier} />
      ) : (
        <>
          {hint && <div className="alert alert-info">{hint}</div>}
          <Input label="6-digit code" inputMode="numeric" maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value)} error={errors.otp} />
          <Input label="New password" type="password" value={pw.password} onChange={(e) => setPw((p) => ({ ...p, password: e.target.value }))} error={errors.password} />
          <Input label="Confirm new password" type="password" value={pw.confirm} onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))} error={errors.confirm} />
        </>
      )}
      <Button type="submit" size="lg" block loading={loading}>{step === 1 ? 'Send code' : 'Change password'}</Button>
      <p className="center"><Link to={ROUTES.login} className="link">Back to log in</Link></p>
    </form>
  );
}
