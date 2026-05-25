import { useEffect, useRef } from 'react'

export interface LogEntry {
  id?: string
  level: 'info' | 'warn' | 'error' | 'debug'
  message: string
  source?: string
  timestamp?: string
}

const LEVEL_COLORS: Record<string, string> = {
  info: 'var(--accent-blue)',
  warn: 'var(--accent-yellow)',
  error: 'var(--accent-red)',
  debug: 'var(--text-muted)',
}

interface LogStreamProps {
  entries: LogEntry[]
  maxHeight?: number
  autoScroll?: boolean
  showSource?: boolean
  showTimestamp?: boolean
}

export function LogStream({ entries, maxHeight = 300, autoScroll = true, showSource = true, showTimestamp = true }: LogStreamProps) {
  const ref = useRef<HTMLDivElement>(null)
  const userScrolledRef = useRef(false)

  useEffect(() => {
    if (autoScroll && !userScrolledRef.current && ref.current) {
      ref.current.scrollTop = ref.current.scrollHeight
    }
  }, [entries, autoScroll])

  const handleScroll = () => {
    if (!ref.current) return
    const { scrollTop, scrollHeight, clientHeight } = ref.current
    userScrolledRef.current = scrollHeight - scrollTop - clientHeight > 40
  }

  return (
    <div ref={ref} onScroll={handleScroll} style={{ maxHeight, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
      {entries.length === 0 ? (
        <div style={{ color: 'var(--text-muted)', fontSize: 12, padding: '12px 0', textAlign: 'center' }}>No log entries yet</div>
      ) : entries.map((entry, i) => (
        <div key={entry.id ?? i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 12, padding: '4px 8px', borderRadius: 'var(--radius)', background: 'var(--bg-primary)' }}>
          <span style={{ color: LEVEL_COLORS[entry.level] ?? 'var(--text-muted)', fontWeight: 600, flexShrink: 0, width: 36, fontSize: 10, textTransform: 'uppercase', lineHeight: '18px' }}>{entry.level}</span>
          {showSource && entry.source && <span style={{ color: 'var(--text-muted)', flexShrink: 0, fontSize: 11, lineHeight: '18px' }}>[{entry.source}]</span>}
          <span style={{ color: 'var(--text-secondary)', flex: 1, lineHeight: '18px', wordBreak: 'break-word' }}>{entry.message}</span>
          {showTimestamp && entry.timestamp && <span style={{ color: 'var(--text-muted)', flexShrink: 0, fontSize: 10, lineHeight: '18px' }}>{new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>}
        </div>
      ))}
    </div>
  )
}
