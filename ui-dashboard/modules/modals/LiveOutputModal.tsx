import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

export interface OutputLine {
  text: string
  type?: 'tool' | 'result' | 'error' | 'done' | 'info'
}

interface LiveOutputModalProps {
  title: string
  entityId: string
  badge?: { label: string; color: string }
  currentAction?: string
  isLive?: boolean
  initialLines?: OutputLine[]
  onClose: () => void
  subscribeToLines?: (entityId: string, onLine: (line: OutputLine) => void) => () => void
  statusColor?: string
}

function formatLine(line: OutputLine, idx: number) {
  const colorMap: Record<string, string> = { tool: 'var(--accent-cyan)', result: 'var(--text-muted)', error: 'var(--accent-red)', done: 'var(--accent-green)', info: 'var(--text-secondary)' }
  const color = colorMap[line.type ?? 'info'] ?? 'var(--text-secondary)'
  const prefix = line.type && line.type !== 'info' ? line.type : undefined
  return (
    <div key={idx} style={{ display: 'flex', gap: 8, padding: '3px 0', borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
      <span style={{ color: 'var(--text-muted)', fontSize: 10, width: 30, textAlign: 'right', flexShrink: 0, fontFamily: 'monospace' }}>{idx + 1}</span>
      {prefix && <span style={{ color, fontSize: 10, fontWeight: 600, textTransform: 'uppercase', width: 44, flexShrink: 0 }}>{prefix}</span>}
      <span style={{ color, wordBreak: 'break-word', whiteSpace: 'pre-wrap', fontSize: 12 }}>{line.text}</span>
    </div>
  )
}

export function LiveOutputModal({ title, entityId, badge, currentAction, isLive = false, initialLines = [], onClose, subscribeToLines, statusColor = 'var(--accent-green)' }: LiveOutputModalProps) {
  const [lines, setLines] = useState<OutputLine[]>(initialLines)
  const scrollRef = useRef<HTMLDivElement>(null)
  const autoScrollRef = useRef(true)

  useEffect(() => { setLines(initialLines) }, [entityId])

  useEffect(() => {
    if (!subscribeToLines) return
    return subscribeToLines(entityId, (line) => setLines(prev => [...prev, line]))
  }, [entityId, subscribeToLines])

  useEffect(() => {
    if (autoScrollRef.current && scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [lines])

  const handleScroll = () => {
    if (!scrollRef.current) return
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current
    autoScrollRef.current = scrollHeight - scrollTop - clientHeight < 40
  }

  return createPortal(
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div onClick={(e) => e.stopPropagation()} style={{ width: '85vw', maxWidth: 960, height: '80vh', background: 'var(--bg-primary)', border: '1px solid var(--border)', borderRadius: 12, display: 'flex', flexDirection: 'column', overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.5)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 20px', borderBottom: '1px solid var(--border)', background: 'var(--bg-secondary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 12, height: 12, borderRadius: '50%', background: statusColor, boxShadow: isLive ? `0 0 8px ${statusColor}` : 'none', animation: isLive ? 'pulse-glow 2s ease-in-out infinite' : 'none' }} />
            {badge && <span style={{ fontSize: 12, fontWeight: 600, padding: '2px 10px', borderRadius: 10, background: `${badge.color}22`, color: badge.color, textTransform: 'uppercase' }}>{badge.label}</span>}
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>{title}</span>
            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{entityId}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            {isLive && <span style={{ fontSize: 11, padding: '3px 10px', borderRadius: 10, background: `${statusColor}22`, color: statusColor, fontWeight: 600, animation: 'pulse-glow 2s ease-in-out infinite' }}>LIVE</span>}
            <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: 20, cursor: 'pointer' }}>×</button>
          </div>
        </div>
        {currentAction && (
          <div style={{ padding: '8px 20px', background: 'rgba(245, 158, 11, 0.08)', borderBottom: '1px solid var(--border)', fontSize: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ color: '#f59e0b', fontWeight: 600 }}>Current:</span>
            <span style={{ color: 'var(--text-secondary)', fontFamily: 'monospace' }}>{currentAction}</span>
          </div>
        )}
        <div ref={scrollRef} onScroll={handleScroll} style={{ flex: 1, overflow: 'auto', padding: '12px 20px', fontFamily: 'monospace', fontSize: 12, lineHeight: 1.6 }}>
          {lines.length === 0 ? <div style={{ color: 'var(--text-muted)', textAlign: 'center', padding: 40 }}>No output yet.</div> : lines.map((line, i) => formatLine(line, i))}
        </div>
        <div style={{ display: 'flex', gap: 16, padding: '8px 20px', borderTop: '1px solid var(--border)', background: 'var(--bg-secondary)', fontSize: 11, color: 'var(--text-muted)' }}>
          <span>Lines: {lines.length}</span><span style={{ marginLeft: 'auto' }}>Click outside or × to close</span>
        </div>
      </div>
    </div>,
    document.body,
  )
}
