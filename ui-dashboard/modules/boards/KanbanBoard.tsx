import type { CSSProperties, ReactNode } from 'react'

export interface KanbanColumn<T> {
  key: string
  label: string
  statuses: string[]
  accentColor?: string
}

interface KanbanBoardProps<T extends { id: string; status: string }> {
  items: T[]
  columns: KanbanColumn<T>[]
  renderCard: (item: T) => ReactNode
  emptyMessage?: string
}

const PRIORITY_COLORS: Record<string, string> = {
  critical: 'var(--accent-red)',
  high: 'var(--accent-orange)',
  normal: 'var(--accent-blue)',
  low: 'var(--text-muted)',
}

export function getPriorityBadgeStyle(priority: string): CSSProperties {
  const color = PRIORITY_COLORS[priority] ?? 'var(--text-muted)'
  return {
    fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 10,
    background: `${color}20`, color,
    textTransform: 'uppercase', letterSpacing: '0.04em',
  }
}

export function KanbanBoard<T extends { id: string; status: string }>({
  items,
  columns,
  renderCard,
  emptyMessage = 'No items',
}: KanbanBoardProps<T>) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: `repeat(${columns.length}, 1fr)`,
      gap: 16,
      minHeight: 300,
    }}>
      {columns.map((col) => {
        const colItems = items.filter((item) => col.statuses.includes(item.status))
        return (
          <div
            key={col.key}
            style={{
              background: 'var(--bg-secondary)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--border)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
            }}
          >
            <div style={{
              padding: '12px 16px',
              fontSize: 13,
              fontWeight: 600,
              color: 'var(--text-primary)',
              borderBottom: '1px solid var(--border)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
              <span>{col.label}</span>
              <span style={{
                fontSize: 11,
                background: 'var(--bg-tertiary)',
                padding: '2px 8px',
                borderRadius: 10,
                color: colItems.length > 0 ? (col.accentColor ?? 'var(--accent-blue)') : 'var(--text-muted)',
              }}>
                {colItems.length}
              </span>
            </div>
            <div style={{
              padding: 8,
              flex: 1,
              overflowY: 'auto',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}>
              {colItems.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: 12, textAlign: 'center', padding: '20px 0' }}>
                  {emptyMessage}
                </div>
              ) : colItems.map((item) => renderCard(item))}
            </div>
          </div>
        )
      })}
    </div>
  )
}
