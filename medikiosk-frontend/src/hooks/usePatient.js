/**
 * usePatient.js - Manages the signed-in patient's local visit draft state.
 * Reads/writes answers, uploaded documents, summary, and queue token to localStorage per user ID.
 */
import { useCallback, useState } from 'react'; // React hooks
import useAuth from './useAuth'; // Provides current patient's `user.id`
import * as patientService from '@/services/patientService'; // Draft storage helpers

/**
 * The patient's in-progress visit (answers, uploaded documents, summary, token).
 * It is a client-side draft, so reads and writes are synchronous.
 * Submitting to the hospital goes through patientService.submitSummary (async, API-ready).
 */
export default function usePatient() {
  const { user } = useAuth(); // Current logged-in patient
  // Load initial draft synchronously from localStorage for this patient
  const [state, setState] = useState(() => patientService.getDraft(user.id));

  // Merge a partial object or updater function into the persisted draft and React state
  const update = useCallback(
    (patch) => setState(patientService.patchDraft(user.id, patch)),
    [user.id]
  );
  // Reload draft from localStorage (e.g. after external updates)
  const refresh = useCallback(() => setState(patientService.getDraft(user.id)), [user.id]);

  return { state, update, refresh };
}
