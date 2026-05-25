import type { CSSProperties } from 'react'

interface StatusBadgeProps {
  status: string
  size?: 'sm' | 'md'
  colorMap?: Record<string, string>
}

const DEFAULT_COLOR_MAP: Record<string, string> = {
  active: 'var(--accent-green)',
  running: 'var(--accent-green)',
  healthy: 'var(--accent-green)',
  idle: 'var(--accent-blue)',
  pending: 'var(--accent-blue)',
  saved: 'var(--accent-blue)',
  error: 'var(--accent-red)',
  failed: 'var(--accent-red)',
  unhealthy: 'var(--accent-red)',
  completed: 'var(--accent-cyan)',
  paused: 'var(--accent-yellow)',
  working: 'var(--accent-yellow)',
  draft: 'var(--accent-yellow)',
}

export function StatusBadge({ status, size = 'md', colorMap }: StatusBadgeProps) {
  const map = colorMap ?? DEFAULT_COLOR_MAP
  const safeStatus = status || 'unknown'
  const color = map[safeStatus.toLowerCase()] ?? 'var(--text-muted)'
  const dotSize = size === 'sm' ? 6 : 8
  const fontSize = size === 'sm' ? 12 : 13

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: size === 'sm' ? 5 : 6 }}>
      <span style={{ width: dotSize, height: dotSize, borderRadius: '50%', background: color, flexShrink: 0 } as CSSProperties} />
      <span style={{ fontSize, color: 'var(--text-secondary)', textTransform: 'capitalize', lineHeight: 1 } as CSSProperties}>
        {safeStatus}
      </span>
    </span>
  )
}
