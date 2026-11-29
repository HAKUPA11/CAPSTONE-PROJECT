/**
 * Loader.jsx - Accessible loading spinner indicator (`role="status"`).
 * Supports inline, standard block, and fullscreen centered modes.
 */
export default function Loader({ label = 'Loading…', fullscreen = false, inline = false }) {
  return (
    <div className={`loader ${fullscreen ? 'loader-full' : ''} ${inline ? 'loader-inline' : ''}`} role="status">
      {/* Animated CSS border spinner */}
      <span className="spinner" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
