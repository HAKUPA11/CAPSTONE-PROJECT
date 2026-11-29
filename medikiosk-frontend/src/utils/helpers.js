/**
 * helpers.js - Small pure utility functions used across components and services.
 * Covers class-name joining, IDs, async delays, safe browser storage wrappers,
 * date/wait-time formatting, age calculation, ABHA formatting, and lab flag helpers.
 */

// Join truthy CSS class names into a single space-separated string
export const cn = (...c) => c.filter(Boolean).join(' ');
// Generate a short prefixed random ID (e.g. 'p_k9x2a1b') for mock records
export const uid = (p = 'id') => `${p}_${Math.random().toString(36).slice(2, 9)}`;
// Promise-based delay used to simulate network/AI latency in mock services
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---- Safe browser storage factory (wraps localStorage or sessionStorage) ----
const makeStore = (area) => ({
  // Read and JSON-parse a key; return fallback if missing or corrupted
  get(key, fallback = null) {
    try {
      const raw = window[area].getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  },
  // JSON-stringify and save a value, then broadcast an in-tab custom storage event
  set(key, value) {
    try {
      window[area].setItem(key, JSON.stringify(value));
      // the native "storage" event only fires in OTHER tabs; this lets same-tab listeners react too
      window.dispatchEvent(new Event('mk-storage'));
    } catch { /* storage full or blocked */ }
  },
  // Remove a key and notify same-tab listeners
  remove(key) {
    try { window[area].removeItem(key); window.dispatchEvent(new Event('mk-storage')); } catch { /* ignore */ }
  },
});
// Persistent across tabs/restarts (users, session, queue, language, theme, drafts)
export const storage = makeStore('localStorage');
// Cleared when tab closes (session consent)
export const session = makeStore('sessionStorage');

// ---- Date & time formatting ----
// Format ISO date as e.g. "12 Apr 2026" (Indian locale)
export const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

// Format ISO timestamp with date and 12-hour time
export const formatDateTime = (d) =>
  d ? new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '—';

// Compute whole non-negative minutes elapsed since an ISO timestamp
export const minutesSince = (ts) => Math.max(0, Math.round((Date.now() - new Date(ts).getTime()) / 60000));

// Human-friendly wait duration label for the doctor queue
export const waitLabel = (ts) => {
  const m = minutesSince(ts);
  if (m < 1) return 'Just now';
  if (m < 60) return `${m} min`;
  return `${Math.floor(m / 60)} h ${m % 60} min`;
};

// ---- Patient & clinical data helpers ----
// Calculate age in completed years from a YYYY-MM-DD date of birth
export const calcAge = (dob) => {
  if (!dob) return null;
  const b = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - b.getFullYear();
  const m = now.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < b.getDate())) age -= 1; // Subtract 1 if birthday hasn't occurred this year
  return age;
};

// Extract up to 2 uppercase initials (stripping "Dr." prefix) for avatar circles
export const initials = (name = '') =>
  name.replace(/^Dr\.?\s+/i, '').split(' ').filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

// Strip all non-numeric characters (used for phones and 14-digit ABHA IDs)
export const digitsOnly = (s = '') => s.replace(/\D/g, '');

// Format a 14-digit ABHA number with dashes: XX-XXXX-XXXX-XXXX
export const formatAbha = (s = '') => {
  const d = digitsOnly(s).slice(0, 14);
  return [d.slice(0, 2), d.slice(2, 6), d.slice(6, 10), d.slice(10, 14)].filter(Boolean).join('-');
};

// Construct a lab result object and auto-flag low/normal/high against reference bounds
export const makeLab = (name, value, unit, low, high) => ({
  name, value, unit, low, high,
  flag: value < low ? 'low' : value > high ? 'high' : 'normal',
});

// Return a YYYY-MM-DD date string `n` days in the past (used for demo seed data)
export const daysAgo = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
