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
import { listDoctors, resetDoctorPassword, setDoctorActive } from '@/services/authService'; // Admin APIs
import { ROUTES } from '@/utils/constants'; // Canonical routes
import { formatDate } from '@/utils/helpers'; // Date formatting

export default function Dashboard() {
  const toast = useToast();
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
    try { await setDoctorActive(d.id, d.active === false); toast.success(`${d.name} is now ${d.active === false ? 'active' : 'deactivated'}.`); await load(); }
    catch (e) { toast.error(e.message); } finally { setBusy(''); }
  };
  // Issue a new temporary password for the selected doctor and open the reveal modal
  const resetPw = async (d) => {
    setBusy(d.id);
    try { setReset({ doctor: d, ...(await resetDoctorPassword(d.id)) }); } catch (e) { toast.error(e.message); } finally { setBusy(''); }
  };

  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!doctors) return <Loader label="Loading doctors…" />;
  const active = doctors.filter((d) => d.active !== false).length;

  return (
    <div className="stack-lg">
      {/* Header summary counts + CTA to create a new doctor */}
      <header className="patient-head">
        <div>
          <h1 className="h-xl">Doctor accounts</h1>
          <p className="lead">{doctors.length} registered · {active} active · {doctors.length - active} deactivated</p>
        </div>
        <Link to={ROUTES.admin.registerDoctor} className="btn btn-primary btn-lg"><UserPlus size={18} aria-hidden="true" /> Register a doctor</Link>
      </header>

      {/* Doctor directory table */}
      <Card>
        <DataTable
          rows={doctors}
          empty="No doctors yet. Register the first one."
          rowClassName={(d) => (d.active === false ? 'row-done' : '')}
          columns={[
            { key: 'name', header: 'Doctor', render: (d) => <>{d.name}<span className="muted block">{d.email}</span></> },
            { key: 'department', header: 'Department' },
            { key: 'registrationNo', header: 'Reg. no.' },
            { key: 'createdAt', header: 'Added', render: (d) => formatDate(d.createdAt) },
            { key: 'status', header: 'Status', render: (d) => <span className={`badge badge-${d.active === false ? 'danger' : 'ok'}`}>{d.active === false ? 'Deactivated' : 'Active'}</span> },
            { key: 'actions', header: 'Actions', render: (d) => (
              <div className="row">
                <Button size="sm" variant="outline" icon={KeyRound} loading={busy === d.id} onClick={() => resetPw(d)}>Reset password</Button>
                <Button size="sm" variant="ghost" icon={d.active === false ? UserCheck : UserX} disabled={busy === d.id} onClick={() => toggle(d)}>{d.active === false ? 'Activate' : 'Deactivate'}</Button>
              </div>
            ) },
          ]}
        />
      </Card>

      {/* One-time temporary password reveal modal */}
      <Modal open={!!reset} title="New temporary password" onClose={() => setReset(null)} footer={<Button onClick={() => setReset(null)}>Done</Button>}>
        <p>Share this with {reset?.doctor.name} securely. It is shown only once.</p>
        <dl className="cred-box"><dt>Email</dt><dd>{reset?.doctor.email}</dd><dt>Password</dt><dd>{reset?.tempPassword}</dd></dl>
      </Modal>
    </div>
  );
}
