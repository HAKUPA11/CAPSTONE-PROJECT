/**
 * routes/index.jsx - Central route configuration for MediKiosk.
 * Organizes routes by access level:
 * 1. Public marketing pages (/, /about)
 * 2. Auth pages (/login, /register, /forgot-password, /admin/login) guarded by PublicRoute
 * 3. Patient onboarding (/patient/language, /patient/consent) without consent requirement
 * 4. Patient visit pages (/patient/dashboard, intake, documents, etc.) requiring consent
 * 5. Doctor portal (/doctor/*) and Admin portal (/admin/*)
 */
import { Navigate, Route, Routes } from 'react-router-dom'; // Router primitives and fallback redirect
import PrivateRoute from './PrivateRoute'; // Role + session consent route guard
import PublicRoute from './PublicRoute'; // Redirects already-signed-in users away from login/register
import AuthLayout from '@/layouts/AuthLayout'; // Split brand layout or centered onboarding layout
import PatientLayout from '@/layouts/PatientLayout'; // Patient app shell (topbar + sidebar)
import DoctorLayout from '@/layouts/DoctorLayout'; // Doctor app shell (topbar + sidebar)
import Landing from '@/pages/public/Landing'; // Public landing page (/)
import About from '@/pages/public/About'; // Public about page (/about)
import Login from '@/pages/auth/Login'; // Shared login form (patient/doctor tabs or fixed admin role)
import Register from '@/pages/auth/Register'; // Patient self-registration form
import ForgotPassword from '@/pages/auth/ForgotPassword'; // 3-step OTP password reset flow
import Language from '@/pages/patient/Language'; // Patient step 1: language selection
import Consent from '@/pages/patient/Consent'; // Patient step 2: privacy & consent checkboxes
import PatientDashboard from '@/pages/patient/Dashboard'; // Patient home with visit progress & quick actions
import Intake from '@/pages/patient/Intake'; // Voice/touch symptom interview
import Documents from '@/pages/patient/Documents'; // Old prescription/lab report uploader
import Processing from '@/pages/patient/Processing'; // Simulated/backend AI summary generation progress screen
import Summary from '@/pages/patient/Summary'; // Patient review/edit & submit summary to doctor queue
import History from '@/pages/patient/History'; // Past consultations and records
import Profile from '@/pages/patient/Profile'; // Personal details and session consent toggles
import DoctorDashboard from '@/pages/doctor/Dashboard'; // Live OPD triage queue & stats
import PatientList from '@/pages/doctor/PatientList'; // Searchable/filterable full patient queue table
import PatientDetails from '@/pages/doctor/PatientDetails'; // Detailed pre-visit summary, documents, and labs
import Consultation from '@/pages/doctor/Consultation'; // Doctor edit/diagnosis/notes & completion screen
import AdminLayout from '@/layouts/AdminLayout'; // Admin app shell (topbar + sidebar)
import AdminDashboard from '@/pages/admin/Dashboard'; // Doctor account management table
import RegisterDoctor from '@/pages/admin/RegisterDoctor'; // Admin-only form to create doctor accounts
import { ROLES, ROUTES } from '@/utils/constants'; // Role names and canonical route paths

export default function AppRoutes() {
  return (
    <Routes>
      {/* ---- Public pages ---- */}
      <Route path={ROUTES.home} element={<Landing />} />
      <Route path={ROUTES.about} element={<About />} />

      {/* ---- Unauthenticated auth pages (redirect signed-in users to their home) ---- */}
      <Route element={<PublicRoute />}>
        <Route element={<AuthLayout />}>
          {/* Distinct keys ensure Login remounts cleanly when switching between /login and /admin/login */}
          <Route path={ROUTES.login} element={<Login key="login" />} />
          <Route path={ROUTES.register} element={<Register />} />
          <Route path={ROUTES.forgot} element={<ForgotPassword />} />
          <Route path={ROUTES.admin.login} element={<Login key="admin-login" fixedRole={ROLES.ADMIN} />} />
        </Route>
      </Route>

      {/* ---- Patient onboarding: language and consent come first ---- */}
      <Route element={<PrivateRoute role={ROLES.PATIENT} />}>
        <Route element={<AuthLayout centered />}>
          <Route path={ROUTES.patient.language} element={<Language />} />
          <Route path={ROUTES.patient.consent} element={<Consent />} />
        </Route>
      </Route>

      {/* ---- Patient visit workspace: requires signed-in patient + accepted terms ---- */}
      <Route element={<PrivateRoute role={ROLES.PATIENT} requireConsent />}>
        <Route element={<PatientLayout />}>
          <Route path={ROUTES.patient.dashboard} element={<PatientDashboard />} />
          <Route path={ROUTES.patient.intake} element={<Intake />} />
          <Route path={ROUTES.patient.documents} element={<Documents />} />
          <Route path={ROUTES.patient.processing} element={<Processing />} />
          <Route path={ROUTES.patient.summary} element={<Summary />} />
          <Route path={ROUTES.patient.history} element={<History />} />
          <Route path={ROUTES.patient.profile} element={<Profile />} />
        </Route>
      </Route>

      {/* ---- Doctor portal: triage queue and consultations ---- */}
      <Route element={<PrivateRoute role={ROLES.DOCTOR} />}>
        <Route element={<DoctorLayout />}>
          <Route path={ROUTES.doctor.dashboard} element={<DoctorDashboard />} />
          <Route path={ROUTES.doctor.patients} element={<PatientList />} />
          <Route path="/doctor/patients/:id" element={<PatientDetails />} />
          <Route path="/doctor/consultation/:id" element={<Consultation />} />
        </Route>
      </Route>

      {/* ---- Admin portal: the only place doctor accounts are created/managed ---- */}
      <Route element={<PrivateRoute role={ROLES.ADMIN} />}>
        <Route element={<AdminLayout />}>
          <Route path={ROUTES.admin.dashboard} element={<AdminDashboard />} />
          <Route path={ROUTES.admin.registerDoctor} element={<RegisterDoctor />} />
        </Route>
      </Route>

      {/* ---- Catch-all fallback for unknown URLs ---- */}
      <Route path="*" element={<Navigate to={ROUTES.home} replace />} />
    </Routes>
  );
}
