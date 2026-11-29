/**
 * Processing.jsx - Animated clinical summary generation screen (`/patient/processing`).
 * Steps through 4 status milestones, calls aiService.generateSummary, saves the draft summary,
 * and replaces the URL with `/patient/summary`. Redirects back to intake if no answers exist.
 */
import { useEffect, useState } from 'react'; // Step animation + error state
import { Navigate, useNavigate } from 'react-router-dom'; // Guard & forward redirect
import { Check, Loader2 } from 'lucide-react'; // Done & spinner icons
import usePatient from '@/hooks/usePatient'; // Reads answers/docs and saves generated summary
import { useLanguage } from '@/context/LanguageContext'; // Translations
import { generateSummary } from '@/services/aiService'; // Builds structured summary + red flags
import { ROUTES } from '@/utils/constants';
import { sleep } from '@/utils/helpers'; // Pacing between progress steps

// Translation keys for the 4 visible preparation stages
const STEPS = ['proc.s1', 'proc.s2', 'proc.s3', 'proc.s4'];

export default function Processing() {
  const { state, update } = usePatient();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [active, setActive] = useState(0); // Current step index (0..STEPS.length)
  const [error, setError] = useState('');
  const hasAnswers = state.order.length > 0;

  // Run the staged summary generation once on mount (guarded against unmount via `cancelled`)
  useEffect(() => {
    if (!hasAnswers) return undefined;
    let cancelled = false;
    (async () => {
      try {
        for (let i = 0; i < STEPS.length - 1; i += 1) {
          await sleep(900);
          if (cancelled) return;
          setActive(i + 1);
        }
        const summary = await generateSummary({ answers: state.answers, documents: state.documents, ayush: state.ayush });
        if (cancelled) return;
        update({ summary });
        setActive(STEPS.length);
        await sleep(500);
        if (!cancelled) navigate(ROUTES.patient.summary, { replace: true });
      } catch (e) {
        if (!cancelled) setError(e.message || 'We could not prepare your summary.');
      }
    })();
    return () => { cancelled = true; };
    // run once per visit to this page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Prevent landing directly on /patient/processing without interview answers
  if (!hasAnswers) return <Navigate to={ROUTES.patient.intake} replace />;

  return (
    <div className="narrow-page stack center-stack">
      <h1 className="h-xl">{t('proc.title')}</h1>
      <ol className="proc-list" aria-live="polite">
        {STEPS.map((key, i) => {
          const done = active > i;
          const current = active === i;
          return (
            <li key={key} className={`${done ? 'is-done' : ''} ${current ? 'is-current' : ''}`}>
              <span className="proc-icon" aria-hidden="true">{done ? <Check size={18} /> : current ? <Loader2 size={18} className="spin" /> : null}</span>
              {t(key)}
            </li>
          );
        })}
      </ol>
      {error && <div className="alert alert-danger" role="alert">{error}</div>}
    </div>
  );
}
