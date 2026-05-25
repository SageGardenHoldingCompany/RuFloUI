import type { CSSProperties, ReactNode } from 'react'

interface MasterDetailProps<T> {
  items: T[]
  selected: T | null
  renderItem: (item: T, isSelected: boolean) => ReactNode
  renderDetail: (item: T) => ReactNode
  itemMinWidth?: number
  gap?: number
  detailWidth?: number
  emptyMessage?: string
  style?: CSSProperties
}

export function MasterDetail<T>({ items, selected, renderItem, renderDetail, itemMinWidth = 200, gap = 16, detailWidth = 320, emptyMessage = 'No items', style }: MasterDetailProps<T>) {
  return (
    <div style={{ display: 'flex', gap, ...style }}>
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {items.length === 0 ? (
          <div style={{ color: 'var(--text-muted)', fontSize: 13, textAlign: 'center', padding: '40px 0' }}>{emptyMessage}</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fill, minmax(${itemMinWidth}px, 1fr))`, gap } as CSSProperties}>
            {items.map((item, i) => renderItem(item, item === selected))}
          </div>
        )}
      </div>
      {selected && (
        <div style={{ width: detailWidth, minWidth: detailWidth, flexShrink: 0, overflowY: 'auto' }}>
          {renderDetail(selected)}
        </div>
      )}
    </div>
  )
}
