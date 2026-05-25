import { useStore } from '../store'
import { StatCard } from '../../../modules/data-display/StatCard'
import { MetricChart } from '../../../modules/data-display/MetricChart'
import { LogStream } from '../../../modules/data-display/LogStream'
import { Card } from '../../../modules/primitives/Card'
import { GridLayout } from '../../../modules/layout/GridLayout'

export default function Dashboard() {
  const { agents, tasks, health, performance, logs } = useStore()
  const runningTasks = tasks.filter(t => t.status === 'in_progress').length
  const activeAgents = agents.filter(a => a.status !== 'terminated').length
  const completedTasks = tasks.filter(t => t.status === 'completed').length
  const statusColor = health?.status === 'healthy' ? 'var(--accent-green)' : health?.status === 'degraded' ? 'var(--accent-yellow)' : 'var(--accent-red)'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <GridLayout minWidth={200}>
        <StatCard label="System Status" value={health?.status ?? 'unknown'} color={statusColor} />
        <StatCard label="Active Agents" value={activeAgents} color="var(--accent-cyan)" delay={50} />
        <StatCard label="Running Tasks" value={runningTasks} color="var(--accent-purple)" delay={100} />
        <StatCard label="Completed Tasks" value={completedTasks} color="var(--accent-green)" delay={150} />
      </GridLayout>
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
        <Card title="Performance">
          <MetricChart data={performance?.history ?? []} series={[
            { dataKey: 'latency', color: 'var(--accent-blue)', label: 'Latency (ms)' },
            { dataKey: 'throughput', color: 'var(--accent-cyan)', label: 'Throughput' },
          ]} />
        </Card>
        <Card title="Activity Log"><LogStream entries={logs} maxHeight={220} /></Card>
      </div>
      {health?.checks && health.checks.length > 0 && (
        <Card title="Health Checks">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {health.checks.map((check, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}>
                <span style={{ color: check.status === 'pass' ? 'var(--accent-green)' : check.status === 'warn' ? 'var(--accent-yellow)' : 'var(--accent-red)', fontWeight: 700, width: 16 }}>{check.status === 'pass' ? '✓' : check.status === 'warn' ? '⚠' : '✗'}</span>
                <span style={{ color: 'var(--text-secondary)', minWidth: 140 }}>{check.name}</span>
                <span style={{ color: 'var(--text-muted)' }}>{check.detail}</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}
