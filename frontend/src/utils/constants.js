/**
 * constants.js - Application-wide static constants and configuration enums.
 * Centralizes roles, routes, departments, languages, storage keys, summary sections,
 * upload limits, and red-flag keywords so changes propagate across all modules.
 */

// User role identifiers used in auth, route guards, and conditional UI
export const ROLES = { PATIENT: 'patient', DOCTOR: 'doctor', ADMIN: 'admin' };

// OPD hospital departments available when registering a doctor
export const DEPARTMENTS = [
  'General Medicine', 'Kayachikitsa (Ayurveda)', 'Panchakarma', 'Shalya Tantra (Surgery)', 'Shalakya Tantra (ENT and Eye)',
  'Prasuti and Stri Roga (Gynaecology)', 'Kaumarbhritya (Paediatrics)', 'Cardiology', 'Orthopaedics', 'Dermatology',
];

// All 28 Indian states + 8 UTs for state-based queue routing (patient → doctor matching)
export const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand',
  'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab',
  'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  // Union Territories
  'Andaman and Nicobar Islands', 'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi', 'Jammu and Kashmir', 'Ladakh', 'Lakshadweep', 'Puducherry',
];

// Canonical URL paths for every route in the app (functions build parameterized URLs)
export const ROUTES = {
  home: '/',
  about: '/about',
  login: '/login',
  register: '/register',
  forgot: '/forgot-password',
  patient: {
    language: '/patient/language',
    consent: '/patient/consent',
    dashboard: '/patient/dashboard',
    intake: '/patient/intake',
    documents: '/patient/documents',
    processing: '/patient/processing',
    summary: '/patient/summary',
    history: '/patient/history',
    profile: '/patient/profile',
  },
  admin: {
    login: '/admin/login',
    dashboard: '/admin/dashboard',
    registerDoctor: '/admin/doctors/new',
  },
  doctor: {
    dashboard: '/doctor/dashboard',
    patients: '/doctor/patients',
    patient: (id) => `/doctor/patients/${id}`,
    consultation: (id) => `/doctor/consultation/${id}`,
  },
};

// Supported UI languages; `speech` is the BCP-47 tag used by the Web Speech API.
export const LANGUAGES = [
  { code: 'en', name: 'English', native: 'English', speech: 'en-IN' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी', speech: 'hi-IN' },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', speech: 'pa-IN' },
];

// Triage priority levels and numeric sort rank (lower = higher urgency in doctor queue)
export const PRIORITY = { EMERGENCY: 'emergency', HIGH: 'high', ROUTINE: 'routine' };
export const PRIORITY_ORDER = { emergency: 0, high: 1, routine: 2 };

// Patient visit status lifecycle in the OPD queue
export const STATUS = { WAITING: 'waiting', IN_CONSULTATION: 'in-consultation', COMPLETED: 'completed' };

// Browser localStorage / sessionStorage keys (namespaced with `mk_`)
export const STORAGE_KEYS = {
  users: 'mk_users', // All registered/seed user records (mock mode)
  session: 'mk_session', // Active logged-in user + JWT token
  queue: 'mk_queue', // Shared OPD patient queue (mock mode)
  theme: 'mk_theme', // Light/dark, large text, high contrast prefs
  lang: 'mk_lang', // Selected UI language code
  consent: 'mk_consent', // Session-scoped patient consent toggles
  patientState: (id) => `mk_patient_${id}`, // Per-patient intake draft + uploads
  history: (id) => `mk_history_${id}`, // Per-patient past OPD history
};

// Ordered clinical sections shown in both Patient Summary and Doctor Consultation views
export const SUMMARY_SECTIONS = [
  { key: 'chiefComplaint', label: 'Chief complaint' },
  { key: 'hpi', label: 'History of present illness' },
  { key: 'pastHistory', label: 'Past medical and surgical history' },
  { key: 'drugAllergy', label: 'Drug and allergy history' },
  { key: 'family', label: 'Family history' },
  { key: 'personal', label: 'Personal history' },
  { key: 'ros', label: 'Review of systems' },
  { key: 'investigations', label: 'Prior investigations' },
  { key: 'ayush', label: 'Ayurvedic assessment (Dashavidha Pariksha)' },
];

// Document uploader labels, MIME whitelist, and per-file size cap
export const DOC_TYPES = { prescription: 'Prescription', lab: 'Lab report', discharge: 'Discharge summary' };
export const ACCEPTED_FILE_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
export const MAX_FILE_MB = 10;

// Free-text red-flag phrases (English, Hindi, Punjabi). Structured rules live in aiService.
export const RED_FLAG_TERMS = [
  'chest pain', 'cannot breathe', "can't breathe", 'unconscious', 'fainted', 'seizure',
  'suicid', 'heavy bleeding', 'vomiting blood', 'सीने में दर्द', 'साँस नहीं', 'बेहोश',
  'ਛਾਤੀ ਵਿੱਚ ਦਰਦ', 'ਸਾਹ ਨਹੀਂ', 'ਬੇਹੋਸ਼',
];

// National emergency helpline shown in header/sidebar SOS links
export const EMERGENCY_NUMBER = '112';
