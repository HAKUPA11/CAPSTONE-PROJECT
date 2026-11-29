/**
 * About.jsx - Public project background and architecture overview page (`/about`).
 * Explains outpatient bottlenecks, the four core MediKiosk modules, and prototype disclaimers.
 */
import { CheckCircle2 } from 'lucide-react'; // Bullet checkmark icon
import Navbar from '@/components/common/Navbar'; // Public navbar
import Footer from '@/components/common/Footer'; // Public footer
import workflowImg from '@/assets/images/workflow.jpg'; // System workflow illustration
import doctorImg from '@/assets/images/doctor-consult.jpg'; // Doctor review illustration

// Four core functional modules of the platform
const MODULES = [
  ['Module A: Conversational history engine', 'Adaptive questions by voice and touch, an Ayurvedic mode (Dashavidha Pariksha), and red-flag detection that alerts triage.'],
  ['Module B: Document digitisation', 'OCR of printed and handwritten prescriptions, lab reports and discharge summaries, with a medical timeline and out-of-range highlighting.'],
  ['Module C: Summary generator', 'A physician-ready history in standard order that the doctor can accept, amend or reject, with audio confirmation for the patient.'],
  ['Module D: Consent, privacy and ABDM', 'Granular, revocable consent, ABHA sign-in, session data cleared on submit, and FHIR-based push to the hospital system.'],
];
// Shortcomings of existing hospital workflows that MediKiosk addresses
const GAPS = [
  ['Registration desks', 'record name, age and token only. They do not ask about the illness.'],
  ['Health apps and chatbots', 'need a smartphone, data and prior sign-up, which excludes many rural and elderly patients.'],
  ['Nurse-led history desks', 'do not scale to thousands of patients a day.'],
  ['Document scanners', 'store images but do not read, structure or date-order the content.'],
];

export default function About() {
  return (
    <>
      <Navbar />
      <main id="main">
        {/* Hero introduction */}
        <section className="page-hero">
          <div className="wrap prose">
            <h1 className="h-display">About MediKiosk</h1>
            <p className="lead">
              History taking is the most important step in diagnosis, yet in crowded outpatient departments it gets only a few minutes. MediKiosk moves the data-entry part to the patient, with software that listens and reads, so the doctor can examine, reason and counsel.
            </p>
          </div>
        </section>
        {/* Main narrative content */}
        <div className="section"><div className="wrap prose">
          <figure className="figure">
            <img src={workflowImg} alt="MediKiosk workflow from ABHA login to the physician dashboard" loading="lazy" />
          </figure>

          <h2 className="h-xl">Why existing tools fall short</h2>
          <ul className="ticks">
            {GAPS.map(([a, b]) => (
              <li key={a}><CheckCircle2 size={20} aria-hidden="true" /><span><strong>{a}</strong> {b}</span></li>
            ))}
          </ul>

          <h2 className="h-xl">What the platform contains</h2>
          <div className="stack">
            {MODULES.map(([t, d]) => (<div key={t} className="module"><h3 className="h-md">{t}</h3><p>{d}</p></div>))}
          </div>

          <img className="photo photo-wide" src={doctorImg} alt="A doctor reading a MediKiosk summary with a patient" loading="lazy" />
          <h2 className="h-xl">About this prototype</h2>
          <p>
            This is the frontend for Problem Statement SIH26047, Patient Case-Taking Software, for the All India Institute of Ayurveda, Ministry of Ayush. It runs on demo data: answers are stored in your browser, document reading is simulated, and the summary is produced by rules until the AI backend is connected. It is not for clinical use.
          </p>
        </div></div>
      </main>
      <Footer />
    </>
  );
}
