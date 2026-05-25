import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'

export interface ChartSeries {
  dataKey: string
  color: string
  label?: string
}

interface MetricChartProps {
  data: Record<string, unknown>[]
  series: ChartSeries[]
  xKey?: string
  height?: number
  formatXTick?: (value: string) => string
  emptyMessage?: string
}

export function MetricChart({
  data, series, xKey = 'timestamp', height = 200, formatXTick, emptyMessage = 'No data available',
}: MetricChartProps) {
  if (data.length === 0) {
    return (
      <div style={{ height, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
        {emptyMessage}
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: -20 }}>
        <defs>
          {series.map((s) => (
            <linearGradient key={s.dataKey} id={`grad-${s.dataKey}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={s.color} stopOpacity={0.4} />
              <stop offset="95%" stopColor={s.color} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        <XAxis dataKey={xKey} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} tickLine={false} axisLine={{ stroke: 'var(--border)' }}
          tickFormatter={formatXTick ?? ((v: string) => new Date(v).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }))}
        />
        <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} tickLine={false} axisLine={{ stroke: 'var(--border)' }} />
        <Tooltip contentStyle={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', color: 'var(--text-primary)', fontSize: 12 }} />
        {series.map((s) => (
          <Area key={s.dataKey} type="monotone" dataKey={s.dataKey} stroke={s.color} fill={`url(#grad-${s.dataKey})`} strokeWidth={2} name={s.label ?? s.dataKey} />
        ))}
      </AreaChart>
    </ResponsiveContainer>
  )
}
