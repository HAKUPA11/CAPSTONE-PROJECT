/**
 * patientService.js - Patient visit draft storage, queue submission, and past visit history.
 * Real endpoints: GET/PUT /patients/:id/profile, POST /patients/:id/submit, GET /patients/:id/history
 */
import api, { run } from './api'; // Axios instance + mock/real switch
import { SEED_HISTORY, buildSeedQueue } from './mockData'; // Demo history & pre-populated OPD queue
import { PRIORITY_ORDER, STORAGE_KEYS } from '@/utils/constants'; // Priority rank + storage keys
import { calcAge, sleep, storage, uid } from '@/utils/helpers'; // Age calculation, delay, localStorage, IDs

/* ---- Client-side draft of the visit in progress (answers, uploads, summary) ---- */
const EMPTY = { answers: {}, order: [], ayush: false, documents: [], summary: null, submission: null };

// Read the patient's current in-progress draft merged with EMPTY defaults
export const getDraft = (userId) => ({ ...EMPTY, ...storage.get(STORAGE_KEYS.patientState(userId), {}) });
// patch can be an object, or a function (current) => object, so concurrent updates never overwrite each other
export const patchDraft = (userId, patch) => {
  const current = getDraft(userId);
  const next = { ...current, ...(typeof patch === 'function' ? patch(current) : patch) };
  storage.set(STORAGE_KEYS.patientState(userId), next);
  return next;
};
// Wipe the patient's local visit draft completely
export const clearDraft = (userId) => storage.remove(STORAGE_KEYS.patientState(userId));

/* ---- Shared OPD queue (the doctor reads the same store in the mock) ---- */
// Read queue from localStorage, seeding demo patients on first run
export const readQueue = () => {
  const q = storage.get(STORAGE_KEYS.queue);
  if (q) return q;
  const seeded = buildSeedQueue();
  storage.set(STORAGE_KEYS.queue, seeded);
  return seeded;
};
// Persist updated queue list back to localStorage (triggers mk-storage for live UI refresh)
export const writeQueue = (q) => storage.set(STORAGE_KEYS.queue, q);

/** Send the confirmed summary to the hospital. Draft answers are cleared afterwards. */
export const submitSummary = (user, draft) =>
  run(
    async () => {
      await sleep(900);
      // Replace any previous waiting entry from this same patient so they don't appear twice
      const queue = readQueue().filter((r) => !(r.userId === user.id && r.status === 'waiting'));
      const flags = draft.summary?.redFlags ?? [];
      const emergency = flags.length > 0; // Red flags automatically elevate triage to emergency
      const number = 100 + queue.length + 1;
      const record = {
        id: uid('q'), userId: user.id, name: user.name, age: calcAge(user.dob) ?? '—', gender: user.gender ?? '—',
        abha: user.abha ?? '', department: draft.ayush ? 'Kayachikitsa (AYUSH)' : 'General Medicine',
        token: `${emergency ? 'E' : 'A'}-${number}`, priority: emergency ? 'emergency' : 'routine', status: 'waiting',
        createdAt: new Date().toISOString(), redFlags: flags, summary: draft.summary, documents: draft.documents,
        abnormalLabs: draft.summary?.abnormalLabs ?? [], interactions: draft.summary?.interactions ?? [],
      };
      // Insert new patient sorted by urgency and clear draft answers while storing the queue token
      writeQueue([...queue, record].sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]));
      patchDraft(user.id, { answers: {}, order: [], submission: { id: record.id, token: record.token, at: record.createdAt } });
      return record;
    },
    async () => {
      const { data } = await api.post(`/patients/${user.id}/submit`, draft);
      patchDraft(user.id, { answers: {}, order: [], submission: data });
      return data;
    }
  );

// Fetch patient's past visits (merges completed queue consultations + historical records, newest first)
export const getHistory = (userId) =>
  run(
    async () => {
      await sleep(300);
      const key = STORAGE_KEYS.history(userId);
      if (userId === 'p_demo' && !storage.get(key)) storage.set(key, SEED_HISTORY);
      const past = storage.get(key, []);
      const done = readQueue()
        .filter((r) => r.userId === userId && r.status === 'completed')
        .map((r) => ({
          id: r.id, date: r.completedAt ?? r.createdAt, title: r.department, doctor: r.doctorName ?? 'Consulting doctor',
          diagnosis: r.diagnosis || r.summary?.chiefComplaint, notes: r.notes || 'Consultation completed.',
        }));
      return [...done, ...past].sort((a, b) => new Date(b.date) - new Date(a.date));
    },
    async () => (await api.get(`/patients/${userId}/history`)).data
  );
