import { Inbox } from 'lucide-react'
import { EmptyState } from './Feedback'

export function DataTable({
  columns,
  rows,
  loading = false,
  getRowId = (row) => row.id,
  onRowClick,
  emptyTitle = 'Sin resultados',
  emptyDescription = 'No hay registros que coincidan con los filtros aplicados.',
  emptyAction,
  footer,
  rowClassName,
  className = '',
}) {
  return (
    <div className={className}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead>
            <tr className="border-b border-ink-100 bg-ink-50/60">
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={`px-4 py-2.5 text-[10.5px] font-semibold tracking-[0.08em] whitespace-nowrap text-ink-500 uppercase ${
                    col.align === 'right' ? 'text-right' : ''
                  } ${col.className ?? ''}`}
                  style={col.width ? { width: col.width } : undefined}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-ink-100">
            {loading &&
              Array.from({ length: 5 }).map((_, index) => (
                <tr key={`skeleton-${index}`}>
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3.5">
                      <div
                        className="h-3 animate-pulse rounded-full bg-ink-100"
                        style={{ width: `${45 + ((index * 13 + col.key.length * 7) % 45)}%` }}
                      />
                    </td>
                  ))}
                </tr>
              ))}

            {!loading &&
              rows.map((row) => (
                <tr
                  key={getRowId(row)}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={`group transition-colors ${
                    onRowClick ? 'cursor-pointer hover:bg-brand-50/40' : 'hover:bg-ink-50/60'
                  } ${rowClassName ? rowClassName(row) : ''}`}
                >
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={`px-4 py-3 align-middle text-[13px] text-ink-700 ${
                        col.align === 'right' ? 'text-right' : ''
                      } ${col.cellClassName ?? ''}`}
                    >
                      {col.render ? col.render(row) : row[col.key] ?? '—'}
                    </td>
                  ))}
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {!loading && rows.length === 0 && (
        <div className="border-t border-ink-100">
          <EmptyState
            icon={Inbox}
            title={emptyTitle}
            description={emptyDescription}
            action={emptyAction}
            compact
          />
        </div>
      )}

      {footer && <div className="border-t border-ink-100">{footer}</div>}
    </div>
  )
}
