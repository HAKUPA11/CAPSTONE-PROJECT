/**
 * authService.js - Authentication, profile updates, password reset, and admin doctor management.
 * Mock auth. Real endpoints: POST /auth/login, /auth/register, /auth/otp, /auth/reset, PATCH /users/:id
 */
import api, { run } from './api'; // Axios client + mock/real switcher
import { SEED_USERS } from './mockData'; // Default demo patient, doctor, and admin accounts
import { STORAGE_KEYS } from '@/utils/constants'; // localStorage key constants
import { digitsOnly, sleep, storage, uid } from '@/utils/helpers'; // Helpers for normalization, delays, IDs, storage

// ---- Local user store helpers (mock mode only) ----
// Load users from localStorage, seeding/merging any new SEED_USERS entries if missing
const getUsers = () => {
  const saved = storage.get(STORAGE_KEYS.users);
  if (!saved) {
    storage.set(STORAGE_KEYS.users, SEED_USERS);
    return SEED_USERS;
  }
  // add demo accounts introduced in later versions (e.g. the admin) to older saved data
  const missing = SEED_USERS.filter((s) => !saved.some((u) => u.id === s.id));
  if (!missing.length) return saved;
  const merged = [...saved, ...missing];
  storage.set(STORAGE_KEYS.users, merged);
  return merged;
};
// Remove password before storing or returning user objects to UI components
const strip = ({ password, ...safe }) => safe; // eslint-disable-line no-unused-vars
// Persist { user, token } session into localStorage
const saveSession = (user) => {
  const s = { user: strip(user), token: `mock.${uid('jwt')}` };
  storage.set(STORAGE_KEYS.session, s);
  return s;
};

// ---- Session accessors ----
export const getSession = () => storage.get(STORAGE_KEYS.session);
export const logout = () => storage.remove(STORAGE_KEYS.session);

// ---- Login, Registration, Profile, and Password Reset ----
// Authenticate by email (doctor/admin) or phone/ABHA (patient) + exact password
export const login = ({ identifier, password, role }) =>
  run(
    async () => {
      await sleep(500);
      const id = identifier.trim().toLowerCase();
      const digits = digitsOnly(id);
      const user = getUsers().find(
        (u) =>
          u.role === role &&
          (u.email?.toLowerCase() === id ||
            (digits !== '' && (u.phone === digits || (u.abha && digitsOnly(u.abha) === digits))))
      );
      if (!user || user.password !== password) throw new Error('Incorrect ID or password. Please check and try again.');
      if (user.active === false) throw new Error('This account has been deactivated. Please contact the hospital administrator.');
      return saveSession(user);
    },
    async () => {
      const { data } = await api.post('/auth/login', { identifier, password, role });
      storage.set(STORAGE_KEYS.session, data);
      return data;
    }
  );

// Register a new patient account (doctors cannot self-register) and start a session
export const register = (values) =>
  run(
    async () => {
      await sleep(600);
      const users = getUsers();
      const phone = digitsOnly(values.phone);
      if (users.some((u) => u.phone === phone)) throw new Error('This mobile number is already registered. Please log in.');
      const user = {
        id: uid('p'), role: 'patient', name: values.name.trim(), phone, abha: values.abha ?? '', password: values.password,
        dob: values.dob, gender: values.gender, bloodGroup: '', address: '', emergencyPhone: '',
      };
      storage.set(STORAGE_KEYS.users, [...users, user]);
      return saveSession(user);
    },
    async () => {
      const { data } = await api.post('/auth/register', values);
      storage.set(STORAGE_KEYS.session, data);
      return data;
    }
  );

// Update user profile fields in storage and refresh the active session snapshot
export const updateProfile = (id, patch) =>
  run(
    async () => {
      await sleep(300);
      const users = getUsers().map((u) => (u.id === id ? { ...u, ...patch } : u));
      storage.set(STORAGE_KEYS.users, users);
      const updated = users.find((u) => u.id === id);
      storage.set(STORAGE_KEYS.session, { ...getSession(), user: strip(updated) });
      return strip(updated);
    },
    async () => {
      const { data } = await api.patch(`/users/${id}`, patch);
      return data;
    }
  );

