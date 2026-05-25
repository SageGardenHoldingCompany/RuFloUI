import { type ReactNode, type ComponentType } from 'react'

export interface NavItem {
  label: string
  id: string
  icon?: ComponentType<{ size?: number }>
}

export interface NavGroup {
  title: string
  items: NavItem[]
}

interface SidebarLayoutProps {
  title: string
  subtitle?: string
  navGroups: NavGroup[]
  activeId: string
  onNavigate: (id: string) => void
  children: ReactNode
  wsStatus?: 'connected' | 'reconnecting' | 'disconnected'
  headerRight?: ReactNode
}

const STATUS_DOT_COLORS = {
  connected: 'var(--accent-green)',
  reconnecting: 'var(--accent-yellow)',
  disconnected: 'var(--accent-red)',
}

export function SidebarLayout({ title, subtitle, navGroups, activeId, onNavigate, children, wsStatus, headerRight }: SidebarLayoutProps) {
  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--bg-primary)' }}>
      <aside style={{ width: 'var(--sidebar-width)', minWidth: 'var(--sidebar-width)', height: '100vh', background: 'var(--bg-secondary)', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', userSelect: 'none' }}>
          <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: '0.04em', color: 'var(--accent-blue)', textShadow: '0 0 20px rgba(59, 130, 246, 0.4)' }}>{title}</div>
          {subtitle && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 3 }}>{subtitle}</div>}
        </div>
        <nav style={{ flex: 1, overflowY: 'auto', padding: '12px 0' }}>
          {navGroups.map((group) => (
            <div key={group.title}>
              <div style={{ padding: '14px 24px 6px', fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>{group.title}</div>
              {group.items.map((item) => {
                const isActive = item.id === activeId
                const Icon = item.icon
                return (
                  <button key={item.id} onClick={() => onNavigate(item.id)}
                    style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, padding: '9px 24px', color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)', background: isActive ? 'var(--bg-hover)' : 'transparent', borderLeft: `3px solid ${isActive ? 'var(--accent-blue)' : 'transparent'}`, border: 'none', cursor: 'pointer', fontSize: 14, transition: 'all var(--transition)', textAlign: 'left' }}
                  >
                    {Icon && <Icon size={16} />}{item.label}
                  </button>
                )
              })}
            </div>
          ))}
        </nav>
      </aside>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <header style={{ height: 'var(--header-height)', minHeight: 'var(--header-height)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 24px', borderBottom: '1px solid var(--border)', background: 'var(--bg-secondary)' }}>
          <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--text-primary)' }}>{navGroups.flatMap(g => g.items).find(i => i.id === activeId)?.label ?? title}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {wsStatus && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-secondary)' }}>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: STATUS_DOT_COLORS[wsStatus], animation: wsStatus !== 'connected' ? 'pulse-glow 2s ease-in-out infinite' : undefined }} />
                {wsStatus}
              </div>
            )}
            {headerRight}
          </div>
        </header>
        <main style={{ flex: 1, overflow: 'auto', padding: 24 }}>{children}</main>
      </div>
    </div>
  )
}
