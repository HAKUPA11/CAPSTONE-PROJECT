/**
 * VoiceRecorder.jsx - Push-to-talk microphone button with live interim transcript and error display.
 * Falls back to a calm unsupported notice when the browser lacks Web Speech recognition.
 */
import { Mic, MicOff, Square } from 'lucide-react'; // Mic active/inactive/stop icons
import useVoice from '@/hooks/useVoice'; // Speech recognition hook
import { useLanguage } from '@/context/LanguageContext'; // Active BCP-47 speech language & strings

export default function VoiceRecorder({ onTranscript }) {
  const { speechLang, t } = useLanguage();
  // Wire useVoice to emit finalized speech transcripts up to QuestionCard
  const { supported, listening, transcript, error, start, stop } = useVoice({ lang: speechLang, onFinal: onTranscript });

  // Render fallback notice on unsupported browsers (e.g. Firefox)
  if (!supported) {
    return (
      <p className="voice-unsupported">
        <MicOff size={18} aria-hidden="true" /> {t('voice.unsupported')}
      </p>
    );
  }
  return (
    <div className="voice">
      {/* Pulsing circular microphone toggle button */}
      <button
        type="button"
        className={`mic ${listening ? 'is-live' : ''}`}
        onClick={listening ? stop : start}
        aria-pressed={listening}
        aria-label={listening ? t('voice.stop') : t('voice.start')}
      >
        {listening ? <Square size={26} /> : <Mic size={28} />}
      </button>
      {/* Status prompt, live recognized transcript, and microphone permission errors */}
      <div className="voice-text" aria-live="polite">
        <strong>{listening ? t('voice.listening') : t('intake.speak')}</strong>
        {transcript && <span className="voice-transcript">“{transcript}”</span>}
        {error && <span className="field-error">{error}</span>}
      </div>
    </div>
  );
}
