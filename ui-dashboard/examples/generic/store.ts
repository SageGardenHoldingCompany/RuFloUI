import { create } from 'zustand'
import type { Agent, Task, HealthStatus, PerformanceMetrics } from '../../adapters/types'
import type { LogEntry } from '../../modules/data-display/LogStream'

interface DashboardStore {
  agents: Agent[]; tasks: Task[]; health: HealthStatus | null; performance: PerformanceMetrics | null; logs: LogEntry[]
  setAgents: (agents: Agent[]) => void
  addAgent: (agent: Agent) => void
  updateAgent: (id: string, patch: Partial<Agent>) => void
  removeAgent: (id: string) => void
  setTasks: (tasks: Task[]) => void
  addTask: (task: Task) => void
  updateTask: (id: string, patch: Partial<Task>) => void
  setHealth: (health: HealthStatus) => void
  setPerformance: (metrics: PerformanceMetrics) => void
  addLog: (entry: Omit<LogEntry, 'id'>) => void
}

export const useStore = create<DashboardStore>((set) => ({
  agents: [], tasks: [], health: null, performance: null, logs: [],
  setAgents: (agents) => set({ agents }),
  addAgent: (agent) => set((s) => ({ agents: [...s.agents, agent] })),
  updateAgent: (id, patch) => set((s) => ({ agents: s.agents.map(a => a.id === id ? { ...a, ...patch } : a) })),
  removeAgent: (id) => set((s) => ({ agents: s.agents.filter(a => a.id !== id) })),
  setTasks: (tasks) => set({ tasks }),
  addTask: (task) => set((s) => ({ tasks: [...s.tasks, task] })),
  updateTask: (id, patch) => set((s) => ({ tasks: s.tasks.map(t => t.id === id ? { ...t, ...patch } : t) })),
  setHealth: (health) => set({ health }),
  setPerformance: (performance) => set({ performance }),
  addLog: (entry) => set((s) => ({ logs: [...s.logs.slice(-199), { ...entry, id: String(Date.now()), timestamp: new Date().toISOString() }] })),
}))
