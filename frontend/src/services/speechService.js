/**
 * speechService.js - Browser Web Speech API wrapper for Speech-to-Text (ASR) and Text-to-Speech (TTS).
 * Works in Chrome / Edge / Safari.
 * For production Indian-language accuracy, swap createRecognizer() for a
 * Bhashini / AI4Bharat ASR stream and speak() for Bhashini TTS; the hooks and
 * components above this file do not need to change.
 */

// Cross-browser SpeechRecognition constructor (WebKit prefix needed for Chrome/Safari)
const SR = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

// Feature detection helpers
export const isRecognitionSupported = () => !!SR;
export const isSynthesisSupported = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

// Create and wire up a single-utterance speech recognizer instance
export function createRecognizer(lang, { onResult, onEnd, onError } = {}) {
  const rec = new SR();
  rec.lang = lang; // BCP-47 tag (e.g. 'en-IN', 'hi-IN', 'pa-IN')
  rec.interimResults = true; // Stream partial words while the patient speaks
  rec.continuous = false; // Stop automatically after a pause
  rec.maxAlternatives = 1;
  // Combine recognition results into a transcript string and mark finality
  rec.onresult = (e) => {
    let text = '';
    let isFinal = false;
    for (let i = e.resultIndex; i < e.results.length; i += 1) {
      text += e.results[i][0].transcript;
      if (e.results[i].isFinal) isFinal = true;
    }
    onResult?.(text.trim(), isFinal);
  };
  rec.onerror = (e) => onError?.(e.error);
  rec.onend = () => onEnd?.();
  return rec;
}

// Speak a string aloud using browser SpeechSynthesis, matching the selected language voice if available
export function speak(text, lang = 'en-IN', { rate = 0.92, onEnd } = {}) {
  if (!isSynthesisSupported() || !text) {
    onEnd?.();
    return;
  }
  const synth = window.speechSynthesis;
  synth.cancel(); // Stop any previous utterance so prompts don't queue up
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  u.rate = rate; // Slightly slower pace for clarity in noisy hospital lobbies
  const voices = synth.getVoices();
  const voice = voices.find((v) => v.lang === lang) || voices.find((v) => v.lang.startsWith(lang.split('-')[0]));
  if (voice) u.voice = voice;
  u.onend = () => onEnd?.();
  u.onerror = () => onEnd?.();
  synth.speak(u);
}

// Immediately stop any in-progress TTS playback
export const stopSpeaking = () => {
  if (isSynthesisSupported()) window.speechSynthesis.cancel();
};
