/**
 * LanguageContext.jsx - Multilingual UI and speech-language state provider.
 * Persists the user's selected language ('en', 'hi', 'pa') in localStorage, updates <html lang>,
 * and exposes `t(key)` for static strings and `localize(obj)` for dynamic multilingual data.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'; // React hooks
import { LANGUAGES, STORAGE_KEYS } from '@/utils/constants'; // Supported language metadata and storage key
import { localize, translate } from '@/utils/languageUtils'; // Translation lookup helpers
import { storage } from '@/utils/helpers'; // Safe localStorage wrapper

// Internal context holding language state and translation helpers
const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  // Initialize from saved preference in localStorage, defaulting to English ('en')
  const [lang, setLangState] = useState(() => storage.get(STORAGE_KEYS.lang, 'en'));

  // Sync <html lang="..."> for screen readers/fonts and persist choice whenever lang changes
  useEffect(() => {
    document.documentElement.lang = lang;
    storage.set(STORAGE_KEYS.lang, lang);
  }, [lang]);

  // Guarded setter: ignore unknown language codes
  const setLang = useCallback((code) => {
    if (LANGUAGES.some((l) => l.code === code)) setLangState(code);
  }, []);

  // Memoize current language config, BCP-47 speech code, and bound translation functions
  const value = useMemo(
    () => ({
      lang, // Active 2-letter code ('en' | 'hi' | 'pa')
      setLang, // Setter function
      languages: LANGUAGES, // Full list of available languages for pickers
      current: LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0], // Active language metadata object
      speechLang: (LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0]).speech, // Web Speech BCP-47 tag (e.g. 'hi-IN')
      t: (key, vars) => translate(lang, key, vars), // Look up UI string by translation key
      localize: (obj) => localize(obj, lang), // Pick matching language field from { en, hi, pa } objects
    }),
    [lang, setLang]
  );
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

// Convenience hook to access language state and helpers anywhere in the tree
export const useLanguage = () => useContext(LanguageContext);
