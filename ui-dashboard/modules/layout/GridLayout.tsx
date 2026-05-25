import type { CSSProperties, ReactNode } from 'react'

interface GridLayoutProps {
  children: ReactNode
  minWidth?: number
  gap?: number
  style?: CSSProperties
}

export function GridLayout({ children, minWidth = 220, gap = 16, style }: GridLayoutProps) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: `repeat(auto-fit, minmax(${minWidth}px, 1fr))`,
      gap,
      ...style,
    }}>
      {children}
    </div>
  )
}
