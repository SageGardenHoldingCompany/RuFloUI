import type { CSSProperties } from 'react'

interface ProgressBarProps {
  value: number
  warnAt?: number
  dangerAt?: number
  height?: number
  animated?: boolean
  style?: CSSProperties
}

export function ProgressBar({
  value,
  warnAt = 60,
  dangerAt = 80,
  height = 4,
  animated = true,
  style,
}: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, value))
  const color = pct >= dangerAt
    ? 'var(--accent-red)'
    : pct >= warnAt
    ? 'var(--accent-yellow)'
    : 'var(--accent-blue)'

  return (
    <div style={{
      height,
      background: 'var(--bg-tertiary)',
      borderRadius: height,
      overflow: 'hidden',
      ...style,
    }}>
      <div style={{
        height: '100%',
        width: `${pct}%`,
        background: color,
        borderRadius: height,
        transition: animated ? 'width 0.3s ease' : undefined,
      }} />
    </div>
  )
}
