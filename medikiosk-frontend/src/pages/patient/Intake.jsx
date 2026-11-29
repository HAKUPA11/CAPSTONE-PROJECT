/**
 * Intake.jsx - Adaptive patient symptom interview page (`/patient/intake`).
 * Manages 3 states:
 * 1. Start / Resume screen (with optional Ayurvedic Dashavidha Pariksha toggle)
 * 2. Active QuestionCard loop with progress bar, Back button, Read-aloud toggle, and live red-flag alert
 * 3. Completion screen routing to Documents or Processing
 */
import { useState } from 'react'; // Local screen mode and auto-read toggle
import { useNavigate } from 'react-router-dom'; // Next-step navigation
import { ArrowLeft, CheckCircle2 } from 'lucide-react'; // Back & completion icons
import Button from '@/components/common/Button';
import Card from '@/components/ui/Card';
import QuestionCard from '@/components/features/QuestionCard'; // Voice/touch/text question renderer
import RedFlagAlert from '@/components/features/RedFlagAlert'; // Calm patient emergency warning
import usePatient from '@/hooks/usePatient'; // Draft persistence hook
import useAuth from '@/hooks/useAuth'; // Checks consent.voice permission
import { useLanguage } from '@/context/LanguageContext'; // Translations & TTS language
import { answerToText, detectRedFlags, getNextQuestion, getProgress } from '@/services/aiService'; // Adaptive engine
import * as speechService from '@/services/speechService'; // Audio unlock & stop
import { ROUTES } from '@/utils/constants';

export default function Intake() {
  const { state, update } = usePatient();
  const { consent } = useAuth();
  const { t, speechLang } = useLanguage();
  const navigate = useNavigate();
  const [started, setStarted] = useState(state.order.length > 0); // Auto-resume if answers already exist
  const [autoRead, setAutoRead] = useState(true); // Automatically speak each question aloud

  // Compute next unanswered question, progress bar %, and live red flags
  const question = getNextQuestion(state.answers, state.ayush);
  const progress = getProgress(state.answers, state.ayush);
  const flags = detectRedFlags(state.answers);

  // Record an answer in English + raw value, append to history order, and invalidate old summary
  const answer = (q, value) => {
    update({
      answers: { ...state.answers, [q.id]: { value, text: answerToText(q, value) } },
      order: [...state.order.filter((id) => id !== q.id), q.id],
      summary: null, // answers changed, so any earlier summary is out of date
    });
  };

  // Step backwards by popping the most recently answered question from state.order
  const back = () => {
    const last = state.order[state.order.length - 1];
    if (!last) return;
    const { [last]: _removed, ...rest } = state.answers; // eslint-disable-line no-unused-vars
    update({ answers: rest, order: state.order.slice(0, -1) });
  };

  // Clear all answers and return to the start screen
  const restart = () => { update({ answers: {}, order: [], summary: null }); setStarted(false); };
  // Enter interview loop and prime browser SpeechSynthesis on user tap
  const begin = () => {
    setStarted(true);
    speechService.speak('', speechLang); // unlocks audio in browsers that need a tap first
  };

  // ---- Screen 1: Start / Resume prompt ----
  if (!started) {
    const resumable = state.order.length > 0;
    return (
      <div className="narrow-page stack">
        <h1 className="h-xl">{t('intake.title')}</h1>
        <p className="lead">{t('intake.startHelp')}</p>
        <label className="check-row">
          <input type="checkbox" checked={state.ayush} onChange={(e) => update({ ayush: e.target.checked })} />
          <span>{t('intake.ayush')}</span>
        </label>
        <div className="row">
          <Button size="lg" onClick={begin}>{resumable ? t('intake.resume') : t('intake.begin')}</Button>
          {resumable && <Button size="lg" variant="outline" onClick={restart}>{t('intake.restart')}</Button>}
        </div>
      </div>
    );
  }

  // ---- Screen 3: All adaptive questions answered ----
  if (!question) {
    return (
      <div className="narrow-page stack">
        <RedFlagAlert flags={flags} variant="patient" />
        <Card>
          <div className="done-block">
            <CheckCircle2 size={44} aria-hidden="true" />
            <h1 className="h-xl">{t('intake.done')}</h1>
            <p className="lead">{t('intake.doneHelp')}</p>
            <div className="row">
              <Button size="lg" onClick={() => navigate(ROUTES.patient.documents)}>{t('nav.documents')}</Button>
              <Button size="lg" variant="outline" onClick={() => navigate(ROUTES.patient.processing)}>{t('common.skip')}</Button>
            </div>
            <Button variant="ghost" icon={ArrowLeft} onClick={back}>{t('common.back')}</Button>
          </div>
        </Card>
      </div>
    );
  }

  // ---- Screen 2: Active question card ----
  return (
    <div className="narrow-page stack">
      {/* Top toolbar: Back button, progress bar, and auto-read toggle */}
      <div className="intake-bar">
        <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={back} disabled={!state.order.length}>{t('common.back')}</Button>
        <div className="progress" role="progressbar" aria-valuenow={progress.percent} aria-valuemin={0} aria-valuemax={100}>
          <span style={{ width: `${progress.percent}%` }} />
        </div>
        <label className="check-row check-sm">
          <input type="checkbox" checked={autoRead} onChange={(e) => { setAutoRead(e.target.checked); if (!e.target.checked) speechService.stopSpeaking(); }} />
          <span>{t('intake.readAloud')}</span>
        </label>
      </div>
      <RedFlagAlert flags={flags} variant="patient" />
      {/* key={question.id} resets QuestionCard's internal state for every new question */}
      <QuestionCard key={question.id} question={question} voiceEnabled={consent.voice} autoRead={autoRead} onSubmit={(v) => answer(question, v)} />
    </div>
  );
}
