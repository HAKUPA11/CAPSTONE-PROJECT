/**
 * Profile.jsx - Patient personal profile editor and live session consent toggles (`/patient/profile`).
 * Lets the patient update demographics, ABHA ID, and emergency contact, and revoke/grant
 * optional voice, document, and sharing permissions mid-session.
 */
import { useState } from 'react'; // Form state & save spinner
import { Link } from 'react-router-dom'; // Link to full Consent page
import Button from '@/components/common/Button';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import { useToast } from '@/components/ui/Toast';
import useAuth from '@/hooks/useAuth'; // Current user, updateUser, consent, saveConsent
import { useLanguage } from '@/context/LanguageContext'; // Translations
import { ROUTES, INDIAN_STATES } from '@/utils/constants';
import { formatAbha } from '@/utils/helpers'; // Formats 14-digit ABHA ID
import { validateProfile } from '@/utils/validation'; // Phone, ABHA, and name checks

// Blood group dropdown options
const BLOOD = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((v) => ({ value: v, label: v }));

export default function Profile() {
  const { user, updateUser, consent, saveConsent } = useAuth();
  const { t } = useLanguage();
  const toast = useToast();
  // Seed editable form fields from current authenticated user
  const [values, setValues] = useState({
    name: user.name, phone: user.phone, dob: user.dob ?? '', gender: user.gender ?? '',
    state: user.state ?? '', abha: user.abha ?? '',
    bloodGroup: user.bloodGroup ?? '', address: user.address ?? '', emergencyPhone: user.emergencyPhone ?? '',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));

  // Validate and persist profile edits
  const save = async (e) => {
    e.preventDefault();
    const errs = validateProfile(values);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSaving(true);
    try { await updateUser(values); toast.success('Profile saved.'); } catch (err) { toast.error(err.message); } finally { setSaving(false); }
  };

  // Toggle an optional consent flag immediately in sessionStorage
  const toggle = (k) => { saveConsent({ ...consent, [k]: !consent[k] }); toast.info('Your choice has been saved.'); };

  return (
    <div className="narrow-page stack-lg">
      <h1 className="h-xl">{t('nav.profile')}</h1>

      {/* Personal & contact details form */}
      <Card title="Personal details">
        <form className="stack" onSubmit={save} noValidate>
          <Input label="Full name" value={values.name} onChange={set('name')} error={errors.name} />
          <div className="grid-2">
            <Input label="Mobile number" inputMode="numeric" maxLength={10} value={values.phone} onChange={set('phone')} error={errors.phone} />
            <Input label="Date of birth" type="date" value={values.dob} onChange={set('dob')} />
          </div>
          <div className="grid-2">
            <Select label="Gender" value={values.gender} onChange={set('gender')} placeholder="Select"
              options={[{ value: 'female', label: 'Female' }, { value: 'male', label: 'Male' }, { value: 'other', label: 'Other' }]} />
            <Select label="Blood group" value={values.bloodGroup} onChange={set('bloodGroup')} placeholder="Select" options={BLOOD} />
          </div>
          <Input label="ABHA ID" inputMode="numeric" placeholder="00-0000-0000-0000" value={values.abha}
            onChange={(e) => setValues((v) => ({ ...v, abha: formatAbha(e.target.value) }))} error={errors.abha} />
          <Input label="Address" value={values.address} onChange={set('address')} />
          <div className="grid-2">
            <Select
              label="State / UT"
              placeholder="Select your state"
              value={values.state}
              onChange={set('state')}
              options={INDIAN_STATES.map((s) => ({ value: s, label: s }))}
            />
            <Input label="Emergency contact number" inputMode="numeric" maxLength={10} value={values.emergencyPhone} onChange={set('emergencyPhone')} error={errors.emergencyPhone} />
          </div>
          <div className="row"><Button type="submit" loading={saving}>Save details</Button></div>
        </form>
      </Card>

      {/* Live session consent switches */}
      <Card title="Privacy and consent">
        <div className="consent-list">
          {[['voice', 'Turn my voice into text'], ['docs', 'Read my medical documents'], ['share', 'Share my summary with the hospital and my ABHA record']].map(([k, label]) => (
            <button key={k} type="button" role="switch" aria-checked={!!consent[k]} className="pref-row pref-row-box" onClick={() => toggle(k)}>
              {label} <span className={`switch ${consent[k] ? 'is-on' : ''}`} aria-hidden="true" />
            </button>
          ))}
        </div>
        <p className="muted">Consent is kept for this session only. <Link to={ROUTES.patient.consent} className="link">Review all permissions</Link></p>
      </Card>
    </div>
  );
}
