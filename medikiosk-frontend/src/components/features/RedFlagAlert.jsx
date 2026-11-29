/**
 * RedFlagAlert.jsx - Urgent clinical red-flag warning banner (`role="alert"`).
 * Renders calm guidance for patients or specific triage warning bullets for doctors.
 */
import { Siren } from 'lucide-react'; // Emergency siren icon
import { useLanguage } from '@/context/LanguageContext'; // Patient translations
import { EMERGENCY_NUMBER } from '@/utils/constants'; // Emergency helpline (112)

/** variant="patient": calm instruction. variant="doctor": list of flags for triage. */
export default function RedFlagAlert({ flags = [], variant = 'doctor' }) {
  const { t } = useLanguage();
  if (!flags.length) return null; // Hide banner when no red flags are present
  return (
    <div className="redflag" role="alert">
      <Siren size={24} aria-hidden="true" />
      <div>
        {variant === 'patient' ? (
          <>
            <strong>{t('intake.alerted')}</strong>
            <p>{t('common.emergency')}</p>
          </>
        ) : (
          <>
            <strong>Red flag{flags.length > 1 ? 's' : ''}: prioritise this patient</strong>
            <ul>{flags.map((f) => <li key={f}>{f}</li>)}</ul>
            <p className="redflag-note">Flagged by pattern rules on the patient's answers. Please confirm clinically. Emergency number {EMERGENCY_NUMBER}.</p>
          </>
        )}
      </div>
    </div>
  );
}
