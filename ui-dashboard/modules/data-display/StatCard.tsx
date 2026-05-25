import type { CSSProperties, ReactNode, ComponentType } from 'react'
import { Card } from '../primitives/Card'

interface StatCardProps {
  label: string
  value: string | number
  icon?: ComponentType<{ size?: number; color?: string }>
  color?: string
  delay?: number
  subtitle?: ReactNode
}

export function StatCard({ label, value, icon: Icon, color = 'var(--accent-blue)', delay = 0, subtitle }: StatCardProps) {
  return (
    <Card>
      <div
        className="animate-fade-in"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          minHeight: 88,
          animationDelay: `${delay}ms`,
        } as CSSProperties}
      >
        <div>
          <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--text-primary)', lineHeight: 1.2 }}>
            {value}
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>{label}</div>
          {subtitle}
        </div>
        {Icon && (
          <div style={{
            width: 44, height: 44, borderRadius: 'var(--radius)',
            background: `${color}18`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          }}>
            <Icon size={22} color={color} />
          </div>
        )}
      </div>
    </Card>
  )
}
