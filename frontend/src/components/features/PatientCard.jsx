/**
 * PatientCard.jsx - Priority triage card and PriorityBadge displayed in the Doctor Dashboard's "See first" grid.
 */
import { Clock, Siren } from 'lucide-react'; // Wait timer and red-flag icons
import { useLanguage } from '@/context/LanguageContext'; // UI translations
import { waitLabel } from '@/utils/helpers'; // Formats elapsed wait duration

// Badge tone mapped by triage priority level
const PRIORITY_TONE = { emergency: 'danger', high: 'warn', routine: 'neutral' };

// Reusable colored pill indicating emergency / high / routine priority
export function PriorityBadge({ priority }) {
  const { t } = useLanguage();
  const label = t(`doctor.priority.${priority}`);
  return (
    <span className={`badge badge-${PRIORITY_TONE[priority] ?? 'neutral'}`}>
      {label === `doctor.priority.${priority}` ? priority : label}
    </span>
  );
}

export default function PatientCard({ patient, onOpen }) {
  const { t } = useLanguage();
  const hasFlags = patient.redFlags?.length > 0; // Triggers red alert border & indicator
  return (
    <button type="button" className={`pcard ${hasFlags ? 'pcard-flag' : ''}`} onClick={() => onOpen?.(patient)}>
      {/* Token number + priority badge */}
      <div className="pcard-top">
        <span className="pcard-token">{patient.token}</span>
        <PriorityBadge priority={patient.priority} />
      </div>
      {/* Patient identity & chief complaint preview */}
      <h4 className="pcard-name">{patient.name}</h4>
      <p className="muted">{patient.age} {t('common.years')} · {patient.gender} · {patient.department}</p>
      <p className="pcard-complaint">{patient.summary?.chiefComplaint}</p>
      {/* Footer with wait duration and optional red-flag indicator */}
      <div className="pcard-foot">
        <span><Clock size={14} aria-hidden="true" /> {t('doctor.colWaiting')} {waitLabel(patient.createdAt)}</span>
        {hasFlags && <span className="pcard-flagtext"><Siren size={14} aria-hidden="true" /> {t('doctor.redFlagPill')}</span>}
      </div>
    </button>
  );
}
