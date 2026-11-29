/**
 * Toast.jsx - Global transient notification provider and `useToast` hook.
 * Exposes `toast.success()`, `toast.error()`, and `toast.info()` with 5-second auto-dismiss.
 */
import { createContext, useCallback, useContext, useMemo, useState } from 'react'; // React hooks
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'; // Status & close icons
import { uid } from '@/utils/helpers'; // Generates unique toast IDs

const ToastContext = createContext(null);
// Maps toast severity to its corresponding Lucide icon
const ICONS = { success: CheckCircle2, error: AlertCircle, info: Info };

export function ToastProvider({ children }) {
  const [items, setItems] = useState([]); // Active toast stack
  // Dismiss a toast by id
  const remove = useCallback((id) => setItems((l) => l.filter((i) => i.id !== id)), []);
  // Add a toast and schedule automatic dismissal after 5 seconds
  const push = useCallback(
    (type, message) => {
      const id = uid('t');
      setItems((l) => [...l, { id, type, message }]);
      setTimeout(() => remove(id), 5000);
    },
    [remove]
  );
  // Memoized imperative API consumed via useToast()
  const api = useMemo(
    () => ({ success: (m) => push('success', m), error: (m) => push('error', m), info: (m) => push('info', m) }),
    [push]
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      {/* Screen-reader live region anchored at bottom-right */}
      <div className="toast-region" role="status" aria-live="polite">
        {items.map((i) => {
          const Icon = ICONS[i.type];
          return (
            <div key={i.id} className={`toast toast-${i.type}`}>
              <Icon size={20} aria-hidden="true" />
              <p>{i.message}</p>
              <button type="button" className="icon-btn" onClick={() => remove(i.id)} aria-label="Dismiss message">
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

// Convenience hook returning { success, error, info }
export const useToast = () => useContext(ToastContext);
