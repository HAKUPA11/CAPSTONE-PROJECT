/**
 * PatientDetails.jsx - Pre-consultation clinical overview for one queued patient (`/doctor/patients/:id`).
 * Displays patient demographics, red-flag alerts, the structured history draft,
 * extracted lab test values (highlighting abnormal results), and a chronological document timeline.
 */
import { useEffect } from 'react'; // Fetches patient record on route param change
import { Link, useNavigate, useParams } from 'react-router-dom'; // Route params & navigation
import { ArrowLeft, Stethoscope } from 'lucide-react'; // Back and start-consultation icons
import Button from '@/components/common/Button';
import Loader from '@/components/common/Loader';
import Card from '@/components/ui/Card';
import DataTable from '@/components/features/DataTable';
import { PriorityBadge } from '@/components/features/PatientCard';
import RedFlagAlert from '@/components/features/RedFlagAlert';
import SummaryViewer from '@/components/features/SummaryViewer';
import Timeline from '@/components/features/Timeline';
import useApi from '@/hooks/useApi'; // Async request state wrapper
import useAuth from '@/hooks/useAuth'; // Signed-in doctor passed to startConsultation
import { useLanguage } from '@/context/LanguageContext'; // UI translations
import { getPatient, startConsultation } from '@/services/doctorService'; // Patient lookup + status transition
import { sortByDate } from '@/services/documentService'; // Newest-first document sorting
import { DOC_TYPES, ROUTES } from '@/utils/constants'; // Labels & routes
import { waitLabel } from '@/utils/helpers'; // Wait timer label

export default function PatientDetails() {
  const { id } = useParams(); // Queue record ID from URL
  const { user } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { data: p, loading, error, run } = useApi(getPatient);
  // Load patient record whenever the route `:id` changes
  useEffect(() => { run(id).catch(() => {}); }, [run, id]);

  if (loading) return <Loader label={t('doctor.openingPatient')} />;
  if (error) return <div className="stack"><div className="alert alert-danger">{error}</div><Link to={ROUTES.doctor.dashboard} className="link">{t('doctor.backToQueue')}</Link></div>;
  if (!p) return null;

  const docTypeLabel = (type) => t(`doctor.docType.${type}`) || DOC_TYPES[type] || type;

  // Flatten all lab values across uploaded documents for the test-results table
  const labs = p.documents.flatMap((d) => d.labs.map((l) => ({ ...l, id: `${d.id}-${l.name}`, source: d.name })));
  // Sort documents newest first and shape them into Timeline items
  const timeline = sortByDate(p.documents).map((d) => ({
    id: d.id, date: d.date, title: `${docTypeLabel(d.type)}: ${d.name}`, subtitle: d.provider, tag: docTypeLabel(d.type),
    tone: d.labs.some((l) => l.flag !== 'normal') ? 'warn' : 'info',
    details: [...d.diagnoses, ...d.medications.map((m) => `${m.name} ${m.dose}, ${m.freq}`), ...d.procedures],
  }));

  // Transition waiting patient to 'in-consultation' and open Consultation page
  const begin = async () => {
    if (p.status === 'waiting') await startConsultation(p.id, user);
    navigate(ROUTES.doctor.consultation(p.id));
  };

  return (
    <div className="stack-lg">
      <Link to={ROUTES.doctor.dashboard} className="back-link"><ArrowLeft size={16} aria-hidden="true" /> {t('doctor.queueTitle')}</Link>

      {/* Patient header with demographics, token, priority, and consultation CTA */}
      <header className="patient-head">
        <div>
          <h1 className="h-xl">{p.name}</h1>
          <p className="muted">{p.age} {t('common.years')} · {p.gender} · {p.department} · {t('doctor.abhaPrefix')} {p.abha || t('doctor.notLinked')}</p>
          <div className="row"><PriorityBadge priority={p.priority} /><span className="muted">{t('doctor.colToken')} {p.token}</span>{p.status !== 'completed' && <span className="muted">{t('doctor.colWaiting')} {waitLabel(p.createdAt)}</span>}</div>
        </div>
        <Button size="lg" icon={Stethoscope} onClick={begin}>
          {p.status === 'completed' ? t('doctor.viewConsult') : p.status === 'in-consultation' ? t('doctor.continueConsult') : t('doctor.startConsult')}
        </Button>
      </header>

      <RedFlagAlert flags={p.redFlags} />

      {/* Two-column clinical workspace: left = summary draft, right = labs + document timeline */}
      <div className="two-col">
        <Card title={t('doctor.historyDraft')}><SummaryViewer summary={{ ...p.summary, interactions: p.interactions, abnormalLabs: p.abnormalLabs }} showFlags={false} /></Card>
        <div className="stack-lg">
          <Card title={t('doctor.testResults')}>
            <DataTable
              rows={labs}
              empty={t('doctor.noTests')}
              rowClassName={(r) => (r.flag !== 'normal' ? 'row-abnormal' : '')}
              columns={[
                { key: 'name', header: t('doctor.colTest') },
                { key: 'value', header: t('doctor.colResult'), render: (r) => <strong>{r.value} {r.unit}</strong> },
                { key: 'range', header: t('doctor.colRef'), render: (r) => `${r.low}–${r.high}` },
                { key: 'flag', header: t('admin.colStatus'), render: (r) => <span className={`badge badge-${r.flag === 'normal' ? 'ok' : 'danger'}`}>{r.flag}</span> },
              ]}
            />
          </Card>
          <Card title={t('doctor.docsChrono')}><Timeline items={timeline} empty={t('doctor.noDocs')} /></Card>
        </div>
      </div>
    </div>
  );
}
