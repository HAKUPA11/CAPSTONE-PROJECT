/**
 * pages/doctor/Dashboard.jsx - Doctor's live OPD triage queue overview (`/doctor/dashboard`).
 * Shows KPI stat tiles, red-flag warning banner, urgent "See first" patient cards,
 * and the full live-updating queue table.
 */
import { useState } from 'react'; // State selector local state
import { useNavigate } from 'react-router-dom'; // Opens selected patient's detail page
import { Activity, CheckCheck, Clock, MapPin, Siren, Users } from 'lucide-react'; // Stat tile icons
import Card from '@/components/ui/Card'; // Queue table container
import Loader from '@/components/common/Loader'; // Loading spinner
import DataTable from '@/components/features/DataTable'; // Interactive patient queue table
import PatientCard, { PriorityBadge } from '@/components/features/PatientCard'; // Urgent cards & priority pill
import RedFlagAlert from '@/components/features/RedFlagAlert'; // Top banner listing flagged patients
import useAuth from '@/hooks/useAuth'; // Signed-in doctor's name
import useQueue from '@/hooks/useQueue'; // Live queue hook (polls + listens to storage events)
import { computeStats } from '@/services/doctorService'; // Calculates waiting, red-flag, completed, avgWait
import api from '@/services/api'; // Axios instance for state update call
import { ROUTES, INDIAN_STATES } from '@/utils/constants'; // Doctor patient detail route builder + states
import { waitLabel } from '@/utils/helpers'; // Formats elapsed wait duration

export default function Dashboard() {
  const { user } = useAuth();
  const { queue, loading, error, reload } = useQueue(); // reload = manual refetch trigger
  const navigate = useNavigate();
  const open = (p) => navigate(ROUTES.doctor.patient(p.id));

  // ---- Active clinic state selector ----
  const [activeState, setActiveState] = useState(user.state || '');
  const [saving, setSaving] = useState(false);
  const [stateMsg, setStateMsg] = useState('');

  const saveState = async (newState) => {
    setSaving(true);
    setStateMsg('');
    try {
      await api.patch('/doctor/me/state', { state: newState });
      setActiveState(newState);
      setStateMsg(newState ? `Showing patients from: ${newState}` : 'Showing all patients');
      await reload(); // Immediately refresh the queue with the new state filter
    } catch {
      setStateMsg('Could not save state. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader label="Loading the queue…" />;
  if (error) return <div className="alert alert-danger">{error}</div>;

  // Derive queue subsets and summary statistics
  const stats = computeStats(queue);
  const waiting = queue.filter((r) => r.status !== 'completed');
  const urgent = waiting.filter((r) => r.priority !== 'routine'); // Emergency or high priority waiting patients
  const flagged = waiting.filter((r) => r.redFlags?.length); // Patients with clinical red flags

  // Top 4 KPI summary cards
  const tiles = [
    { icon: Users, label: 'Waiting', value: stats.waiting },
    { icon: Siren, label: 'Red flags', value: stats.redFlags, tone: stats.redFlags ? 'danger' : '' },
    { icon: Clock, label: 'Average wait', value: `${stats.avgWait} min` },
    { icon: CheckCheck, label: 'Seen today', value: stats.completed },
  ];

  return (
    <div className="stack-lg">
      <header>
        <h1 className="h-xl">Good day, {user.name}</h1>
        <p className="lead">Histories are ready before patients reach your room. This list updates by itself.</p>
      </header>

      {/* ---- Active clinic state selector ---- */}
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <MapPin size={18} aria-hidden="true" />
          <strong>Your active clinic state:</strong>
          <select
            value={activeState}
            onChange={(e) => saveState(e.target.value)}
            disabled={saving}
            style={{ padding: '0.35rem 0.6rem', borderRadius: '6px', border: '1px solid var(--border)', background: 'var(--surface)', color: 'var(--text)', minWidth: '200px' }}
            aria-label="Select your clinic state"
          >
            <option value="">— Show all patients —</option>
            {INDIAN_STATES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          {saving && <span className="muted">Saving…</span>}
          {stateMsg && <span className="muted" style={{ color: stateMsg.includes('Could not') ? 'var(--danger)' : 'var(--success)' }}>{stateMsg}</span>}
        </div>
        <p className="muted" style={{ marginTop: '0.4rem', fontSize: '0.82rem' }}>
          {activeState
            ? `You will only see patients from ${activeState}. Change to see patients from other states.`
            : 'No state filter — you can see patients from all states.'}
        </p>
      </Card>

      {/* Alert banner when any waiting patient has red flags */}
      {flagged.length > 0 && <RedFlagAlert flags={[`${flagged.length} patient${flagged.length > 1 ? 's' : ''} waiting with red flags: ${flagged.map((f) => f.name).join(', ')}`]} />}

      {/* KPI tiles */}
      <div className="stat-grid">
        {tiles.map(({ icon: Icon, label, value, tone }) => (
          <div key={label} className={`stat ${tone ? `stat-${tone}` : ''}`}>
            <Icon size={22} aria-hidden="true" />
            <strong>{value}</strong>
            <span>{label}</span>
          </div>
        ))}
      </div>

      {/* Urgent patient cards shown above the main queue */}
      {urgent.length > 0 && (
        <section aria-labelledby="urgent-h">
          <h2 className="h-lg" id="urgent-h">See first</h2>
          <div className="pcard-grid">{urgent.map((p) => <PatientCard key={p.id} patient={p} onOpen={open} />)}</div>
        </section>
      )}

      {/* Full OPD queue sorted by status, urgency, and arrival time */}
      <Card title="Queue" action={<span className="muted"><Activity size={14} aria-hidden="true" /> Live</span>}>
        <DataTable
          rows={queue}
          onRowClick={open}
          empty="No patients yet. Patients appear here as soon as they send their summary."
          rowClassName={(r) => (r.status === 'completed' ? 'row-done' : r.redFlags?.length ? 'row-flag' : '')}
          columns={[
            { key: 'token', header: 'Token', render: (r) => <strong>{r.token}</strong> },
            { key: 'name', header: 'Patient', render: (r) => <>{r.name}<span className="muted block">{r.age} yrs · {r.gender}</span></> },
            { key: 'complaint', header: 'Main complaint', render: (r) => r.summary?.chiefComplaint },
            { key: 'priority', header: 'Priority', render: (r) => <PriorityBadge priority={r.priority} /> },
            { key: 'wait', header: 'Waiting', render: (r) => (r.status === 'completed' ? 'Seen' : waitLabel(r.createdAt)) },
          ]}
        />
      </Card>
    </div>
  );
}
