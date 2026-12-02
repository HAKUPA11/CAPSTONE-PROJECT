/**
 * About.jsx - Public project background and architecture overview page (`/about`).
 * Explains outpatient bottlenecks, the four core MediKiosk modules, and prototype disclaimers.
 */
import { CheckCircle2 } from 'lucide-react'; // Bullet checkmark icon
import Navbar from '@/components/common/Navbar'; // Public navbar
import Footer from '@/components/common/Footer'; // Public footer
import { useLanguage } from '@/context/LanguageContext'; // UI translations
import workflowImg from '@/assets/images/workflow.jpg'; // System workflow illustration
import doctorImg from '@/assets/images/doctor-consult.jpg'; // Doctor review illustration

export default function About() {
  const { t } = useLanguage();

  // Four core functional modules of the platform
  const modules = [
    [t('about.mod1T'), t('about.mod1D')],
    [t('about.mod2T'), t('about.mod2D')],
    [t('about.mod3T'), t('about.mod3D')],
    [t('about.mod4T'), t('about.mod4D')],
  ];
  // Shortcomings of existing hospital workflows that MediKiosk addresses
  const gaps = [
    [t('about.gap1A'), t('about.gap1B')],
    [t('about.gap2A'), t('about.gap2B')],
    [t('about.gap3A'), t('about.gap3B')],
    [t('about.gap4A'), t('about.gap4B')],
  ];

  return (
    <>
      <Navbar />
      <main id="main">
        {/* Hero introduction */}
        <section className="page-hero">
          <div className="wrap prose">
            <h1 className="h-display">{t('about.title')}</h1>
            <p className="lead">{t('about.lead')}</p>
          </div>
        </section>
        {/* Main narrative content */}
        <div className="section"><div className="wrap prose">
          <figure className="figure">
            <img src={workflowImg} alt="MediKiosk workflow from ABHA login to the physician dashboard" loading="lazy" />
          </figure>

          <h2 className="h-xl">{t('about.gapsTitle')}</h2>
          <ul className="ticks">
            {gaps.map(([a, b], i) => (
              <li key={i}><CheckCircle2 size={20} aria-hidden="true" /><span><strong>{a}</strong> {b}</span></li>
            ))}
          </ul>

          <h2 className="h-xl">{t('about.modulesTitle')}</h2>
          <div className="stack">
            {modules.map(([title, desc], i) => (<div key={i} className="module"><h3 className="h-md">{title}</h3><p>{desc}</p></div>))}
          </div>

          <img className="photo photo-wide" src={doctorImg} alt="A doctor reading a MediKiosk summary with a patient" loading="lazy" />
          <h2 className="h-xl">{t('about.protoTitle')}</h2>
          <p>{t('about.protoText')}</p>
        </div></div>
      </main>
      <Footer />
    </>
  );
}
