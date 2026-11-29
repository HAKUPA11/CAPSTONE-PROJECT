/**
 * doctorService.js - OPD queue queries and consultation updates for doctors.
 * Real endpoints: GET /doctor/queue, GET /doctor/patients/:id, PATCH /doctor/patients/:id
 */
import api, { run } from './api'; // HTTP client + mock/real switcher
import { readQueue, writeQueue } from './patientService'; // Shared localStorage queue store
import { PRIORITY_ORDER } from '@/utils/constants'; // Emergency -> High -> Routine sort weights
import { minutesSince, sleep } from '@/utils/helpers'; // Wait time calculation and mock delay

// ---- Queue sorting helper ----
// Active patients come before completed ones, sorted by urgency then arrival time (oldest first)
const sortQueue = (q) =>
  [...q].sort((a, b) => {
    if ((a.status === 'completed') !== (b.status === 'completed')) return a.status === 'completed' ? 1 : -1;
    return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority] || new Date(a.createdAt) - new Date(b.createdAt);
  });

// Fetch and sort all patients in the OPD queue
export const getQueue = () =>
  run(async () => { await sleep(250); return sortQueue(readQueue()); }, async () => (await api.get('/doctor/queue')).data);

// Fetch a single patient's queue entry, clinical summary, and uploaded documents
export const getPatient = (id) =>
  run(
    async () => {
      await sleep(200);
      const found = readQueue().find((r) => r.id === id);
      if (!found) throw new Error('This patient was not found. They may have been removed from the queue.');
      return found;
    },
    async () => (await api.get(`/doctor/patients/${id}`)).data
  );

// Internal helper to update one queue record in localStorage and return the updated item
const patch = (id, changes) => {
  const q = readQueue().map((r) => (r.id === id ? { ...r, ...changes } : r));
  writeQueue(q);
  return q.find((r) => r.id === id);
};

// Mark a patient as currently in consultation with the signed-in doctor
export const startConsultation = (id, doctor) =>
  run(async () => patch(id, { status: 'in-consultation', doctorName: doctor?.name }), async () => (await api.patch(`/doctor/patients/${id}`, { status: 'in-consultation' })).data);

/** Save the edited summary and notes. Pass { status: 'completed' } to finish. */
export const saveConsultation = (id, changes) =>
  run(
    async () => {
      await sleep(500);
      return patch(id, {
        ...changes,
        ...(changes.status === 'completed' ? { completedAt: new Date().toISOString() } : {}),
        ...(changes.pushed ? { pushedAt: new Date().toISOString() } : {}),
      });
    },
    async () => (await api.patch(`/doctor/patients/${id}`, changes)).data
  );

// Compute dashboard KPI counters (waiting count, red flags, completed today, average wait minutes)
export const computeStats = (queue) => {
  const waiting = queue.filter((r) => r.status !== 'completed');
  const waits = waiting.map((r) => minutesSince(r.createdAt));
  return {
    waiting: waiting.length,
    redFlags: waiting.filter((r) => r.redFlags?.length).length,
    completed: queue.length - waiting.length,
    avgWait: waits.length ? Math.round(waits.reduce((a, b) => a + b, 0) / waits.length) : 0,
  };
};
