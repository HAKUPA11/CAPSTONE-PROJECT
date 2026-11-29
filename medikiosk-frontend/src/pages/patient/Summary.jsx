/**
 * Summary.jsx - Patient summary review, audio confirmation, edit, and queue submission (`/patient/summary`).
 * Lets the patient hear a spoken confirmation, amend any summary section, submit to the doctor queue
 * (if `consent.share` is enabled), and receive their OPD token in a confirmation modal.
 */
import { useState } from 'react'; // Edit mode, sending spinner, sent token modal state
import { Link, useNavigate } from 'react-router-dom'; // Consent link & dashboard redirect
import { CheckCircle2, Pencil, Send, Volume2 } from 'lucide-react'; // Action icons
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import Card from '@/components/ui/Card';
import { useToast } from '@/components/ui/Toast';
import SummaryViewer from '@/components/features/SummaryViewer'; // Read-only summary sections
import EditableSummary from '@/components/features/EditableSummary'; // Multi-section textarea editor
import RedFlagAlert from '@/components/features/RedFlagAlert'; // Calm patient emergency notice
import useAuth from '@/hooks/useAuth'; // Patient record + share consent check
import usePatient from '@/hooks/usePatient'; // Draft summary & refresh helper
import { useLanguage } from '@/context/LanguageContext'; // Translations + active speech language
import { localSummaryLine } from '@/services/aiService'; // Generates spoken summary confirmation line
import { submitSummary } from '@/services/patientService'; // Pushes patient into doctor queue
import * as speechService from '@/services/speechService'; // TTS playback
import { ROUTES } from '@/utils/constants';

export default function Summary() {
  const { user, consent } = useAuth();
  const { state, update, refresh } = usePatient();
  const { t, lang, speechLang } = useLanguage();
  const toast = useToast();
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false); // Toggles EditableSummary
  const [sending, setSending] = useState(false); // Submit button spinner
  const [sent, setSent] = useState(null); // Submitted queue record shown in token modal

  // Already sent this visit (answers cleared after submit, submission token remains)
  if (!state.summary && state.submission) {
    return (
      <div className="narrow-page stack">
        <div className="token-card"><span>{t('summary.token')}</span><strong>{state.submission.token}</strong><span className="muted">{t('summary.wait')}</span></div>
      </div>
    );
  }

  // No summary generated yet: guide patient to Processing or Intake
  if (!state.summary) {
    return (
      <div className="narrow-page stack">
        <h1 className="h-xl">{t('summary.title')}</h1>
        <p className="lead">{state.order.length ? t('docs.finish') : t('intake.startHelp')}</p>
        <div className="row">
          <Button size="lg" onClick={() => navigate(state.order.length ? ROUTES.patient.processing : ROUTES.patient.intake)}>
            {state.order.length ? t('docs.finish') : t('intake.begin')}
          </Button>
        </div>
      </div>
    );
  }

  // Read short confirmation sentence aloud in patient's chosen language
  const listen = () => speechService.speak(localSummaryLine(state.answers, lang), speechLang);

  // Submit confirmed summary to OPD queue and display assigned token
  const send = async () => {
    setSending(true);
    try {
      const record = await submitSummary(user, state);
      refresh();
      setSent(record);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="narrow-page stack">
      <header>
        <h1 className="h-xl">{t('summary.title')}</h1>
        <p className="lead">{t('summary.sub')}</p>
      </header>

      <RedFlagAlert flags={state.summary.redFlags} variant="patient" />

      {/* Either show inline editor or read-only summary + Send button */}
      {editing ? (
        <Card title={t('summary.edit')}>
          <EditableSummary
            summary={state.summary}
            onCancel={() => setEditing(false)}
            onSave={(draft) => { update({ summary: { ...state.summary, ...draft } }); setEditing(false); toast.success('Summary updated.'); }}
          />
        </Card>
      ) : (
        <>
          <Card
            action={
              <div className="row">
                <Button variant="outline" size="sm" icon={Volume2} onClick={listen}>{t('common.listen')}</Button>
                <Button variant="outline" size="sm" icon={Pencil} onClick={() => setEditing(true)}>{t('summary.edit')}</Button>
              </div>
            }
          >
            <SummaryViewer summary={state.summary} showFlags={false} />
          </Card>

          {/* Warn and block sending if patient did not grant sharing consent */}
          {!consent.share && (
            <div className="alert alert-warn">{t('summary.needShare')} <Link to={ROUTES.patient.consent} className="link">{t('consent.title')}</Link></div>
          )}
          <Button size="lg" icon={Send} loading={sending} disabled={!consent.share} onClick={send}>{t('summary.confirm')}</Button>
        </>
      )}

      {/* Token confirmation modal shown immediately after sending */}
      <Modal open={!!sent} title={t('summary.sent')} dismissible={false}
        footer={<Button size="lg" onClick={() => navigate(ROUTES.patient.dashboard)}>{t('nav.dashboard')}</Button>}>
        <div className="done-block">
          <CheckCircle2 size={48} aria-hidden="true" />
          <p>{t('summary.token')}</p>
          <p className="token-big">{sent?.token}</p>
          <p className="muted">{t('summary.wait')}</p>
        </div>
      </Modal>
    </div>
  );
}
