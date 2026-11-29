/**
 * Consent.jsx - Onboarding step 2 (`/patient/consent`).
 * Collects DPDP-compliant granular consent (terms required; voice, docs, and sharing optional),
 * supports audio read-aloud, and unlocks the patient visit dashboard once accepted.
 */
import { useState } from 'react'; // Local checkbox state before clicking Agree
import { useNavigate } from 'react-router-dom'; // Navigates to patient dashboard
import { Check, Volume2 } from 'lucide-react'; // Checkbox check & speaker icons
import Button from '@/components/common/Button';
import useAuth from '@/hooks/useAuth'; // Current session consent + saveConsent updater
import { useLanguage } from '@/context/LanguageContext'; // Translations & TTS language tag
import * as speechService from '@/services/speechService'; // Spoken explanation playback
import { ROUTES } from '@/utils/constants'; // Dashboard route

// Consent items rendered as accessible checkboxes (`terms` is mandatory)
const ITEMS = [
  { key: 'terms', required: true },
  { key: 'voice' },
  { key: 'docs' },
  { key: 'share' },
];

export default function Consent() {
  const { consent, saveConsent } = useAuth();
  const { t, speechLang } = useLanguage();
  const navigate = useNavigate();
  // Seed local toggles from existing session consent (supports revisiting from Profile)
  const [values, setValues] = useState({ terms: consent.terms, voice: consent.voice, docs: consent.docs, share: consent.share });
  const toggle = (k) => setValues((v) => ({ ...v, [k]: !v[k] }));

  // Persist consent into sessionStorage and enter the patient dashboard
  const submit = () => {
    saveConsent(values);
    navigate(ROUTES.patient.dashboard);
  };

  return (
    <div className="stack">
      <div className="row row-between">
        <div>
          <h1 className="h-xl">{t('consent.title')}</h1>
          <p className="muted">{t('consent.sub')}</p>
        </div>
        {/* Read consent explanation aloud in the patient's selected language */}
        <Button variant="outline" icon={Volume2} onClick={() => speechService.speak(t('consent.audio'), speechLang)}>{t('consent.readAloud')}</Button>
      </div>

      {/* Granular consent checkboxes */}
      <div className="consent-list">
        {ITEMS.map(({ key, required }) => (
          <button key={key} type="button" role="checkbox" aria-checked={values[key]} className={`consent-item ${values[key] ? 'is-on' : ''}`} onClick={() => toggle(key)}>
            <span className="consent-box" aria-hidden="true">{values[key] && <Check size={18} />}</span>
            <span>
              <strong>{t(`consent.${key}`)}{required && <span className="req"> *</span>}</strong>
              <span className="muted block">{t(`consent.${key}Help`)}</span>
            </span>
          </button>
        ))}
      </div>

      {/* Agree button stays disabled until required terms are checked */}
      <Button size="lg" disabled={!values.terms} onClick={submit}>{t('consent.agree')}</Button>
    </div>
  );
}
