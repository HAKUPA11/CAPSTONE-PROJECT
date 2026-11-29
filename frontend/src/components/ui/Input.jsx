/**
 * Input.jsx - Accessible form field wrapper supporting <input> or <textarea>,
 * leading icons, trailing actions (e.g. password eye toggle), hints, and validation errors.
 */
import { forwardRef, useId } from 'react'; // Ref forwarding for focus + unique DOM id generation

const Input = forwardRef(function Input(
  { label, hint, error, icon: Icon, trailing, as: Tag = 'input', className = '', id, ...rest },
  ref
) {
  const auto = useId(); // Fallback id so <label htmlFor> always matches the control
  const fid = id || auto;
  // Link assistive technologies to the active error or hint message
  const describedBy = error ? `${fid}-err` : hint ? `${fid}-hint` : undefined;
  return (
    <div className={`field ${className}`}>
      {label && <label htmlFor={fid} className="field-label">{label}</label>}
      <div className="input-wrap">
        {/* Optional leading icon inside the input border */}
        {Icon && <Icon size={18} className="input-icon" aria-hidden="true" />}
        <Tag
          id={fid}
          ref={ref}
          className={`input ${Tag === 'textarea' ? 'textarea' : ''} ${Icon ? 'has-icon' : ''} ${trailing ? 'has-trailing' : ''} ${error ? 'is-invalid' : ''}`}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          {...rest}
        />
        {/* Optional right-side button (e.g. show/hide password) */}
        {trailing && <div className="input-trailing">{trailing}</div>}
      </div>
      {/* Show helper hint only when there is no validation error */}
      {hint && !error && <p id={`${fid}-hint`} className="field-hint">{hint}</p>}
      {error && <p id={`${fid}-err`} className="field-error" role="alert">{error}</p>}
    </div>
  );
});
export default Input;
