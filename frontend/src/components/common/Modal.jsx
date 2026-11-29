/**
 * Modal.jsx - Accessible dialog modal with focus management, scroll lock, and Escape/backdrop close.
 * Used for one-time doctor password reveal and reset dialogs.
 */
import { useEffect, useRef } from 'react'; // Lifecycle and DOM focus ref
import { X } from 'lucide-react'; // Close button icon

export default function Modal({ open, title, onClose, children, footer, dismissible = true }) {
  const ref = useRef(null); // Reference to dialog container for initial focus

  // Lock body scroll, focus modal, listen for Escape, and restore previous focus on close
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.activeElement; // Save trigger element to restore focus when closed
    ref.current?.focus();
    const onKey = (e) => { if (e.key === 'Escape' && dismissible) onClose?.(); };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      prev?.focus?.();
    };
  }, [open, dismissible, onClose]);

  if (!open) return null; // Render nothing when closed
  return (
    // Clicking the dark backdrop outside the dialog closes it if `dismissible` is true
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && dismissible && onClose?.()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1} ref={ref}>
        <header className="modal-head">
          <h2 className="h-md">{title}</h2>
          {dismissible && (
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close"><X size={20} /></button>
          )}
        </header>
        <div className="modal-body">{children}</div>
        {footer && <footer className="modal-foot">{footer}</footer>}
      </div>
    </div>
  );
}
