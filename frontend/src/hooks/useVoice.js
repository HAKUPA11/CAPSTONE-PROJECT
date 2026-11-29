/**
 * useVoice.js - React wrapper around browser SpeechRecognition (speech-to-text).
 * Manages microphone lifecycle, interim/final transcripts, friendly error messages,
 * and ensures TTS stops speaking before listening begins.
 */
import { useCallback, useEffect, useRef, useState } from 'react'; // React hooks
import * as speechService from '@/services/speechService'; // Low-level Web Speech API wrapper

// Maps Web Speech API error codes to clear, patient-friendly messages
const ERRORS = {
  'not-allowed': 'The microphone is blocked. Allow it in your browser settings.',
  'service-not-allowed': 'The microphone is blocked. Allow it in your browser settings.',
  'no-speech': 'We could not hear anything. Please try again.',
  network: 'Voice needs an internet connection.',
  'audio-capture': 'No microphone was found.',
};

/** Speech-to-text. onFinal(text) fires once the browser has a final transcript. */
export default function useVoice({ lang = 'en-IN', onFinal } = {}) {
  const recRef = useRef(null); // Holds active SpeechRecognition instance
  const finalRef = useRef(onFinal); // Keeps latest onFinal callback without re-creating start()
  finalRef.current = onFinal;

  const [listening, setListening] = useState(false); // True while microphone is capturing
  const [transcript, setTranscript] = useState(''); // Live interim or final recognized text
  const [error, setError] = useState(''); // Friendly microphone/recognition error
  const supported = speechService.isRecognitionSupported(); // Feature check for browser support

  // Gracefully stop current recognition session
  const stop = useCallback(() => recRef.current?.stop(), []);

  // Start a new recognition session in the given BCP-47 language
  const start = useCallback(() => {
    if (!supported) return;
    speechService.stopSpeaking(); // never listen while the kiosk is talking
    setError('');
    setTranscript('');
    const rec = speechService.createRecognizer(lang, {
      onResult: (text, isFinal) => {
        setTranscript(text);
        if (isFinal && text) finalRef.current?.(text); // Notify caller once recognition finalizes
      },
      onError: (code) => setError(ERRORS[code] ?? 'We could not hear you. Please try again.'),
      onEnd: () => setListening(false),
    });
    recRef.current = rec;
    try {
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  }, [lang, supported]);

  // Abort microphone and stop TTS if the component unmounts mid-recording
  useEffect(
    () => () => {
      recRef.current?.abort?.();
      speechService.stopSpeaking();
    },
    []
  );

  return { supported, listening, transcript, error, start, stop };
}
