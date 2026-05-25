/**
 * Core adapter interfaces for multi-agent dashboard systems.
 * These 8 concepts are universal across all multi-agent frameworks.
 * Implement ISystemAdapter for your backend to drive this library.
 */

export interface Agent {
  id: string
  name: string
  type: string
  status: 'idle' | 'active' | 'working' | 'error' | 'terminated'
  createdAt: string
  lastActivity?: string
  currentTask?: string
  currentAction?: string
  metrics?: { tasksCompleted: number; errorRate: number; avgResponseTime: number }
}

export interface Task {
  id: string
  title: string
  description: string
  status: 'pending' | 'in_progress' | 'completed' | 'failed' | 'cancelled'
  priority: 'low' | 'normal' | 'high' | 'critical'
  assignedTo?: string
  createdAt: string
  completedAt?: string
  result?: string
}

export interface WorkflowStep {
  id: string
  name: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  agent?: string
  detail?: string
}

export interface Workflow {
  id: string
  name: string
  status: 'draft' | 'running' | 'completed' | 'failed' | 'cancelled'
  steps: WorkflowStep[]
  createdAt: string
  completedAt?: string
}

export interface MemoryEntry {
  key: string
  value: string
  namespace: string
  tags: string[]
  createdAt: string
  updatedAt: string
}

export interface Session {
  id: string
  name: string
  status: 'active' | 'saved' | 'restored'
  createdAt: string
}

export interface HealthCheck {
  name: string
  status: 'pass' | 'warn' | 'fail'
  detail: string
}

export interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy'
  uptime?: string
  checks?: HealthCheck[]
}

export interface PerformancePoint {
  timestamp: string
  latency: number
  throughput: number
}

export interface PerformanceMetrics {
  latency: { avg: number; p95: number; p99: number }
  throughput: number
  errorRate: number
  history: PerformancePoint[]
}

export type DashboardEvent =
  | { type: 'agent:added'; payload: Agent }
  | { type: 'agent:updated'; payload: Partial<Agent> & { id: string } }
  | { type: 'agent:removed'; payload: { id: string } }
  | { type: 'agent:output'; payload: { agentId: string; line: string } }
  | { type: 'task:added'; payload: Task }
  | { type: 'task:updated'; payload: Partial<Task> & { id: string } }
  | { type: 'task:output'; payload: { id: string; content: string; type?: string } }
  | { type: 'workflow:added'; payload: Workflow }
  | { type: 'workflow:updated'; payload: Partial<Workflow> & { id: string } }
  | { type: 'system:health'; payload: HealthStatus }
  | { type: 'performance:metrics'; payload: PerformanceMetrics }
  | { type: 'log'; payload: { level: string; message: string; source?: string } }

export interface ISystemAdapter {
  listAgents(): Promise<Agent[]>
  spawnAgent(type: string, name: string): Promise<Agent>
  terminateAgent(id: string): Promise<void>
  getAgentOutput(id: string): Promise<string[]>
  listTasks(): Promise<Task[]>
  createTask(title: string, description: string, priority?: Task['priority']): Promise<Task>
  assignTask(taskId: string, agentId: string): Promise<void>
  cancelTask(taskId: string): Promise<void>
  listWorkflows(): Promise<Workflow[]>
  getHealth(): Promise<HealthStatus>
  getPerformanceMetrics(): Promise<PerformanceMetrics>
  subscribeToEvents(handler: (event: DashboardEvent) => void): () => void
}
