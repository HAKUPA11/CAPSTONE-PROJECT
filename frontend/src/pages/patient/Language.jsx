/**
 * Language.jsx - Onboarding step 1 (`/patient/language`).
 * Lets the patient pick English, Hindi, or Punjabi before proceeding to policy consent.
 */
import { useNavigate } from 'react-router-dom'; // Navigates to consent screen
import { Check } from 'lucide-react'; // Selected language checkmark
import Button from '@/components/common/Button';
import { useLanguage } from '@/context/LanguageContext'; // Active language state & choices
import { ROUTES } from '@/utils/constants'; // Consent route constant

export default function Language() {
  const { lang, setLang, languages, t } = useLanguage();
  const navigate = useNavigate();
  return (
    <div className="stack center-stack">
      <h1 className="h-xl">{t('lang.title')}</h1>
      <p className="lead">{t('lang.sub')}</p>
      {/* Accessible radio group of large language tiles */}
      <div className="lang-grid" role="radiogroup" aria-label={t('lang.title')}>
        {languages.map((l) => (
          <button key={l.code} type="button" role="radio" aria-checked={lang === l.code} className={`lang-tile ${lang === l.code ? 'is-on' : ''}`} onClick={() => setLang(l.code)}>
            <span className="lang-native" lang={l.code}>{l.native}</span>
            <span className="muted">{l.name}</span>
            {lang === l.code && <Check size={22} className="lang-check" aria-hidden="true" />}
          </button>
        ))}
      </div>
      {/* Continue to step 2 (consent & policies) */}
      <Button size="lg" onClick={() => navigate(ROUTES.patient.consent)}>{t('common.continue')}</Button>
    </div>
  );
}
