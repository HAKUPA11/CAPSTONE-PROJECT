/**
 * History.jsx - Patient's chronological past consultations and uploaded documents (`/patient/history`).
 * Combines completed OPD consultations from patientService with sorted uploaded documents.
 */
import { useEffect } from 'react'; // Loads visit history on mount
import Card from '@/components/ui/Card';
import Loader from '@/components/common/Loader';
import Timeline from '@/components/features/Timeline'; // Vertical timeline component
import useApi from '@/hooks/useApi'; // Async state wrapper
import useAuth from '@/hooks/useAuth'; // Signed-in patient ID
import usePatient from '@/hooks/usePatient'; // Uploaded documents in current draft
import { useLanguage } from '@/context/LanguageContext'; // Translations
import { getHistory } from '@/services/patientService'; // Fetches past consultations
import { sortByDate } from '@/services/documentService'; // Newest-first sorter
import { DOC_TYPES } from '@/utils/constants'; // Document type labels

export default function History() {
  const { user } = useAuth();
  const { state } = usePatient();
  const { t } = useLanguage();
  const { data, loading, error, run } = useApi(getHistory);
  // Fetch past consultations for this patient on mount
  useEffect(() => { run(user.id).catch(() => {}); }, [run, user.id]);

  // Shape consultation records for Timeline
  const visits = (data ?? []).map((v) => ({
    id: v.id, date: v.date, title: v.title, subtitle: `${v.doctor}${v.diagnosis ? ` · ${v.diagnosis}` : ''}`, details: v.notes ? [v.notes] : [],
    tag: 'Visit', tone: 'ok',
  }));
  // Shape uploaded documents sorted newest first for Timeline
  const docs = sortByDate(state.documents).map((d) => ({
    id: d.id, date: d.date, title: d.name, subtitle: d.provider, tag: DOC_TYPES[d.type], tone: 'info',
    details: [...(d.diagnoses ?? []), ...(d.medications ?? []).map((m) => `${m.name} ${m.dose}, ${m.freq}`)],
  }));

  return (
    <div className="narrow-page stack-lg">
      <h1 className="h-xl">{t('nav.history')}</h1>
      <Card title="Consultations">
        {loading ? <Loader inline /> : error ? <div className="alert alert-danger">{error}</div> : <Timeline items={visits} empty="No past visits yet. They appear here after your doctor completes a consultation." />}
      </Card>
      <Card title="Your documents">
        <Timeline items={docs} empty="You have not added any documents yet." />
      </Card>
    </div>
  );
}
