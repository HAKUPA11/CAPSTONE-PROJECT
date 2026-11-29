/**
 * QuestionCard.jsx - Interactive multimodal interview question card (touch, typing, and voice + TTS read-aloud).
 * Supports single-select (submits immediately on tap), multi-select (with exclusive "none" option), and free text.
 */
import { useEffect, useState } from 'react'; // Local selection and voice feedback state
import { Check, Volume2 } from 'lucide-react'; // Multi-select checkmark & speaker icon
import Button from '@/components/common/Button'; // Listen and Next buttons
import Input from '@/components/ui/Input'; // Free-text textarea
import VoiceRecorder from './VoiceRecorder'; // Microphone speech-to-text widget
import { useLanguage } from '@/context/LanguageContext'; // Active language & localized label lookup
import { parseVoiceAnswer } from '@/services/aiService'; // Keyword-matches spoken transcript to options
import * as speechService from '@/services/speechService'; // TTS playback control

/**
 * One interview question. Every question can be answered by tapping, typing or speaking.
 * Mount it with key={question.id} so its state resets for each question.
 */
export default function QuestionCard({ question, onSubmit, voiceEnabled = true, autoRead = true }) {
  const { lang, speechLang, t, localize } = useLanguage();
  const { type } = question;
  // Initial selection shape depends on question type: array (multi), string (text), or null (single)
  const [selected, setSelected] = useState(type === 'multi' ? [] : type === 'text' ? '' : null);
  const [message, setMessage] = useState(''); // Feedback showing what was heard or if speech didn't match
  const text = localize(question.text); // Prompt localized to patient's active language

  // Automatically read the question aloud on mount if autoRead is enabled, and stop speech on unmount
  useEffect(() => {
    if (autoRead) speechService.speak(text, speechLang);
    return () => speechService.stopSpeaking();
  }, [question.id, autoRead, speechLang, text]);

  // Helper to check if an option value is currently selected
  const isOn = (v) => (type === 'multi' ? selected.includes(v) : selected === v);

  // Toggle an option in multi-select mode; 'none' clears other choices and vice versa
  const toggle = (v) =>
    setSelected((cur) => {
      if (v === 'none') return cur.includes('none') ? [] : ['none'];
      const without = cur.filter((x) => x !== 'none');
      return without.includes(v) ? without.filter((x) => x !== v) : [...without, v];
    });

  // Enable Next button only when a valid answer is chosen/typed
  const canSubmit = type === 'text' ? selected.trim().length > 0 : type === 'multi' ? selected.length > 0 : selected !== null;

  // Match spoken speech transcript against the question's options or fill free text
  const handleVoice = (transcript) => {
    const parsed = parseVoiceAnswer(question, transcript);
    if (parsed === null || (Array.isArray(parsed) && !parsed.length)) {
      setMessage(t('intake.noMatch'));
      return;
    }
    setMessage(`${t('intake.heard')}: “${transcript}”`);
    setSelected(parsed);
  };

  return (
    <div className="qcard">
      {/* Question prompt + manual Listen button */}
      <div className="qcard-top">
        <h2 className="h-lg" id="question-text">{text}</h2>
        <Button variant="outline" size="sm" icon={Volume2} onClick={() => speechService.speak(text, speechLang)}>{t('common.listen')}</Button>
      </div>

      {/* Render tappable option tiles (single/multi) or a textarea (free text) */}
      {type !== 'text' ? (
        <div
          className={`options ${question.options.length > 4 ? 'options-grid' : ''}`}
          role={type === 'multi' ? 'group' : 'radiogroup'}
          aria-labelledby="question-text"
        >
          {question.options.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`option ${isOn(opt.value) ? 'is-on' : ''}`}
              role={type === 'multi' ? 'checkbox' : 'radio'}
              aria-checked={isOn(opt.value)}
              onClick={() => (type === 'single' ? onSubmit(opt.value) : toggle(opt.value))}
            >
              {opt.emoji && <span className="option-emoji" aria-hidden="true">{opt.emoji}</span>}
              <span className="option-label">{opt.label[lang] ?? opt.label.en}</span>
              {type === 'multi' && isOn(opt.value) && <Check size={20} aria-hidden="true" />}
            </button>
          ))}
        </div>
      ) : (
        <Input as="textarea" rows={4} value={selected} placeholder={t('intake.type')} aria-labelledby="question-text" onChange={(e) => setSelected(e.target.value)} />
      )}

      {/* Optional microphone speech input */}
      {voiceEnabled && <VoiceRecorder onTranscript={handleVoice} />}
      {message && <p className="qcard-msg" role="status">{message}</p>}

      {/* Submit/Next action */}
      <div className="qcard-actions">
        <Button size="lg" disabled={!canSubmit} onClick={() => onSubmit(selected)}>{t('common.next')}</Button>
      </div>
    </div>
  );
}
