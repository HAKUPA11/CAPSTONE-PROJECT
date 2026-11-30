/**
 * validation.js - Client-side form validation rules returning field-keyed error maps.
 * Empty returned object `{}` means the form is valid; keys match input field names.
 */
import { digitsOnly } from './helpers'; // Strip formatting characters before length/regex checks

// ---- Primitive format validators ----
// Indian 10-digit mobile number starting with 6-9.
// Strips common +91 / 91 country code prefix first so users can enter with or without it.
export const isPhone = (v = '') => {
  let d = digitsOnly(v);
  // If user typed +91XXXXXXXXXX or 91XXXXXXXXXX (12 or 13 digits starting with 91), strip the prefix
  if ((d.length === 12 || d.length === 13) && d.startsWith('91')) d = d.slice(2);
  return /^[6-9]\d{9}$/.test(d);
};

// ABHA ID consists of exactly 14 digits (ignoring dashes)
export const isAbha = (v = '') => digitsOnly(v).length === 14;
// Basic non-whitespace email pattern
export const isEmail = (v = '') => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

// ---- Login form validation (patient uses phone/ABHA; doctor & admin use work email) ----
export function validateLogin({ identifier, password }, role) {
  const e = {};
  if (!identifier?.trim()) e.identifier = role !== 'patient' ? 'Enter your work email.' : 'Enter your phone number or ABHA ID.';
  else if (role !== 'patient' && !isEmail(identifier)) e.identifier = 'Enter a valid email address.';
  else if (role === 'patient' && !isPhone(identifier) && !isAbha(identifier))
    e.identifier = 'Enter a 10-digit Indian mobile number (starting with 6-9) or a 14-digit ABHA ID.';
  if (!password) e.password = 'Enter your password.';
  return e;
}

// ---- Patient self-registration validation ----
export function validateRegister(v) {
  const e = {};
  if (!v.name?.trim() || v.name.trim().length < 2) e.name = 'Enter your full name.';
  if (!isPhone(v.phone)) e.phone = 'Enter a valid 10-digit Indian mobile number (must start with 6, 7, 8, or 9).';
  if (!v.dob) e.dob = 'Select your date of birth.';
  else if (new Date(v.dob) > new Date()) e.dob = 'Date of birth cannot be in the future.';
  if (!v.gender) e.gender = 'Select one option.';
  if (v.abha && !isAbha(v.abha)) e.abha = 'ABHA ID must have 14 digits.'; // Optional, but validated if entered
  if (!v.password || v.password.length < 6) e.password = 'Use at least 6 characters.';
  if (v.confirm !== v.password) e.confirm = 'Passwords do not match.';
  return e;
}

// ---- Patient profile edit validation ----
export function validateProfile(v) {
  const e = {};
  if (!v.name?.trim()) e.name = 'Name is required.';
  if (!isPhone(v.phone)) e.phone = 'Enter a valid 10-digit Indian mobile number (must start with 6, 7, 8, or 9).';
  if (v.abha && !isAbha(v.abha)) e.abha = 'ABHA ID must have 14 digits.';
  if (v.emergencyPhone && !isPhone(v.emergencyPhone)) e.emergencyPhone = 'Enter a valid 10-digit number.';
  return e;
}

// ---- Forgot-password step 2 validation ----
export function validatePasswordReset({ password, confirm }) {
  const e = {};
  if (!password || password.length < 6) e.password = 'Use at least 6 characters.';
  if (confirm !== password) e.confirm = 'Passwords do not match.';
  return e;
}

// ---- Admin doctor-creation form validation ----
export function validateDoctor(v) {
  const e = {};
  if (!v.name?.trim() || v.name.trim().length < 3) e.name = 'Enter the doctor’s full name.';
  if (!isEmail(v.email)) e.email = 'Enter a valid work email.';
  if (!isPhone(v.phone)) e.phone = 'Enter a valid 10-digit Indian mobile number (must start with 6, 7, 8, or 9).';
  if (!v.department) e.department = 'Select a department.';
  if (!v.registrationNo?.trim()) e.registrationNo = 'Enter the medical council registration number.';
  return e;
}
