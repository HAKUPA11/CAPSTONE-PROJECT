/**
 * Timeline.jsx - Chronological vertical timeline used for past visits and extracted medical documents.
 */
import { formatDate } from '@/utils/helpers'; // Formats ISO dates consistently

/** items: [{ id, date, title, subtitle, tag, tone, details: string[] }] newest first */
export default function Timeline({ items = [], empty = 'Nothing here yet.' }) {
  if (!items.length) return <p className="empty">{empty}</p>;
  return (
    <ol className="timeline">
      {items.map((it) => (
        <li key={it.id} className="timeline-item">
          {/* Colored node dot on the vertical timeline rail */}
          <span className={`timeline-dot ${it.tone ? `tone-${it.tone}` : ''}`} aria-hidden="true" />
          <div className="timeline-body">
            <div className="timeline-head">
              <time dateTime={it.date}>{formatDate(it.date)}</time>
              {it.tag && <span className={`badge badge-${it.tone ?? 'neutral'}`}>{it.tag}</span>}
            </div>
            <h4 className="timeline-title">{it.title}</h4>
            {it.subtitle && <p className="muted">{it.subtitle}</p>}
            {it.details?.length > 0 && <ul className="timeline-details">{it.details.map((d) => <li key={d}>{d}</li>)}</ul>}
          </div>
        </li>
      ))}
    </ol>
  );
}
