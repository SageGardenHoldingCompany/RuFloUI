import { useState } from 'react'
import { useStore } from '../store'
import { adapter } from '../api'
import { AgentCard } from '../../../modules/data-display/AgentCard'
import { MasterDetail } from '../../../modules/layout/MasterDetail'
import { LiveOutputModal } from '../../../modules/modals/LiveOutputModal'
import { ConfirmDialog } from '../../../modules/modals/ConfirmDialog'
import { Card } from '../../../modules/primitives/Card'
import { Button } from '../../../modules/primitives/Button'
import { StatusBadge } from '../../../modules/primitives/StatusBadge'
import type { Agent } from '../../../adapters/types'

export default function AgentsPanel() {
  const { agents, removeAgent, addLog } = useStore()
  const [selected, setSelected] = useState<Agent | null>(null)
  const [outputAgent, setOutputAgent] = useState<Agent | null>(null)
  const [outputLines, setOutputLines] = useState<{ text: string }[]>([])
  const [confirmTerminate, setConfirmTerminate] = useState<Agent | null>(null)
  const [spawning, setSpawning] = useState(false)
  const [spawnType, setSpawnType] = useState('coder')
  const activeAgents = agents.filter(a => a.status !== 'terminated')

  const handleViewOutput = async (agent: Agent) => {
    setOutputAgent(agent)
    const lines = await adapter.getAgentOutput(agent.id)
    setOutputLines(lines.map(text => ({ text })))
  }

  const handleSpawn = async () => {
    setSpawning(true)
    try {
      const agent = await adapter.spawnAgent(spawnType, `${spawnType}-${Date.now()}`)
      addLog({ level: 'info', message: `Spawned agent ${agent.name}`, source: 'agents' })
    } catch (err) { addLog({ level: 'error', message: `Spawn failed: ${(err as Error).message}`, source: 'agents' }) }
    setSpawning(false)
  }

  const handleTerminate = async (agent: Agent) => {
    try {
      await adapter.terminateAgent(agent.id)
      removeAgent(agent.id)
      addLog({ level: 'info', message: `Terminated ${agent.name}`, source: 'agents' })
      if (selected?.id === agent.id) setSelected(null)
    } catch (err) { addLog({ level: 'error', message: `Terminate failed: ${(err as Error).message}`, source: 'agents' }) }
    setConfirmTerminate(null)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Card title="Spawn Agent" actions={
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <select value={spawnType} onChange={e => setSpawnType(e.target.value)} style={{ padding: '4px 8px', fontSize: 12, background: 'var(--bg-tertiary)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', color: 'var(--text-primary)' }}>
            {['coordinator', 'coder', 'researcher', 'tester', 'reviewer', 'analyst'].map(t => <option key={t} value={t}>{t}</option>)}
          </select>
          <Button size="sm" onClick={handleSpawn} loading={spawning}>Spawn</Button>
        </div>
      }>
        <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>{activeAgents.length} active agent{activeAgents.length !== 1 ? 's' : ''}</div>
      </Card>
      <MasterDetail
        items={activeAgents} selected={selected}
        renderItem={(agent, isSelected) => <AgentCard key={agent.id} agent={agent} selected={isSelected} onClick={() => setSelected(isSelected ? null : agent)} onViewOutput={() => handleViewOutput(agent)} />}
        renderDetail={(agent) => (
          <Card title="Agent Detail">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <StatusBadge status={agent.status} />
              <div style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'monospace' }}>{agent.id}</div>
              {agent.currentTask && <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}><strong style={{ color: 'var(--text-muted)' }}>Task: </strong>{agent.currentTask}</div>}
              <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                <Button size="sm" variant="secondary" onClick={() => handleViewOutput(agent)}>Output</Button>
                <Button size="sm" variant="danger" onClick={() => setConfirmTerminate(agent)}>Terminate</Button>
              </div>
            </div>
          </Card>
        )}
        emptyMessage="No active agents. Spawn one above."
      />
      {outputAgent && <LiveOutputModal title="Agent Output" entityId={outputAgent.id} badge={{ label: outputAgent.type, color: 'var(--accent-cyan)' }} isLive={outputAgent.status === 'working' || outputAgent.status === 'active'} initialLines={outputLines} onClose={() => setOutputAgent(null)} />}
      {confirmTerminate && <ConfirmDialog title="Terminate Agent" message={<>Terminate <strong>{confirmTerminate.name}</strong>?</>} confirmLabel="Terminate" onConfirm={() => handleTerminate(confirmTerminate)} onCancel={() => setConfirmTerminate(null)} />}
    </div>
  )
}
