/**
 * pages/doctor/Dashboard.jsx - Doctor's live OPD triage queue overview (`/doctor/dashboard`).
 * Shows KPI stat tiles, red-flag warning banner, urgent "See first" patient cards,
 * and the full live-updating queue table.
 */
import { useNavigate } from 'react-router-dom'; // Opens selected patient's detail page
import { Activity, CheckCheck, Clock, Siren, Users } from 'lucide-react'; // Stat tile icons
import Card from '@/components/ui/Card'; // Queue table container
import Loader from '@/components/common/Loader'; // Loading spinner
import DataTable from '@/components/features/DataTable'; // Interactive patient queue table
import PatientCard, { PriorityBadge } from '@/components/features/PatientCard'; // Urgent cards & priority pill
import RedFlagAlert from '@/components/features/RedFlagAlert'; // Top banner listing flagged patients
import useAuth from '@/hooks/useAuth'; // Signed-in doctor's name
import useQueue from '@/hooks/useQueue'; // Live queue hook (polls + listens to storage events)
import { useLanguage } from '@/context/LanguageContext'; // UI translations
import { computeStats } from '@/services/doctorService'; // Calculates waiting, red-flag, completed, avgWait
import { ROUTES } from '@/utils/constants'; // Doctor patient detail route builder
import { waitLabel } from '@/utils/helpers'; // Formats elapsed wait duration

export default function Dashboard() {
  const { user } = useAuth();
  const { queue, loading, error } = useQueue();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const open = (p) => navigate(ROUTES.doctor.patient(p.id)); // Navigate to patient details on click

  if (loading) return <Loader label={t('doctor.loadingQueue')} />;
  if (error) return <div className="alert alert-danger">{error}</div>;

  // Derive queue subsets and summary statistics
  const stats = computeStats(queue);
  const waiting = queue.filter((r) => r.status !== 'completed');
  const urgent = waiting.filter((r) => r.priority !== 'routine'); // Emergency or high priority waiting patients
  const flagged = waiting.filter((r) => r.redFlags?.length); // Patients with clinical red flags

  // Top 4 KPI summary cards
  const tiles = [
    { icon: Users, label: t('doctor.tileWaiting'), value: stats.waiting },
    { icon: Siren, label: t('doctor.tileRedFlags'), value: stats.redFlags, tone: stats.redFlags ? 'danger' : '' },
    { icon: Clock, label: t('doctor.tileAvgWait'), value: `${stats.avgWait} ${t('doctor.minUnit')}` },
    { icon: CheckCheck, label: t('doctor.tileSeenToday'), value: stats.completed },
  ];

  return (
    <div className="stack-lg">
      <header>
        <h1 className="h-xl">{t('doctor.goodDay', { name: user.name })}</h1>
        <p className="lead">{t('doctor.queueLead')}</p>
      </header>

      {/* Alert banner when any waiting patient has red flags */}
      {flagged.length > 0 && (
        <RedFlagAlert flags={[t('doctor.flaggedBanner', { count: flagged.length, names: flagged.map((f) => f.name).join(', ') })]} />
      )}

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
          <h2 className="h-lg" id="urgent-h">{t('doctor.seeFirst')}</h2>
          <div className="pcard-grid">{urgent.map((p) => <PatientCard key={p.id} patient={p} onOpen={open} />)}</div>
        </section>
      )}

      {/* Full OPD queue sorted by status, urgency, and arrival time */}
      <Card title={t('doctor.queueTitle')} action={<span className="muted"><Activity size={14} aria-hidden="true" /> {t('doctor.live')}</span>}>
        <DataTable
          rows={queue}
          onRowClick={open}
          empty={t('doctor.queueEmpty')}
          rowClassName={(r) => (r.status === 'completed' ? 'row-done' : r.redFlags?.length ? 'row-flag' : '')}
          columns={[
            { key: 'token', header: t('doctor.colToken'), render: (r) => <strong>{r.token}</strong> },
            { key: 'name', header: t('doctor.colPatient'), render: (r) => <>{r.name}<span className="muted block">{r.age} {t('common.years')} · {r.gender}</span></> },
            { key: 'complaint', header: t('doctor.colComplaint'), render: (r) => r.summary?.chiefComplaint },
            { key: 'priority', header: t('doctor.colPriority'), render: (r) => <PriorityBadge priority={r.priority} /> },
            { key: 'wait', header: t('doctor.colWaiting'), render: (r) => (r.status === 'completed' ? t('doctor.seen') : waitLabel(r.createdAt)) },
          ]}
        />
      </Card>
    </div>
  );
}
