/**
 * DocumentUploader.jsx - Drag-and-drop / file-picker uploader for prescriptions, lab reports, and discharge papers.
 * Validates each file, runs OCR/entity extraction via documentService, displays in-progress spinners,
 * and lists extracted diagnoses, medicines, lab counts, and procedures with remove support.
 */
import { useRef, useState } from 'react'; // Hidden file input ref and drag/upload states
import { FileText, Loader2, Trash2, UploadCloud } from 'lucide-react'; // File & status icons
import { useToast } from '@/components/ui/Toast'; // User feedback notifications
import { useLanguage } from '@/context/LanguageContext'; // Localized dropzone labels
import { uploadDocument, validateFile } from '@/services/documentService'; // File checks + OCR call
import { DOC_TYPES } from '@/utils/constants'; // Human-readable document category labels
import { formatDate } from '@/utils/helpers'; // Readable record date formatting

export default function DocumentUploader({ documents, onAdd, onRemove, disabled = false }) {
  const { t } = useLanguage();
  const toast = useToast();
  const inputRef = useRef(null); // Programmatically triggered by "Choose files" button
  const [drag, setDrag] = useState(false); // Highlights dropzone while dragging files over it
  const [busy, setBusy] = useState([]); // names of files currently being read

  // Validate and process each selected/dropped file sequentially
  const handleFiles = async (fileList) => {
    for (const file of Array.from(fileList)) {
      const problem = validateFile(file);
      if (problem) { toast.error(problem); continue; }
      setBusy((b) => [...b, file.name]);
      try {
        const doc = await uploadDocument(file);
        onAdd(doc);
        toast.success(`${file.name} has been read.`);
      } catch (e) {
        toast.error(e.message);
      } finally {
        setBusy((b) => b.filter((n) => n !== file.name));
      }
    }
  };

  return (
    <div className="stack">
      {/* ---- Drag-and-drop & file picker zone ---- */}
      <div
        className={`dropzone ${drag ? 'is-drag' : ''} ${disabled ? 'is-disabled' : ''}`}
        onDragOver={(e) => { e.preventDefault(); if (!disabled) setDrag(true); }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => { e.preventDefault(); setDrag(false); if (!disabled) handleFiles(e.dataTransfer.files); }}
      >
        <UploadCloud size={36} aria-hidden="true" />
        <p className="dropzone-title">{t('docs.drop')}</p>
        <p className="muted">{t('docs.hint')}</p>
        <button type="button" className="btn btn-primary btn-lg" disabled={disabled} onClick={() => inputRef.current?.click()}>
          {t('docs.choose')}
        </button>
        {/* Reset e.target.value after picking so re-selecting the same file still fires onChange */}
        <input ref={inputRef} type="file" hidden multiple accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={(e) => { handleFiles(e.target.files); e.target.value = ''; }} />
      </div>

      {/* ---- Active extraction progress rows ---- */}
      {busy.map((name) => (
        <div key={name} className="doc-row doc-busy" role="status">
          <Loader2 size={20} className="spin" aria-hidden="true" />
          <span>Reading {name} (text, medicines, test values)…</span>
        </div>
      ))}

      {/* ---- Uploaded & extracted documents list ---- */}
      {documents.map((d) => {
        const abnormal = d.labs?.filter((l) => l.flag !== 'normal').length ?? 0;
        return (
          <article key={d.id} className="doc-row">
            <FileText size={24} aria-hidden="true" />
            <div className="doc-main">
              <h4>{d.name}</h4>
              <p className="muted">{DOC_TYPES[d.type]} · {formatDate(d.date)} · {d.provider}</p>
              {/* Extracted clinical facts preview */}
              <ul className="doc-facts">
                {d.diagnoses?.length > 0 && <li>Diagnosis: {d.diagnoses.join(', ')}</li>}
                {d.medications?.length > 0 && <li>Medicines: {d.medications.map((m) => `${m.name} ${m.dose}`).join(', ')}</li>}
                {d.labs?.length > 0 && <li>{d.labs.length} test values{abnormal ? `, ${abnormal} out of range` : ''}</li>}
                {d.procedures?.length > 0 && <li>Procedures: {d.procedures.join(', ')}</li>}
              </ul>
              {d.demo && <p className="field-hint">Demo reading: values are sample data until the OCR backend is connected.</p>}
            </div>
            <button type="button" className="icon-btn" onClick={() => onRemove(d.id)} aria-label={`Remove ${d.name}`}><Trash2 size={18} /></button>
          </article>
        );
      })}
    </div>
  );
}
