import { useState } from 'react'
import { useStore } from '../store'
import { adapter } from '../api'
import { KanbanBoard, getPriorityBadgeStyle } from '../../../modules/boards/KanbanBoard'
import { Card } from '../../../modules/primitives/Card'
import { Button } from '../../../modules/primitives/Button'
import type { KanbanColumn } from '../../../modules/boards/KanbanBoard'
import type { Task } from '../../../adapters/types'

const COLUMNS: KanbanColumn<Task>[] = [
  { key: 'pending', label: 'Pending', statuses: ['pending'], accentColor: 'var(--accent-blue)' },
  { key: 'in_progress', label: 'In Progress', statuses: ['in_progress'], accentColor: 'var(--accent-yellow)' },
  { key: 'completed', label: 'Completed', statuses: ['completed'], accentColor: 'var(--accent-green)' },
  { key: 'failed', label: 'Failed / Cancelled', statuses: ['failed', 'cancelled'], accentColor: 'var(--accent-red)' },
]

function formatTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  if (diff < 60000) return 'just now'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`
  return new Date(iso).toLocaleDateString()
}

export default function TasksPanel() {
  const { tasks, addTask, addLog } = useStore()
  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<Task['priority']>('normal')
  const [creating, setCreating] = useState(false)

  const handleCreate = async () => {
    if (!title.trim()) return
    setCreating(true)
    try {
      const task = await adapter.createTask(title.trim(), description.trim(), priority)
      addTask(task)
      addLog({ level: 'info', message: `Created task: ${task.title}`, source: 'tasks' })
      setTitle(''); setDescription(''); setShowForm(false)
    } catch (err) { addLog({ level: 'error', message: `Create failed: ${(err as Error).message}`, source: 'tasks' }) }
    setCreating(false)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <Card title="Tasks" actions={<Button size="sm" variant="secondary" onClick={() => setShowForm(v => !v)}>{showForm ? 'Cancel' : '+ New Task'}</Button>}>
        {showForm ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div><label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Title</label><input value={title} onChange={e => setTitle(e.target.value)} placeholder="Task title" style={{ width: '100%' }} /></div>
              <div><label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Priority</label><select value={priority} onChange={e => setPriority(e.target.value as Task['priority'])} style={{ width: '100%' }}>{['low', 'normal', 'high', 'critical'].map(p => <option key={p} value={p}>{p}</option>)}</select></div>
              <div style={{ gridColumn: '1 / -1' }}><label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>Description</label><textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="What should be done?" style={{ width: '100%', minHeight: 60, resize: 'vertical' }} /></div>
            </div>
            <Button size="sm" onClick={handleCreate} loading={creating} disabled={!title.trim()}>Create Task</Button>
          </div>
        ) : <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>{tasks.length} total tasks &middot; {tasks.filter(t => t.status === 'in_progress').length} running</div>}
      </Card>
      <KanbanBoard items={tasks} columns={COLUMNS} emptyMessage="None" renderCard={(task) => (
        <div key={task.id} style={{ padding: 12, background: 'var(--bg-card)', borderRadius: 'var(--radius)', border: `1px solid ${task.status === 'in_progress' ? 'var(--accent-cyan)' : 'var(--border)'}`, fontSize: 13 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
            {task.status === 'in_progress' && <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--accent-cyan)', animation: 'pulse-glow 2s ease infinite', flexShrink: 0 }} />}
            <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{task.title}</span>
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <span style={getPriorityBadgeStyle(task.priority)}>{task.priority}</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{formatTime(task.createdAt)}</span>
          </div>
        </div>
      )} />
    </div>
  )
}
