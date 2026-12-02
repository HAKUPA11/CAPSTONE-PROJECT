/**
 * Landing.jsx - Public homepage (`/`) explaining MediKiosk's workflow and features.
 * Redirects signed-in patients who have not completed Language & Consent back to `/patient/language`.
 */
import { useEffect } from 'react'; // Smooth hash-anchor scrolling
import { Link, Navigate, useLocation } from 'react-router-dom'; // Navigation + redirect guard
import { Accessibility, CheckCircle2, ClipboardCheck, FileScan, Leaf, Mic, ShieldCheck, Siren } from 'lucide-react'; // Feature icons
import Navbar from '@/components/common/Navbar'; // Public navbar
import Footer from '@/components/common/Footer'; // Public footer
import HeartModel3D from '@/components/features/HeartModel3D'; // Interactive 3D heart model
import useAuth from '@/hooks/useAuth'; // User & consent check for onboarding redirect
import { useLanguage } from '@/context/LanguageContext'; // UI translations
import { ROLES, ROUTES } from '@/utils/constants'; // Role & route enums
import workflowImg from '@/assets/images/workflow.jpg'; // Workflow diagram image
import lobbyImg from '@/assets/images/hospital-lobby.jpg'; // Hospital kiosk photo
import doctorImg from '@/assets/images/doctor-consult.jpg'; // Doctor consultation photo
import assistImg from '@/assets/images/kiosk-assist.jpg'; // Accessibility assistance photo

