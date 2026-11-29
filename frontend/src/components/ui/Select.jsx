/**
 * Select.jsx - Accessible dropdown field matching Input styling with custom caret icon and error feedback.
 */
import { useId } from 'react'; // Generates unique id for label binding
import { ChevronDown } from 'lucide-react'; // Custom dropdown arrow

export default function Select({ label, options = [], error, hint, placeholder, className = '', id, ...rest }) {
  const auto = useId();
  const fid = id || auto;
  return (
    <div className={`field ${className}`}>
      {label && <label htmlFor={fid} className="field-label">{label}</label>}
      <div className="input-wrap">
        <select id={fid} className={`input select ${error ? 'is-invalid' : ''}`} aria-invalid={!!error} {...rest}>
          {/* Optional empty placeholder option */}
          {placeholder && <option value="">{placeholder}</option>}
          {/* Render each { value, label } choice */}
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <ChevronDown size={18} className="select-caret" aria-hidden="true" />
      </div>
      {hint && !error && <p className="field-hint">{hint}</p>}
      {error && <p className="field-error" role="alert">{error}</p>}
    </div>
  );
}
