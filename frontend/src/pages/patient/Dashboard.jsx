/**
 * pages/patient/Dashboard.jsx - Patient visit home (`/patient/dashboard`).
 * Displays the active OPD token (once sent), a 4-step visit progress bar,
 * primary action cards (Interview, Documents, Past Visits), and recent uploaded files.
 */
import { Link } from 'react-router-dom'; // Navigation cards & links
import { Check, FileUp, History, MessageCircle } from 'lucide-react'; // Step & card icons
import Card from '@/components/ui/Card';
import useAuth from '@/hooks/useAuth'; // Patient's first name for greeting
import usePatient from '@/hooks/usePatient'; // Local visit draft state
import { useLanguage } from '@/context/LanguageContext'; // Translations
import { getNextQuestion } from '@/services/aiService'; // Checks if interview questions remain
import { ROUTES } from '@/utils/constants'; // Patient routes
import { formatDate } from '@/utils/helpers'; // Document date formatting

export default function Dashboard() {
  const { user } = useAuth();
  const { state } = usePatient();
  const { t } = useLanguage();
  const p = ROUTES.patient;

  // Determine completion state of each step in the pre-consultation workflow
  const interviewDone = state.order.length > 0 && !getNextQuestion(state.answers, state.ayush);
  const steps = [
    { label: t('step.interview'), done: interviewDone || !!state.summary || !!state.submission },
    { label: t('step.documents'), done: state.documents.length > 0 },
    { label: t('step.summary'), done: !!state.summary },
    { label: t('step.sent'), done: !!state.submission },
  ];

  // Three main navigation tiles
  const actions = [
    { to: p.intake, icon: MessageCircle, title: t('dash.start'), help: t('dash.startHelp'), primary: true },
    { to: p.documents, icon: FileUp, title: t('dash.upload'), help: t('dash.uploadHelp') },
    { to: p.history, icon: History, title: t('dash.history'), help: t('dash.historyHelp') },
  ];

  return (
    <div className="stack-lg">
      <header>
        <h1 className="h-xl">{t('dash.hello')}, {user.name.split(' ')[0]}</h1>
        <p className="lead">{t('dash.sub')}</p>
      </header>

      {/* Queue token banner shown after patient sends summary to doctor */}
      {state.submission && (
        <div className="token-card">
          <span>{t('summary.token')}</span>
          <strong>{state.submission.token}</strong>
          <span className="muted">{t('summary.wait')}</span>
        </div>
      )}

      {/* 4-step horizontal progress indicator */}
      <ol className="progress-steps" aria-label="Visit progress">
        {steps.map((s) => (
          <li key={s.label} className={s.done ? 'is-done' : ''}>
            <span className="progress-dot" aria-hidden="true">{s.done && <Check size={14} />}</span>
            {s.label}
          </li>
        ))}
      </ol>

      {/* Primary action cards */}
      <div className="action-grid">
        {actions.map(({ to, icon: Icon, title, help, primary }) => (
          <Link key={to} to={to} className={`action ${primary ? 'action-primary' : ''}`}>
            <Icon size={32} aria-hidden="true" />
            <h2 className="h-md">{title}</h2>
            <p>{help}</p>
          </Link>
        ))}
      </div>

      {/* Preview of recently added medical documents */}
      {state.documents.length > 0 && (
        <Card title={t('nav.documents')} action={<Link to={p.documents} className="link">{t('common.continue')}</Link>}>
          <ul className="plain-list">
            {state.documents.slice(0, 3).map((d) => <li key={d.id}>{d.name} <span className="muted">· {formatDate(d.date)}</span></li>)}
          </ul>
        </Card>
      )}
    </div>
  );
}