// Password reset step 1: verify account exists and trigger OTP (demo OTP is always 123456)
export const requestOtp = (identifier) =>
  run(
    async () => {
      await sleep(500);
      const id = identifier.trim().toLowerCase();
      const found = getUsers().find((u) => u.email?.toLowerCase() === id || u.phone === digitsOnly(id));
      if (!found) throw new Error('We could not find an account with that number or email.');
      return { sent: true, hint: 'Demo OTP: 123456' };
    },
    async () => (await api.post('/auth/otp', { identifier })).data
  );

// Password reset step 2: validate OTP and save the new password
export const resetPassword = ({ identifier, otp, password }) =>
  run(
    async () => {
      await sleep(500);
      if (otp !== '123456') throw new Error('That code is not correct. Please try again.');
      const id = identifier.trim().toLowerCase();
      const users = getUsers().map((u) =>
        u.email?.toLowerCase() === id || u.phone === digitsOnly(id) ? { ...u, password } : u
      );
      storage.set(STORAGE_KEYS.users, users);
      return { ok: true };
    },
    async () => (await api.post('/auth/reset', { identifier, otp, password })).data
  );

/* ---------------- Admin only: doctor accounts ----------------
 * Doctors can NOT self-register. Only a signed-in administrator can create them.
 * Real endpoints: GET/POST /admin/doctors, PATCH /admin/doctors/:id, POST /admin/doctors/:id/reset-password
 * IMPORTANT: the backend must check the admin role on every one of these calls. Hiding the page here is not security. */
const requireAdmin = () => {
  if (getSession()?.user?.role !== 'admin') throw new Error('Only an administrator can manage doctor accounts.');
};
// Generate a random temporary password like "Mk@a1b2c345"
const tempPassword = () => `Mk@${Math.random().toString(36).slice(2, 8)}${Math.floor(10 + Math.random() * 89)}`;

// Fetch all doctor accounts for the admin table
export const listDoctors = () =>
  run(
    async () => { requireAdmin(); await sleep(250); return getUsers().filter((u) => u.role === 'doctor').map(strip); },
    async () => (await api.get('/admin/doctors')).data
  );

// Create a new doctor account and return the one-time temporary password
export const createDoctor = (values) =>
  run(
    async () => {
      requireAdmin();
      await sleep(600);
      const users = getUsers();
      const email = values.email.trim().toLowerCase();
      if (users.some((u) => u.email?.toLowerCase() === email)) throw new Error('A doctor with this email already exists.');
      if (users.some((u) => u.registrationNo && u.registrationNo.toLowerCase() === values.registrationNo.trim().toLowerCase()))
        throw new Error('This registration number is already in use.');
      const password = tempPassword();
      const doctor = {
        id: uid('d'), role: 'doctor', name: values.name.trim().startsWith('Dr') ? values.name.trim() : `Dr. ${values.name.trim()}`,
        email, phone: digitsOnly(values.phone), department: values.department, registrationNo: values.registrationNo.trim(),
        password, active: true, createdAt: new Date().toISOString(), createdBy: getSession().user.id,
      };
      storage.set(STORAGE_KEYS.users, [...users, doctor]);
      return { doctor: strip(doctor), tempPassword: password };
    },
    async () => (await api.post('/admin/doctors', values)).data
  );

// Activate or deactivate a doctor account without deleting historical records
export const setDoctorActive = (id, active) =>
  run(
    async () => {
      requireAdmin();
      await sleep(250);
      storage.set(STORAGE_KEYS.users, getUsers().map((u) => (u.id === id && u.role === 'doctor' ? { ...u, active } : u)));
      return { ok: true };
    },
    async () => (await api.patch(`/admin/doctors/${id}`, { active })).data
  );

// Generate and assign a fresh temporary password for an existing doctor
export const resetDoctorPassword = (id) =>
  run(
    async () => {
      requireAdmin();
      await sleep(300);
      const password = tempPassword();
      storage.set(STORAGE_KEYS.users, getUsers().map((u) => (u.id === id && u.role === 'doctor' ? { ...u, password } : u)));
      return { tempPassword: password };
    },
    async () => (await api.post(`/admin/doctors/${id}/reset-password`)).data
  );
