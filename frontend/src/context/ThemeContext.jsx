/**
 * ThemeContext.jsx - Accessibility and visual display preferences provider.
 * Controls light/dark theme, larger text scaling, and high-contrast mode by setting
 * data-* attributes on <html> (consumed by CSS rules in globals.css) and saving to localStorage.
 */
import { createContext, useContext, useEffect, useMemo, useState } from 'react'; // React hooks
import { STORAGE_KEYS } from '@/utils/constants'; // localStorage key for display preferences
import { storage } from '@/utils/helpers'; // Safe localStorage wrapper

// Internal context for display preferences
const ThemeContext = createContext(null);
// Baseline accessibility settings for first-time visitors
const DEFAULTS = { theme: 'light', largeText: false, contrast: false };

export function ThemeProvider({ children }) {
  // Merge saved preferences over defaults so missing fields stay initialized
  const [prefs, setPrefs] = useState(() => ({ ...DEFAULTS, ...storage.get(STORAGE_KEYS.theme, {}) }));

  // Apply CSS data attributes on <html> and persist changes whenever prefs update
  useEffect(() => {
    const root = document.documentElement; // <html> element styled by [data-theme], [data-large], [data-contrast]
    root.dataset.theme = prefs.theme;
    root.dataset.large = String(prefs.largeText);
    root.dataset.contrast = prefs.contrast ? 'high' : 'normal';
    storage.set(STORAGE_KEYS.theme, prefs);
  }, [prefs]);

  // Expose current preference flags and toggle callbacks
  const value = useMemo(
    () => ({
      ...prefs, // theme, largeText, contrast
      toggleTheme: () => setPrefs((p) => ({ ...p, theme: p.theme === 'light' ? 'dark' : 'light' })),
      toggleLargeText: () => setPrefs((p) => ({ ...p, largeText: !p.largeText })),
      toggleContrast: () => setPrefs((p) => ({ ...p, contrast: !p.contrast })),
    }),
    [prefs]
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

// Convenience hook to read and toggle display preferences
export const useTheme = () => useContext(ThemeContext);
