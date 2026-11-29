/**
 * Consultation.jsx - Doctor clinical sign-off workspace (`/doctor/consultation/:id`).
 * Allows the doctor to edit the AI-generated history draft, tick mandatory clinical verification items,
 * enter diagnosis & prescription notes, save drafts, and finalize + push to HIS/ABHA.
 */
import { useEffect, useState } from 'react'; // Consultation form & modal state
import { Link, useNavigate, useParams } from 'react-router-dom'; // Route params & redirect
import { ArrowLeft, CheckCheck, CloudUpload, Pencil } from 'lucide-react'; // Action icons
import Button from '@/components/common/Button';
import Loader from '@/components/common/Loader';
import Modal from '@/components/common/Modal';
import Card from '@/components/ui/Card';
import Input from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import EditableSummary from '@/components/features/EditableSummary';
import RedFlagAlert from '@/components/features/RedFlagAlert';
import SummaryViewer from '@/components/features/SummaryViewer';
import useApi from '@/hooks/useApi';
import { getPatient, saveConsultation } from '@/services/doctorService'; // Persistence API
import { ROUTES } from '@/utils/constants';

// Mandatory verification items the doctor must confirm before completing & sharing
const CHECKLIST = [
  'Chief complaint and duration confirmed with the patient',
  'Medicines and allergies verified',
  'Out-of-range results reviewed',
  'Red flags reviewed (if any)',
];

export default function Consultation() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { data: p, loading, error, run, setData } = useApi(getPatient);
  const [editing, setEditing] = useState(false); // Toggles summary edit mode
  const [checked, setChecked] = useState([]); // Checked verification indices
  const [notes, setNotes] = useState(''); // Clinical examination & prescription notes
  const [diagnosis, setDiagnosis] = useState(''); // Doctor's confirmed diagnosis
  const [saving, setSaving] = useState(false); // Save/complete spinner state
  const [confirmOpen, setConfirmOpen] = useState(false); // Share confirmation modal

  // Fetch patient data and prefill any previously saved draft notes/diagnosis
  useEffect(() => {
    run(id).then((rec) => { setNotes(rec.notes ?? ''); setDiagnosis(rec.diagnosis ?? ''); }).catch(() => {});
  }, [run, id]);

  if (loading) return <Loader label="Opening consultation…" />;
  if (error) return <div className="stack"><div className="alert alert-danger">{error}</div><Link to={ROUTES.doctor.dashboard} className="link">Back to queue</Link></div>;
  if (!p) return null;

  const done = p.status === 'completed'; // Locks editing once consultation is finalized
  const toggle = (i) => setChecked((c) => (c.includes(i) ? c.filter((x) => x !== i) : [...c, i]));

  // Shared persistence helper for saving summary edits, draft notes, or final completion
  const save = async (changes, message) => {
    setSaving(true);
    try { setData(await saveConsultation(p.id, changes)); toast.success(message); return true; } catch (e) { toast.error(e.message); return false; } finally { setSaving(false); }
  };

  // Finalize consultation, mark completed, and return to the OPD queue
  const complete = async () => {
    // saves the doctor-approved summary, pushes it to the HIS and ABHA record, and closes the visit
    const ok = await save({ status: 'completed', notes, diagnosis, pushed: true }, 'Consultation saved and shared with the hospital record and ABHA.');
    setConfirmOpen(false);
    if (ok) navigate(ROUTES.doctor.dashboard);
  };

  return (
    <div className="stack-lg">
      <Link to={ROUTES.doctor.patient(p.id)} className="back-link"><ArrowLeft size={16} aria-hidden="true" /> Patient details</Link>
      <header>
        <h1 className="h-xl">Consultation: {p.name}</h1>
        <p className="muted">{p.age} yrs · {p.gender} · Token {p.token}</p>
      </header>
      <RedFlagAlert flags={p.redFlags} />

      <div className="two-col">
        {/* Left column: editable/viewable patient history summary */}
        <Card title="Confirm the history" action={!editing && !done && <Button variant="outline" size="sm" icon={Pencil} onClick={() => setEditing(true)}>Edit</Button>}>
          {editing ? (
            <EditableSummary
              summary={p.summary} saving={saving} onCancel={() => setEditing(false)} saveLabel="Save summary"
              onSave={async (draft) => { if (await save({ summary: { ...p.summary, ...draft } }, 'Summary updated.')) setEditing(false); }}
            />
          ) : (
            <SummaryViewer summary={{ ...p.summary, interactions: p.interactions, abnormalLabs: p.abnormalLabs }} showFlags={false} />
          )}
        </Card>

        {/* Right column: clinical sign-off checklist + diagnosis/notes form */}
        <div className="stack-lg">
          <Card title="Before you continue">
            <div className="consent-list">
              {CHECKLIST.map((c, i) => (
                <button key={c} type="button" role="checkbox" aria-checked={checked.includes(i)} className={`consent-item consent-sm ${checked.includes(i) ? 'is-on' : ''}`} onClick={() => toggle(i)}>
                  <span className="consent-box" aria-hidden="true">{checked.includes(i) && <CheckCheck size={16} />}</span>
                  <span>{c}</span>
                </button>
              ))}
            </div>
          </Card>
          <Card title="Your notes">
            <div className="stack">
              <Input label="Diagnosis" value={diagnosis} disabled={done} onChange={(e) => setDiagnosis(e.target.value)} />
              <Input as="textarea" rows={5} label="Examination, advice and prescription notes" value={notes} disabled={done} onChange={(e) => setNotes(e.target.value)} />
              {!done && (
                <div className="row">
                  <Button variant="outline" loading={saving} onClick={() => save({ notes, diagnosis }, 'Draft saved.')}>Save draft</Button>
                  <Button icon={CloudUpload} onClick={() => setConfirmOpen(true)} disabled={checked.length < CHECKLIST.length || editing}>Save and share</Button>
                </div>
              )}
              {done && <div className="alert alert-ok">Completed and shared. Nothing more to do for this patient.</div>}
              {!done && checked.length < CHECKLIST.length && <p className="field-hint">Tick every item above to enable sharing.</p>}
            </div>
          </Card>
        </div>
      </div>

      {/* Confirmation dialog before pushing record to HIS & ABHA */}
      <Modal open={confirmOpen} title="Share this consultation?" onClose={() => setConfirmOpen(false)}
        footer={<><Button variant="outline" onClick={() => setConfirmOpen(false)}>Cancel</Button><Button loading={saving} onClick={complete}>Confirm and share</Button></>}>
        <p>The confirmed history and your notes will be pushed to the hospital information system and linked to {p.name}’s ABHA record{p.abha ? ` (${p.abha})` : ''}.</p>
        {!p.abha && <div className="alert alert-warn">This patient has no ABHA ID linked. The record will stay in the hospital system only.</div>}
      </Modal>
    </div>
  );
}
