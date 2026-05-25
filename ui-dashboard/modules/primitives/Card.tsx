import type { CSSProperties, ReactNode } from 'react'

interface CardProps {
  title?: string
  children: ReactNode
  actions?: ReactNode
  style?: CSSProperties
}

export function Card({ title, children, actions, style }: CardProps) {
  const hasHeader = title || actions

  return (
    <div style={{
      background: 'var(--bg-card)',
      border: '1px solid var(--border)',
      borderRadius: 'var(--radius-lg)',
      overflow: 'hidden',
      ...style,
    }}>
      {hasHeader && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 20px',
          borderBottom: '1px solid var(--border)',
        }}>
          {title && <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{title}</span>}
          {actions && <div>{actions}</div>}
        </div>
      )}
      <div style={{ padding: 20 }}>{children}</div>
    </div>
  )
}
