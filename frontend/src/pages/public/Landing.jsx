/**
 * Landing.jsx - Public homepage (`/`) explaining MediKiosk's workflow and features.
 * Redirects signed-in patients who have not completed Language & Consent back to `/patient/language`.
 */
import { useEffect } from 'react'; // Smooth hash-anchor scrolling
import { Link, Navigate, useLocation } from 'react-router-dom'; // Navigation + redirect guard
import { Accessibility, CheckCircle2, ClipboardCheck, FileScan, Leaf, Mic, ShieldCheck, Siren } from 'lucide-react'; // Feature icons
import Navbar from '@/components/common/Navbar'; // Public navbar
import Footer from '@/components/common/Footer'; // Public footer
import useAuth from '@/hooks/useAuth'; // User & consent check for onboarding redirect
import { ROLES, ROUTES } from '@/utils/constants'; // Role & route enums
import workflowImg from '@/assets/images/workflow.jpg'; // Workflow diagram image
import lobbyImg from '@/assets/images/hospital-lobby.jpg'; // Hospital kiosk photo
import doctorImg from '@/assets/images/doctor-consult.jpg'; // Doctor consultation photo
import assistImg from '@/assets/images/kiosk-assist.jpg'; // Accessibility assistance photo

// 5-step patient journey displayed in the "How a visit works" section
const STEPS = [
  ['Identify', 'Log in with your phone or ABHA ID, pick your language and choose what you are happy to share.'],
  ['Converse', 'Answer a few questions by speaking or tapping. Questions change with your answers, like a doctor’s would.'],
  ['Scan', 'Add old prescriptions, lab reports and discharge papers. They are read and put in date order.'],
  ['Summarise', 'A clear history is written for your doctor, and you check it before it is sent.'],
  ['Consult', 'Your doctor reads everything in seconds and spends the visit on you.'],
];

// 6 platform capability highlights displayed in the Features grid
const FEATURES = [
  [Mic, 'Voice or touch, every question', 'Speak naturally or tap big buttons. Both work for every question, so no one is left out.'],
  [FileScan, 'Reads old papers', 'Printed and handwritten prescriptions and reports are turned into medicines, diagnoses and test values.'],
  [Siren, 'Red-flag alerts', 'Signs like chest pain with sweating or sudden weakness alert the triage desk straight away.'],
  [ClipboardCheck, 'A summary doctors can edit', 'Chief complaint to review of systems, in the standard order. Always a draft, never a diagnosis.'],
  [Leaf, 'Ayurvedic history mode', 'An extended interview covering Prakriti, Agni, Koshtha and sleep for AYUSH clinics.'],
  [ShieldCheck, 'Consent first', 'Granular, revocable consent explained in your language. Session data is cleared after you submit.'],
];

