/**
 * PatientCard.jsx - Priority triage card and PriorityBadge displayed in the Doctor Dashboard's "See first" grid.
 */
import { Clock, Siren } from 'lucide-react'; // Wait timer and red-flag icons
import { waitLabel } from '@/utils/helpers'; // Formats elapsed wait duration

// Display text and badge tone mapped by triage priority level
const PRIORITY_LABEL = { emergency: 'Emergency', high: 'High', routine: 'Routine' };
const PRIORITY_TONE = { emergency: 'danger', high: 'warn', routine: 'neutral' };

// Reusable colored pill indicating emergency / high / routine priority
export const PriorityBadge = ({ priority }) => (
  <span className={`badge badge-${PRIORITY_TONE[priority] ?? 'neutral'}`}>{PRIORITY_LABEL[priority] ?? priority}</span>
);

export default function PatientCard({ patient, onOpen }) {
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
      <p className="muted">{patient.age} yrs · {patient.gender} · {patient.department}</p>
      <p className="pcard-complaint">{patient.summary?.chiefComplaint}</p>
      {/* Footer with wait duration and optional red-flag indicator */}
      <div className="pcard-foot">
        <span><Clock size={14} aria-hidden="true" /> Waiting {waitLabel(patient.createdAt)}</span>
        {hasFlags && <span className="pcard-flagtext"><Siren size={14} aria-hidden="true" /> Red flag</span>}
      </div>
    </button>
  );
}
