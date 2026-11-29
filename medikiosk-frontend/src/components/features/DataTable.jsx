/**
 * DataTable.jsx - Responsive data table with keyboard-accessible clickable rows and empty fallback.
 * Columns define `{ key, header, render? }`; `data-label` supports stacked mobile card styling in CSS.
 */
export default function DataTable({ columns, rows, onRowClick, empty = 'Nothing to show yet.', rowClassName }) {
  // Show friendly empty state when there are no records
  if (!rows.length) return <p className="empty">{empty}</p>;
  return (
    <div className="table-scroll">
      <table className="table">
        <thead>
          <tr>{columns.map((c) => <th key={c.key} scope="col">{c.header}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr
              key={r.id ?? i}
              className={`${onRowClick ? 'is-clickable' : ''} ${rowClassName?.(r) ?? ''}`}
              onClick={() => onRowClick?.(r)}
              tabIndex={onRowClick ? 0 : undefined}
              onKeyDown={(e) => { if (onRowClick && e.key === 'Enter') onRowClick(r); }}
            >
              {/* Use custom cell renderer if provided, otherwise read r[c.key] directly */}
              {columns.map((c) => <td key={c.key} data-label={c.header}>{c.render ? c.render(r) : r[c.key]}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
