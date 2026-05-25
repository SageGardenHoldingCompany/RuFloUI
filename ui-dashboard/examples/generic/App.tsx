import { useEffect, useState } from 'react'
import { SidebarLayout } from '../../modules/layout/SidebarLayout'
import type { NavGroup } from '../../modules/layout/SidebarLayout'
import { adapter } from './api'
import { useStore } from './store'
import Dashboard from './pages/Dashboard'
import AgentsPanel from './pages/AgentsPanel'
import TasksPanel from './pages/TasksPanel'

const NAV_GROUPS: NavGroup[] = [
  { title: 'Overview', items: [{ id: 'dashboard', label: 'Dashboard' }] },
  { title: 'Orchestration', items: [{ id: 'agents', label: 'Agents' }, { id: 'tasks', label: 'Tasks' }] },
]

export default function App() {
  const [page, setPage] = useState('dashboard')
  const [wsStatus, setWsStatus] = useState<'connected' | 'reconnecting' | 'disconnected'>('disconnected')
  const { setAgents, setTasks, setHealth, setPerformance, addAgent, updateAgent, removeAgent, addTask, updateTask, addLog } = useStore()

  useEffect(() => {
    Promise.allSettled([
      adapter.listAgents().then(setAgents),
      adapter.listTasks().then(setTasks),
      adapter.getHealth().then(setHealth),
      adapter.getPerformanceMetrics().then(setPerformance),
    ]).then(() => addLog({ level: 'info', message: 'Dashboard initialized', source: 'app' }))
  }, [])

  useEffect(() => {
    setWsStatus('reconnecting')
    const unsub = adapter.subscribeToEvents((event) => {
      switch (event.type) {
        case 'agent:added': addAgent(event.payload); break
        case 'agent:updated': updateAgent(event.payload.id, event.payload); break
        case 'agent:removed': removeAgent(event.payload.id); break
        case 'task:added': addTask(event.payload); break
        case 'task:updated': updateTask(event.payload.id, event.payload); break
        case 'system:health': setHealth(event.payload); break
        case 'performance:metrics': setPerformance(event.payload); break
        case 'log': addLog({ level: event.payload.level as 'info', message: event.payload.message, source: event.payload.source }); break
      }
    })
    setWsStatus('connected')
    return unsub
  }, [])

  const renderPage = () => {
    switch (page) {
      case 'dashboard': return <Dashboard />
      case 'agents': return <AgentsPanel />
      case 'tasks': return <TasksPanel />
      default: return <Dashboard />
    }
  }

  return (
    <SidebarLayout title="AgentDash" subtitle="Multi-Agent Dashboard" navGroups={NAV_GROUPS} activeId={page} onNavigate={setPage} wsStatus={wsStatus}>
      {renderPage()}
    </SidebarLayout>
  )
}