export default function Landing() {
  const { user, consent } = useAuth();
  const { hash } = useLocation();
  // Scroll smoothly when visiting /#how or /#features
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
  }, [hash]);

  // Enforce mandatory Language -> Consent onboarding before a signed-in patient can view /
  if (user?.role === ROLES.PATIENT && !consent.terms) {
    return <Navigate to={ROUTES.patient.language} replace />;
  }

  return (
    <>
      <Navbar />
      <main id="main">
        <section className="hero-banner">
          <div className="wrap hero-banner-inner">
            <div className="hero-copy">
              <h1 className="h-display">Tell your story once. Your doctor reads it in seconds.</h1>
              <p className="lead">
                MediKiosk listens in your language, reads your old reports, and hands your doctor a ready summary before you walk into the room.
              </p>
              <div className="row">
                <Link to={ROUTES.register} className="btn btn-primary btn-lg">Start your visit</Link>
                <Link to={ROUTES.login} className="btn btn-outline btn-lg">I am a doctor</Link>
              </div>
              <p className="hero-note">Works on a kiosk screen, tablet or phone. No app to install.</p>
            </div>
          </div>
        </section>

        <section className="band">
          <div className="wrap facts">
            <p><strong>2 to 5 minutes</strong> is a typical OPD consultation in busy government hospitals, shared between history, examination and prescribing.</p>
            <p><strong>4,000 to 10,000</strong> outpatients can register in a single day at a tertiary hospital.</p>
            <p><strong>Paper records</strong> arrive handwritten, in mixed languages and out of order, and are read during the consultation.</p>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <h2 className="h-xl">From a spoken answer to a doctor’s summary</h2>
            <p className="lead narrow">The patient talks or taps. The doctor gets this.</p>
            <div className="demo demo-wide" aria-label="Example: a patient's spoken answer becomes a doctor's summary">
              <div className="demo-panel">
                <p className="demo-label">What the patient sees</p>
                <div className="bubble bubble-q">
                  <span lang="hi">आपको दर्द कहाँ है?</span>
                  <small>Where is the pain?</small>
                </div>
                <div className="demo-chips" aria-hidden="true">
                  <span className="chip is-on" lang="hi">🫀 सीना</span>
                  <span className="chip" lang="hi">🧠 सिर</span>
                  <span className="chip" lang="hi">🤰 पेट</span>
                </div>
                <div className="bubble bubble-a"><Mic size={16} aria-hidden="true" /> “सीने में दर्द है, बाँह तक जाता है”</div>
                <div className="wave" aria-hidden="true">{Array.from({ length: 18 }, (_, i) => <i key={i} style={{ '--i': i }} />)}</div>
              </div>
              <div className="demo-panel demo-doc">
                <p className="demo-label">What the doctor sees</p>
                <div className="redflag redflag-sm"><Siren size={18} aria-hidden="true" /><strong>Priority: possible cardiac event</strong></div>
                <dl className="demo-summary">
                  <dt>Chief complaint</dt><dd>Chest pain, since today, severe</dd>
                  <dt>HPI</dt><dd>Spreads to left arm. Sweating present.</dd>
                  <dt>Past history</dt><dd>Hypertension, diabetes (from prescription, March)</dd>
                  <dt>Investigations</dt><dd>LDL 168 mg/dL (high)</dd>
                </dl>
              </div>
            </div>
          </div>
        </section>

        <section id="how" className="section">
          <div className="wrap">
            <h2 className="h-xl">How a visit works</h2>
            <p className="lead narrow">Everything below happens before the patient enters the consultation room.</p>
            <ol className="steps">
              {STEPS.map(([title, text], i) => (
                <li key={title} className="step">
                  <span className="step-num" aria-hidden="true">{i + 1}</span>
                  <div><h3 className="h-md">{title}</h3><p>{text}</p></div>
                </li>
              ))}
            </ol>
            <figure className="figure">
              <img src={workflowImg} alt="MediKiosk workflow: ABHA login, voice intake, touchscreen intake, document scan, AI summary, physician dashboard" loading="lazy" />
              <figcaption>The whole journey on one page, from ABHA login to the doctor’s dashboard.</figcaption>
            </figure>
          </div>
        </section>

        <section id="features" className="section section-tint">
          <div className="wrap">
            <h2 className="h-xl">Built for the hospital waiting hall</h2>
            <img className="photo photo-wide" src={lobbyImg} alt="Patients using MediKiosk stations in a hospital lobby with a helper beside them" loading="lazy" />
            <div className="features">
              {FEATURES.map(([Icon, title, text]) => (
                <div key={title} className="feature">
                  <Icon size={26} aria-hidden="true" />
                  <div><h3 className="h-md">{title}</h3><p>{text}</p></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="wrap split">
            <img className="photo" src={doctorImg} alt="A doctor reviewing a MediKiosk clinical summary on screen with an elderly patient" loading="lazy" />
            <div className="stack">
              <h2 className="h-xl">For doctors: the history is already on your screen</h2>
              <p className="lead">Chief complaint to review of systems, test results with out-of-range values marked, and old papers in date order. You edit, confirm and spend the time on the patient.</p>
              <ul className="ticks">
                <li><CheckCircle2 size={20} aria-hidden="true" /><span>Red-flag patients appear first in the queue.</span></li>
                <li><CheckCircle2 size={20} aria-hidden="true" /><span>Every summary is a draft you can amend or reject.</span></li>
                <li><CheckCircle2 size={20} aria-hidden="true" /><span>Accounts are created only by the hospital administrator.</span></li>
              </ul>
              <div className="row"><Link to={ROUTES.login} className="btn btn-primary">Doctor login</Link></div>
            </div>
          </div>
        </section>

        <section className="section section-tint">
          <div className="wrap split split-rev">
            <div className="stack">
              <h2 className="h-xl">Usable by someone who has never used a screen like this</h2>
              <p className="lead">
                Large text and high-contrast modes, questions read aloud, icon buttons, and a language switch that is always in reach. Hindi, Punjabi and English today, with more languages to follow.
              </p>
              <div className="row"><Accessibility size={22} aria-hidden="true" /><span className="muted">A helper can stand beside you, but you should not need one.</span></div>
            </div>
            <img className="photo" src={assistImg} alt="A woman tapping the MediKiosk touchscreen while a hospital helper looks on" loading="lazy" />
          </div>
        </section>

        <section className="cta">
          <div className="wrap cta-inner">
            <h2 className="h-xl">Ready to try it?</h2>
            <p>Use the demo accounts on the login page, or register as a new patient.</p>
            <div className="row">
              <Link to={ROUTES.register} className="btn btn-accent btn-lg">Register as a patient</Link>
              <Link to={ROUTES.login} className="btn btn-light btn-lg">Log in</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
