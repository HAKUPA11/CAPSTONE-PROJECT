/**
 * RegisterDoctor.jsx - Admin-only doctor creation form (`/admin/doctors/new`).
 * Validates doctor details, creates the account with a generated temporary password,
 * and shows a non-dismissible modal so the admin can copy/hand over credentials.
 */
import { useState } from 'react'; // Form state & created-credentials modal state
import { Link, useNavigate } from 'react-router-dom'; // Navigation back to admin dashboard
import { Copy } from 'lucide-react'; // Copy-to-clipboard icon
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import { useToast } from '@/components/ui/Toast';
import { useLanguage } from '@/context/LanguageContext'; // UI translations
import { createDoctor } from '@/services/authService'; // Persists new doctor and returns temp password
import { DEPARTMENTS, ROUTES } from '@/utils/constants'; // Hospital departments + routes
import { validateDoctor } from '@/utils/validation'; // Required field & email/phone checks

const EMPTY = { name: '', email: '', phone: '', department: '', registrationNo: '' };

export default function RegisterDoctor() {
  const navigate = useNavigate();
  const toast = useToast();
  const { t } = useLanguage();
  const [values, setValues] = useState(EMPTY); // Controlled form fields
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [created, setCreated] = useState(null); // Holds { doctor, tempPassword } after creation
  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));

  // Validate doctor form, create account, and reset form while opening credential modal
  const submit = async (e) => {
    e.preventDefault();
    const errs = validateDoctor(values);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    try { setCreated(await createDoctor(values)); setValues(EMPTY); } catch (err) { setErrors({ form: err.message }); } finally { setLoading(false); }
  };

  // Copy generated email + temporary password to clipboard
  const copy = async () => {
    try { await navigator.clipboard.writeText(`Email: ${created.doctor.email}\nPassword: ${created.tempPassword}`); toast.success(t('admin.copied')); }
    catch { toast.error(t('admin.copyFailed')); }
  };

  return (
    <div className="narrow-page stack-lg">
      <Link to={ROUTES.admin.dashboard} className="back-link">{t('admin.allDoctors')}</Link>
      <header>
        <h1 className="h-xl">{t('admin.navRegister')}</h1>
        <p className="lead">{t('admin.regLead')}</p>
      </header>
      <Card>
        <form className="stack" onSubmit={submit} noValidate>
          {errors.form && <div className="alert alert-danger" role="alert">{errors.form}</div>}
          <Input label={t('admin.fullName')} placeholder={t('admin.namePlaceholder')} value={values.name} onChange={set('name')} error={errors.name} />
          <div className="grid-2">
            <Input label={t('auth.workEmail')} type="email" value={values.email} onChange={set('email')} error={errors.email} />
            <Input label={t('admin.mobile')} inputMode="numeric" maxLength={10} value={values.phone} onChange={set('phone')} error={errors.phone} />
          </div>
          <div className="grid-2">
            <Select label={t('admin.colDept')} placeholder={t('common.select')} value={values.department} onChange={set('department')} error={errors.department}
              options={DEPARTMENTS.map((d) => ({ value: d, label: d }))} />
            <Input label={t('admin.mcRegNo')} value={values.registrationNo} onChange={set('registrationNo')} error={errors.registrationNo} />
          </div>
          <div className="row"><Button type="submit" size="lg" loading={loading}>{t('admin.createDocBtn')}</Button></div>
        </form>
      </Card>

      {/* Non-dismissible credential modal shown once immediately after creation */}
      <Modal open={!!created} title={t('admin.createdTitle')} dismissible={false}
        footer={<><Button variant="outline" icon={Copy} onClick={copy}>{t('admin.copyDetails')}</Button><Button onClick={() => { setCreated(null); navigate(ROUTES.admin.dashboard); }}>{t('common.done')}</Button></>}>
        <p>{t('admin.createdNote', { name: created?.doctor.name ?? '' })}</p>
        <dl className="cred-box"><dt>{t('admin.email')}</dt><dd>{created?.doctor.email}</dd><dt>{t('auth.password')}</dt><dd>{created?.tempPassword}</dd></dl>
      </Modal>
    </div>
  );
}
