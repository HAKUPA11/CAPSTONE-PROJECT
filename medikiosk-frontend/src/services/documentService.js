/**
 * documentService.js - Client-side validation, OCR extraction dispatch, and chronological sorting.
 * Real endpoint: POST /documents/extract (multipart) -> structured entities
 */
import { extractDocument } from './aiService'; // Performs mock or backend OCR + entity extraction
import { ACCEPTED_FILE_TYPES, MAX_FILE_MB } from '@/utils/constants'; // Allowed MIME types and 10 MB limit

// Validate file type (PDF/JPG/PNG) and file size before uploading
export function validateFile(file) {
  if (!ACCEPTED_FILE_TYPES.includes(file.type)) return `${file.name}: only PDF, JPG or PNG files are accepted.`;
  if (file.size > MAX_FILE_MB * 1024 * 1024) return `${file.name}: the file is larger than ${MAX_FILE_MB} MB.`;
  return null;
}

// Validate a file and pass it to aiService.extractDocument for OCR & clinical extraction
export async function uploadDocument(file) {
  const problem = validateFile(file);
  if (problem) throw new Error(problem);
  return extractDocument(file); // OCR + entity extraction
}

// Sort medical records newest first; used by Timeline views
export const sortByDate = (docs = []) => [...docs].sort((a, b) => new Date(b.date) - new Date(a.date));
