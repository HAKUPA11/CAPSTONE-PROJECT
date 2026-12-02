/**
 * EditableSummary.jsx - Multi-section textarea editor for clinical summaries.
 * Used by both patients (before submission) and doctors (during consultation).
 */
import { useState } from 'react'; // Local draft state while editing
import Button from '@/components/common/Button'; // Save and cancel buttons
import Input from '@/components/ui/Input'; // Textarea field primitive
import { useLanguage } from '@/context/LanguageContext'; // UI translations
import { SUMMARY_SECTIONS } from '@/utils/constants'; // Canonical ordered summary sections

/** The summary is always a draft: the person can amend any section before saving. */
export default function EditableSummary({ summary, onSave, onCancel, saving = false, saveLabel }) {
  const { t } = useLanguage();
  const [draft, setDraft] = useState(() => ({ ...summary })); // Editable copy of the summary
  const set = (key) => (e) => setDraft((d) => ({ ...d, [key]: e.target.value }));
  // Only show the Ayurvedic section when AYUSH data is present
  const sections = SUMMARY_SECTIONS.filter((s) => s.key !== 'ayush' || summary.ayush || draft.ayush);

  return (
    <div className="stack">
      {sections.map((s) => (
        <Input key={s.key} as="textarea" rows={3} label={t(`summary.sec.${s.key}`)} value={draft[s.key] ?? ''} onChange={set(s.key)} />
      ))}
      <div className="row">
        <Button loading={saving} onClick={() => onSave(draft)}>{saveLabel || t('common.saveChanges')}</Button>
        {onCancel && <Button variant="outline" onClick={onCancel} disabled={saving}>{t('common.cancel')}</Button>}
      </div>
    </div>
  );
}
