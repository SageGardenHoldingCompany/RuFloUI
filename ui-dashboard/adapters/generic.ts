import type { ISystemAdapter, Agent, Task, Workflow, HealthStatus, PerformanceMetrics, DashboardEvent } from './types'

export class GenericAdapter implements ISystemAdapter {
  protected baseUrl: string
  private wsUrl: string

  constructor(baseUrl = '/api', wsUrl?: string) {
    this.baseUrl = baseUrl
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    this.wsUrl = wsUrl ?? `${proto}//${window.location.host}/ws`
  }

  protected async request<T>(path: string, options?: RequestInit): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, { headers: { 'Content-Type': 'application/json' }, ...options })
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
    return res.json() as Promise<T>
  }

  async listAgents(): Promise<Agent[]> {
    // TODO: replace with your system's agent list endpoint
    const data = await this.request<{ agents: Agent[] } | Agent[]>('/agents')
    return Array.isArray(data) ? data : data.agents
  }

  async spawnAgent(type: string, name: string): Promise<Agent> {
    // TODO: replace with your system's agent spawn endpoint
    return this.request<Agent>('/agents', { method: 'POST', body: JSON.stringify({ type, name }) })
  }

  async terminateAgent(id: string): Promise<void> {
    // TODO: replace with your system's agent termination endpoint
    await this.request(`/agents/${id}/terminate`, { method: 'POST' })
  }

  async getAgentOutput(id: string): Promise<string[]> {
    // TODO: replace with your system's agent output endpoint
    const data = await this.request<{ lines: string[] }>(`/agents/${id}/output`)
    return data.lines ?? []
  }

  async listTasks(): Promise<Task[]> {
    // TODO: replace with your system's task list endpoint
    const data = await this.request<{ tasks: Task[] } | Task[]>('/tasks')
    return Array.isArray(data) ? data : data.tasks
  }

  async createTask(title: string, description: string, priority: Task['priority'] = 'normal'): Promise<Task> {
    // TODO: replace with your system's task creation endpoint
    return this.request<Task>('/tasks', { method: 'POST', body: JSON.stringify({ title, description, priority }) })
  }

  async assignTask(taskId: string, agentId: string): Promise<void> {
    // TODO: replace with your system's task assignment endpoint
    await this.request(`/tasks/${taskId}/assign`, { method: 'POST', body: JSON.stringify({ agentId }) })
  }

  async cancelTask(taskId: string): Promise<void> {
    // TODO: replace with your system's task cancellation endpoint
    await this.request(`/tasks/${taskId}/cancel`, { method: 'POST' })
  }

  async listWorkflows(): Promise<Workflow[]> {
    // TODO: replace with your system's workflow list endpoint
    const data = await this.request<{ workflows: Workflow[] } | Workflow[]>('/workflows')
    return Array.isArray(data) ? data : data.workflows
  }

  async getHealth(): Promise<HealthStatus> {
    // TODO: replace with your system's health endpoint
    return this.request<HealthStatus>('/system/health')
  }

  async getPerformanceMetrics(): Promise<PerformanceMetrics> {
    // TODO: replace with your system's metrics endpoint
    return this.request<PerformanceMetrics>('/performance/metrics')
  }

  subscribeToEvents(handler: (event: DashboardEvent) => void): () => void {
    // TODO: if your system uses SSE instead of WebSocket, replace with EventSource
    const ws = new WebSocket(this.wsUrl)
    ws.onmessage = (event) => {
      try { handler(JSON.parse(event.data) as DashboardEvent) } catch { /* ignore malformed frames */ }
    }
    ws.onerror = (err) => console.warn('[GenericAdapter] WebSocket error', err)
    return () => ws.close()
  }
}

export class MockAdapter implements ISystemAdapter {
  private handlers: Array<(event: DashboardEvent) => void> = []

  async listAgents(): Promise<Agent[]> {
    return [
      { id: 'agent-1', name: 'Coordinator', type: 'coordinator', status: 'active', createdAt: new Date().toISOString(), metrics: { tasksCompleted: 3, errorRate: 0, avgResponseTime: 1200 } },
      { id: 'agent-2', name: 'Coder-1', type: 'coder', status: 'working', createdAt: new Date().toISOString(), currentAction: 'Edit src/index.ts' },
      { id: 'agent-3', name: 'Researcher-1', type: 'researcher', status: 'idle', createdAt: new Date().toISOString() },
    ]
  }

  async spawnAgent(type: string, name: string): Promise<Agent> {
    const agent: Agent = { id: `agent-${Date.now()}`, name, type, status: 'idle', createdAt: new Date().toISOString() }
    this.emit({ type: 'agent:added', payload: agent })
    return agent
  }

  async terminateAgent(id: string): Promise<void> { this.emit({ type: 'agent:removed', payload: { id } }) }
  async getAgentOutput(_id: string): Promise<string[]> { return ['[Tool] Read src/index.ts', '[Result] File read successfully', '[Tool] Edit src/index.ts'] }

  async listTasks(): Promise<Task[]> {
    return [
      { id: 'task-1', title: 'Implement auth module', description: 'Add JWT authentication', status: 'in_progress', priority: 'high', assignedTo: 'agent-2', createdAt: new Date().toISOString() },
      { id: 'task-2', title: 'Write unit tests', description: 'Cover auth module', status: 'pending', priority: 'normal', createdAt: new Date().toISOString() },
      { id: 'task-3', title: 'Code review pass', description: 'Review PR #42', status: 'completed', priority: 'normal', createdAt: new Date().toISOString(), completedAt: new Date().toISOString() },
    ]
  }

  async createTask(title: string, description: string, priority: Task['priority'] = 'normal'): Promise<Task> {
    const task: Task = { id: `task-${Date.now()}`, title, description, priority, status: 'pending', createdAt: new Date().toISOString() }
    this.emit({ type: 'task:added', payload: task })
    return task
  }

  async assignTask(_taskId: string, _agentId: string): Promise<void> {}
  async cancelTask(_taskId: string): Promise<void> {}
  async listWorkflows(): Promise<Workflow[]> { return [] }

  async getHealth(): Promise<HealthStatus> {
    return { status: 'healthy', uptime: '2h 14m', checks: [{ name: 'Database', status: 'pass', detail: 'Connected' }, { name: 'Message Bus', status: 'pass', detail: 'Active' }] }
  }

  async getPerformanceMetrics(): Promise<PerformanceMetrics> {
    const now = Date.now()
    return {
      latency: { avg: 120, p95: 340, p99: 580 }, throughput: 42, errorRate: 0.02,
      history: Array.from({ length: 12 }, (_, i) => ({ timestamp: new Date(now - (11 - i) * 60000).toISOString(), latency: 80 + Math.random() * 80, throughput: 30 + Math.random() * 30 })),
    }
  }

  subscribeToEvents(handler: (event: DashboardEvent) => void): () => void {
    this.handlers.push(handler)
    return () => { this.handlers = this.handlers.filter(h => h !== handler) }
  }

  private emit(event: DashboardEvent) { this.handlers.forEach(h => h(event)) }
}