export default function Landing() {
  const { user, consent } = useAuth();
  const { t } = useLanguage();
  const { hash } = useLocation();
  // Scroll smoothly when visiting /#how or /#features
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
  }, [hash]);

  // Enforce mandatory Language -> Consent onboarding before a signed-in patient can view /
  if (user?.role === ROLES.PATIENT && !consent.terms) {
    return <Navigate to={ROUTES.patient.language} replace />;
  }

  // 5-step patient journey displayed in the "How a visit works" section
  const steps = [
    [t('home.step1Title'), t('home.step1Text')],
    [t('home.step2Title'), t('home.step2Text')],
    [t('home.step3Title'), t('home.step3Text')],
    [t('home.step4Title'), t('home.step4Text')],
    [t('home.step5Title'), t('home.step5Text')],
  ];

  // 6 platform capability highlights displayed in the Features grid
  const features = [
    [Mic, t('home.feat1Title'), t('home.feat1Text')],
    [FileScan, t('home.feat2Title'), t('home.feat2Text')],
    [Siren, t('home.feat3Title'), t('home.feat3Text')],
    [ClipboardCheck, t('home.feat4Title'), t('home.feat4Text')],
    [Leaf, t('home.feat5Title'), t('home.feat5Text')],
    [ShieldCheck, t('home.feat6Title'), t('home.feat6Text')],
  ];

  return (
    <>
      <Navbar />
      <main id="main">
        <section className="hero-banner">
          <div className="wrap hero-banner-inner">
            <HeartModel3D />
            <div className="hero-copy">
              <h1 className="h-display">{t('home.heroTitle')}</h1>
              <p className="lead">{t('home.heroLead')}</p>
              <div className="row">
                <Link to={ROUTES.register} className="btn btn-primary btn-lg">{t('home.startVisit')}</Link>
                <Link to={ROUTES.login} className="btn btn-outline btn-lg">{t('home.iAmDoctor')}</Link>
              </div>
              <p className="hero-note">{t('home.heroNote')}</p>
            </div>
          </div>
        </section>

        <section className="band">
          <div className="wrap facts">
            <p><strong>{t('home.fact1Num')}</strong> {t('home.fact1Text')}</p>
            <p><strong>{t('home.fact2Num')}</strong> {t('home.fact2Text')}</p>
            <p><strong>{t('home.fact3Num')}</strong> {t('home.fact3Text')}</p>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <h2 className="h-xl">{t('home.demoTitle')}</h2>
            <p className="lead narrow">{t('home.demoSub')}</p>
            <div className="demo demo-wide" aria-label={t('home.demoTitle')}>
              <div className="demo-panel">
                <p className="demo-label">{t('home.patientSees')}</p>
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
                <p className="demo-label">{t('home.doctorSees')}</p>
                <div className="redflag redflag-sm"><Siren size={18} aria-hidden="true" /><strong>{t('home.demoPriority')}</strong></div>
                <dl className="demo-summary">
                  <dt>{t('home.demoCCLabel')}</dt><dd>{t('home.demoCCVal')}</dd>
                  <dt>{t('home.demoHPILabel')}</dt><dd>{t('home.demoHPIVal')}</dd>
                  <dt>{t('home.demoPastLabel')}</dt><dd>{t('home.demoPastVal')}</dd>
                  <dt>{t('home.demoInvLabel')}</dt><dd>{t('home.demoInvVal')}</dd>
                </dl>
              </div>
            </div>
          </div>
        </section>

        <section id="how" className="section">
          <div className="wrap">
            <h2 className="h-xl">{t('home.howTitle')}</h2>
            <p className="lead narrow">{t('home.howSub')}</p>
            <ol className="steps">
              {steps.map(([title, text], i) => (
                <li key={i} className="step">
                  <span className="step-num" aria-hidden="true">{i + 1}</span>
                  <div><h3 className="h-md">{title}</h3><p>{text}</p></div>
                </li>
              ))}
            </ol>
            <figure className="figure">
              <img src={workflowImg} alt="MediKiosk workflow: ABHA login, voice intake, touchscreen intake, document scan, AI summary, physician dashboard" loading="lazy" />
              <figcaption>{t('home.figCaption')}</figcaption>
            </figure>
          </div>
        </section>

        <section id="features" className="section section-tint">
          <div className="wrap">
            <h2 className="h-xl">{t('home.featuresTitle')}</h2>
            <img className="photo photo-wide" src={lobbyImg} alt="Patients using MediKiosk stations in a hospital lobby with a helper beside them" loading="lazy" />
            <div className="features">
              {features.map(([Icon, title, text], i) => (
                <div key={i} className="feature">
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
              <h2 className="h-xl">{t('home.forDocsTitle')}</h2>
              <p className="lead">{t('home.forDocsLead')}</p>
              <ul className="ticks">
                <li><CheckCircle2 size={20} aria-hidden="true" /><span>{t('home.forDocsTick1')}</span></li>
                <li><CheckCircle2 size={20} aria-hidden="true" /><span>{t('home.forDocsTick2')}</span></li>
                <li><CheckCircle2 size={20} aria-hidden="true" /><span>{t('home.forDocsTick3')}</span></li>
              </ul>
              <div className="row"><Link to={ROUTES.login} className="btn btn-primary">{t('footer.doctorLogin')}</Link></div>
            </div>
          </div>
        </section>

        <section className="section section-tint">
          <div className="wrap split split-rev">
            <div className="stack">
              <h2 className="h-xl">{t('home.accessTitle')}</h2>
              <p className="lead">{t('home.accessLead')}</p>
              <div className="row"><Accessibility size={22} aria-hidden="true" /><span className="muted">{t('home.accessNote')}</span></div>
            </div>
            <img className="photo" src={assistImg} alt="A woman tapping the MediKiosk touchscreen while a hospital helper looks on" loading="lazy" />
          </div>
        </section>

        <section className="cta">
          <div className="wrap cta-inner">
            <h2 className="h-xl">{t('home.ctaTitle')}</h2>
            <p>{t('home.ctaSub')}</p>
            <div className="row">
              <Link to={ROUTES.register} className="btn btn-accent btn-lg">{t('footer.registerPatient')}</Link>
              <Link to={ROUTES.login} className="btn btn-light btn-lg">{t('nav.login')}</Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
