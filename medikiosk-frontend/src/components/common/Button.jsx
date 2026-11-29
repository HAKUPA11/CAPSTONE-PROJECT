/**
 * Button.jsx - Reusable accessible button with variant, size, block width, icon, and spinner states.
 * Defaults `type="button"` so buttons inside forms do not accidentally submit unless `type="submit"`.
 */
import { Loader2 } from 'lucide-react'; // Animated loading spinner icon

export default function Button({
  variant = 'primary', // Visual style: 'primary' | 'outline' | 'ghost' | 'accent' | 'light' | 'danger'
  size = 'md', // Size preset: 'sm' | 'md' | 'lg'
  loading = false, // Shows spinner and disables clicks while async work runs
  icon: Icon, // Optional Lucide icon component rendered before label
  block = false, // Stretches button to 100% container width when true
  className = '', children, disabled, type = 'button', ...rest
}) {
  return (
    <button
      type={type}
      className={`btn btn-${variant} btn-${size} ${block ? 'btn-block' : ''} ${className}`}
      disabled={disabled || loading}
      {...rest}
    >
      {/* Replace static icon with spinning loader while loading */}
      {loading ? <Loader2 size={18} className="spin" aria-hidden="true" /> : Icon && <Icon size={18} aria-hidden="true" />}
      {children}
    </button>
  );
}
