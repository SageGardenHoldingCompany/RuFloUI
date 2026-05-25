import type { CSSProperties } from 'react'
import { ProgressBar } from '../primitives/ProgressBar'
import type { Agent } from '../../adapters/types'

const STATUS_COLORS: Record<string, string> = { active: 'var(--accent-green)', working: '#f59e0b', healthy: 'var(--accent-green)', idle: 'var(--accent-blue)', error: 'var(--accent-red)', ready: 'var(--accent-cyan)', shutdown: 'var(--text-muted)', inactive: 'var(--text-muted)' }
const STATUS_BG: Record<string, string> = { active: 'rgba(34, 197, 94, 0.12)', working: 'rgba(245, 158, 11, 0.15)', idle: 'rgba(59, 130, 246, 0.08)', error: 'rgba(239, 68, 68, 0.15)', healthy: 'rgba(34, 197, 94, 0.10)', ready: 'rgba(6, 182, 212, 0.10)' }
const STATUS_BORDER: Record<string, string> = { active: 'rgba(34, 197, 94, 0.4)', working: 'rgba(245, 158, 11, 0.5)', idle: 'rgba(59, 130, 246, 0.2)', error: 'rgba(239, 68, 68, 0.5)', healthy: 'rgba(34, 197, 94, 0.3)', ready: 'rgba(6, 182, 212, 0.3)' }
const DEFAULT_TYPE_COLORS: Record<string, string> = { coordinator: '#a78bfa', coder: '#34d399', researcher: '#60a5fa', tester: '#fbbf24', reviewer: '#f87171', architect: '#f472b6', analyst: '#38bdf8', optimizer: '#c084fc' }

interface AgentCardProps {
  agent: Agent
  selected?: boolean
  onClick?: () => void
  onViewOutput?: () => void
  typeColors?: Record<string, string>
  memoryPercent?: number
  cpuPercent?: number
}

export function AgentCard({ agent, selected = false, onClick, onViewOutput, typeColors, memoryPercent = 0, cpuPercent = 0 }: AgentCardProps) {
  const colors = typeColors ?? DEFAULT_TYPE_COLORS
  const statusColor = STATUS_COLORS[agent.status] ?? 'var(--text-muted)'
  const typeColor = colors[agent.type] ?? 'var(--accent-cyan)'
  const isWorking = agent.status === 'working'
  const isLive = agent.status === 'active' || agent.status === 'working'

  return (
    <div onClick={onClick} className={isWorking ? 'entity-working-glow' : undefined}
      style={{ padding: 14, background: selected ? 'var(--bg-hover)' : (STATUS_BG[agent.status] ?? 'var(--bg-secondary)'), border: `1px solid ${selected ? 'var(--accent-blue)' : (STATUS_BORDER[agent.status] ?? 'var(--border)')}`, borderRadius: 'var(--radius)', cursor: onClick ? 'pointer' : 'default', transition: 'all var(--transition)', minWidth: 220 } as CSSProperties}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <div style={{ width: 10, height: 10, borderRadius: '50%', background: statusColor, flexShrink: 0, boxShadow: isLive ? `0 0 8px ${statusColor}` : 'none', animation: isLive ? 'pulse-glow 2s ease-in-out infinite' : 'none' }} />
        <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 10, background: `${typeColor}22`, color: typeColor, textTransform: 'uppercase' }}>{agent.type}</span>
        <span style={{ fontSize: 11, color: 'var(--text-muted)', marginLeft: 'auto' }}>{agent.status}</span>
      </div>
      {agent.currentAction && <div style={{ fontSize: 11, color: '#f59e0b', fontFamily: 'monospace', marginBottom: 6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{agent.currentAction}</div>}
      <div style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'monospace', marginBottom: 8, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{agent.name || agent.id}</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
        <div style={{ display: 'flex', gap: 10, fontSize: 11, color: 'var(--text-muted)' }}>
          <span>CPU: {cpuPercent}%</span><span>Mem: {memoryPercent}%</span>
          {agent.metrics && <span>Done: {agent.metrics.tasksCompleted}</span>}
        </div>
        {onViewOutput && <button onClick={(e) => { e.stopPropagation(); onViewOutput() }} style={{ fontSize: 10, padding: '2px 8px', background: 'rgba(255,255,255,0.08)', border: '1px solid var(--border)', borderRadius: 4, color: 'var(--accent-cyan)', cursor: 'pointer' }}>Output</button>}
      </div>
      <ProgressBar value={memoryPercent} height={3} warnAt={60} dangerAt={80} />
    </div>
  )
}
