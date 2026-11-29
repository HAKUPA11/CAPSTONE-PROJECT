/**
 * Documents.jsx - Old medical papers upload screen (`/patient/documents`).
 * Guards uploads behind `consent.docs`, stores extracted documents in the patient draft,
 * and advances to `/patient/processing` once interview answers exist.
 */
import { useNavigate } from 'react-router-dom'; // Advances to summary processing screen
import Button from '@/components/common/Button';
import DocumentUploader from '@/components/features/DocumentUploader'; // Drag-and-drop OCR uploader
import usePatient from '@/hooks/usePatient'; // Draft documents & interview order
import useAuth from '@/hooks/useAuth'; // Checks consent.docs permission
import { useLanguage } from '@/context/LanguageContext'; // Translations
import { ROUTES } from '@/utils/constants';

export default function Documents() {
  const { state, update } = usePatient();
  const { consent } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();

  return (
    <div className="narrow-page stack">
      <header>
        <h1 className="h-xl">{t('docs.title')}</h1>
        <p className="lead">{t('docs.sub')}</p>
      </header>

      {/* Warn if user opted out of document reading during consent */}
      {!consent.docs && <div className="alert alert-warn">{t('docs.noConsent')}</div>}

      {/* Uploader invalidates any cached summary whenever documents are added or removed */}
      <DocumentUploader
        disabled={!consent.docs}
        documents={state.documents}
        // functional updates: several files can finish reading at the same moment
        onAdd={(doc) => update((s) => ({ documents: [...s.documents, doc], summary: null }))}
        onRemove={(id) => update((s) => ({ documents: s.documents.filter((d) => d.id !== id), summary: null }))}
      />

      <div className="row">
        <Button size="lg" onClick={() => navigate(ROUTES.patient.processing)} disabled={!state.order.length}>{t('docs.finish')}</Button>
        {!state.order.length && <p className="muted">Answer the questions first so we can prepare your summary.</p>}
      </div>
    </div>
  );
}
