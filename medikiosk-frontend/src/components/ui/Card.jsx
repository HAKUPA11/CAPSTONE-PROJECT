/**
 * Card.jsx - Reusable bordered surface container with optional header title, right-hand action, and tone.
 */
export default function Card({ title, action, tone, className = '', children, as: Tag = 'section' }) {
  return (
    <Tag className={`card ${tone ? `card-${tone}` : ''} ${className}`}>
      {/* Render card header bar only when a title or action node is provided */}
      {(title || action) && (
        <header className="card-head">
          {title && <h3 className="card-title">{title}</h3>}
          {action}
        </header>
      )}
      <div className="card-body">{children}</div>
    </Tag>
  );
}
