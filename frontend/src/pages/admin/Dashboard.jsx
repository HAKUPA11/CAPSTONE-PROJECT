/**
 * pages/admin/Dashboard.jsx - Administrator doctor directory (`/admin/dashboard`).
 * Lists all registered doctors, lets admins activate/deactivate accounts, reset passwords,
 * and navigate to RegisterDoctor to onboard new doctors.
 */
import { useCallback, useEffect, useState } from 'react'; // Data fetching and modal state
import { Link } from 'react-router-dom'; // Link to RegisterDoctor
import { KeyRound, UserCheck, UserPlus, UserX } from 'lucide-react'; // Action icons
import Button from '@/components/common/Button'; // Row action buttons
import Loader from '@/components/common/Loader'; // Loading spinner
import Modal from '@/components/common/Modal'; // One-time password reset modal
import Card from '@/components/ui/Card'; // Table card wrapper
import { useToast } from '@/components/ui/Toast'; // Action feedback toasts
import DataTable from '@/components/features/DataTable'; // Doctor table component
import { useLanguage } from '@/context/LanguageContext'; // UI translations
import { listDoctors, resetDoctorPassword, setDoctorActive } from '@/services/authService'; // Admin APIs
import { ROUTES } from '@/utils/constants'; // Canonical routes
import { formatDate } from '@/utils/helpers'; // Date formatting

export default function Dashboard() {
  const toast = useToast();
  const { t } = useLanguage();
  const [doctors, setDoctors] = useState(null); // Loaded doctor list (null = loading)
  const [error, setError] = useState(''); // Fetch error alert
  const [busy, setBusy] = useState(''); // Doctor id currently executing an action
  const [reset, setReset] = useState(null); // { doctor, tempPassword } shown in reset modal

  // Fetch all doctor accounts from authService
  const load = useCallback(async () => {
    try { setDoctors(await listDoctors()); setError(''); } catch (e) { setError(e.message); }
  }, []);
  useEffect(() => { load(); }, [load]);

  // Toggle doctor active/deactivated status and refresh table
  const toggle = async (d) => {
    setBusy(d.id);
    try {
      const nextActive = d.active === false;
      await setDoctorActive(d.id, nextActive);
      toast.success(t(nextActive ? 'admin.nowActive' : 'admin.nowDeactivated', { name: d.name }));
      await load();
    } catch (e) { toast.error(e.message); } finally { setBusy(''); }
  };
  // Issue a new temporary password for the selected doctor and open the reveal modal
  const resetPw = async (d) => {
    setBusy(d.id);
    try { setReset({ doctor: d, ...(await resetDoctorPassword(d.id)) }); } catch (e) { toast.error(e.message); } finally { setBusy(''); }
  };

  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!doctors) return <Loader label={t('admin.loadingDoctors')} />;
  const active = doctors.filter((d) => d.active !== false).length;

  return (
    <div className="stack-lg">
      {/* Header summary counts + CTA to create a new doctor */}
      <header className="patient-head">
        <div>
          <h1 className="h-xl">{t('admin.doctorsTitle')}</h1>
          <p className="lead">{t('admin.doctorsCount', { total: doctors.length, active, inactive: doctors.length - active })}</p>
        </div>
        <Link to={ROUTES.admin.registerDoctor} className="btn btn-primary btn-lg"><UserPlus size={18} aria-hidden="true" /> {t('admin.navRegister')}</Link>
      </header>

      {/* Doctor directory table */}
      <Card>
        <DataTable
          rows={doctors}
          empty={t('admin.noDoctors')}
          rowClassName={(d) => (d.active === false ? 'row-done' : '')}
          columns={[
            { key: 'name', header: t('admin.colDoctor'), render: (d) => <>{d.name}<span className="muted block">{d.email}</span></> },
            { key: 'department', header: t('admin.colDept') },
            { key: 'registrationNo', header: t('admin.colRegNo') },
            { key: 'createdAt', header: t('admin.colAdded'), render: (d) => formatDate(d.createdAt) },
            { key: 'status', header: t('admin.colStatus'), render: (d) => <span className={`badge badge-${d.active === false ? 'danger' : 'ok'}`}>{d.active === false ? t('admin.deactivated') : t('admin.active')}</span> },
            { key: 'actions', header: t('admin.colActions'), render: (d) => (
              <div className="row">
                <Button size="sm" variant="outline" icon={KeyRound} loading={busy === d.id} onClick={() => resetPw(d)}>{t('admin.resetPw')}</Button>
                <Button size="sm" variant="ghost" icon={d.active === false ? UserCheck : UserX} disabled={busy === d.id} onClick={() => toggle(d)}>{d.active === false ? t('admin.activate') : t('admin.deactivate')}</Button>
              </div>
            ) },
          ]}
        />
      </Card>

      {/* One-time temporary password reveal modal */}
      <Modal open={!!reset} title={t('admin.newTempPw')} onClose={() => setReset(null)} footer={<Button onClick={() => setReset(null)}>{t('common.done')}</Button>}>
        <p>{t('admin.sharePwNote', { name: reset?.doctor.name ?? '' })}</p>
        <dl className="cred-box"><dt>{t('admin.email')}</dt><dd>{reset?.doctor.email}</dd><dt>{t('auth.password')}</dt><dd>{reset?.tempPassword}</dd></dl>
      </Modal>
    </div>
  );
}
