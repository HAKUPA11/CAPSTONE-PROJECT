/**
 * SummaryViewer.jsx - Read-only structured clinical summary display.
 * Renders red-flag alerts, non-empty SUMMARY_SECTIONS in clinical order,
 * potential drug interactions, and out-of-range lab warnings.
 */
import { AlertTriangle } from 'lucide-react'; // Warning icon for interactions and abnormal labs
import RedFlagAlert from './RedFlagAlert'; // Triage red-flag banner
import { useLanguage } from '@/context/LanguageContext'; // UI translations
import { SUMMARY_SECTIONS } from '@/utils/constants'; // Ordered clinical section definitions

export default function SummaryViewer({ summary, showFlags = true, compact = false }) {
  const { t } = useLanguage();
  if (!summary) return null;
  return (
    <div className={`summary ${compact ? 'summary-compact' : ''}`}>
      {/* Urgent clinical red-flag alert (shown to doctors; patient view disables showFlags) */}
      {showFlags && <RedFlagAlert flags={summary.redFlags} />}
      {/* Standard clinical history sections */}
      {SUMMARY_SECTIONS.filter((s) => summary[s.key]).map((s) => (
        <section key={s.key} className="summary-section">
          <h4 className="summary-label">{t(`summary.sec.${s.key}`)}</h4>
          <p>{summary[s.key]}</p>
        </section>
      ))}
      {/* Highlighted medication interaction warnings */}
      {summary.interactions?.length > 0 && (
        <div className="alert alert-warn">
          <AlertTriangle size={20} aria-hidden="true" />
          <div>
            <strong>{t('doctor.drugInteractions')}</strong>
            <ul>{summary.interactions.map((i) => <li key={i}>{i}</li>)}</ul>
          </div>
        </div>
      )}
      {/* Highlighted abnormal laboratory test results */}
      {summary.abnormalLabs?.length > 0 && (
        <div className="alert alert-info">
          <AlertTriangle size={20} aria-hidden="true" />
          <div>
            <strong>{t('doctor.abnormalLabs')}</strong>
            <ul>{summary.abnormalLabs.map((l) => <li key={l}>{l}</li>)}</ul>
          </div>
        </div>
      )}
    </div>
  );
}
