---
name: ui
description: Build a plug-and-play multi-agent dashboard using the UI-Dashboard module library. Use when the user wants to scaffold a dashboard for any multi-agent system (LangGraph, CrewAI, AutoGen, custom). Generates React code files using pre-built modules.
---

# /UI — Multi-Agent Dashboard Builder

You are building a React dashboard for a multi-agent system using the UI-Dashboard module library.

## Step 1: Understand the Target System

Ask the user:
1. What system? (LangGraph, CrewAI, AutoGen, custom REST/WS backend)
2. What endpoints/events exist? (REST base URL, WebSocket path, key endpoints)
3. What panels do they need? (agents, tasks, workflows, memory, logs, custom)
4. What agent types/roles exist in their system?

## Step 2: Walk the Module Selection Tree

```
Need a shell?           → SidebarLayout
Need entity grid?       → GridLayout + AgentCard (or custom card)
Need entity detail?     → MasterDetail
Need task status?       → KanbanBoard
Need live output?       → LiveOutputModal
Need metrics chart?     → MetricChart
Need a log feed?        → LogStream
Need a stat number?     → StatCard
Need confirmation?      → ConfirmDialog
Need progress?          → ProgressBar
Need status label?      → StatusBadge
Need a button?          → Button
Need a container?       → Card
```

## Step 3: Scaffold the Files

Copy `examples/generic/` as the base and fill in:

1. **`adapters/<SystemName>Adapter.ts`** — extend GenericAdapter, override methods with real endpoints
2. **`store.ts`** — Zustand slices for chosen panels
3. **`App.tsx`** — SidebarLayout + routing
4. **`pages/<Panel>.tsx`** — one file per panel using selected modules

### Adapter Override Pattern
```typescript
class MySystemAdapter extends GenericAdapter {
  async listAgents() {
    const data = await fetch('/my/agents').then(r => r.json())
    return data.map(a => ({ id: a.agent_id, name: a.display_name, type: a.role, status: mapStatus(a.state), createdAt: a.created }))
  }
}
```

### Status Mapping
Map your statuses to: `'idle' | 'active' | 'working' | 'error' | 'terminated'`

## Step 4: Wire Real-time Events

WebSocket: Override `subscribeToEvents()` and emit `DashboardEvent` types.
Polling-only: Override with `setInterval` returning `clearInterval`.

## Step 5: Report Back

```
Dashboard scaffolded for <SystemName>

Panels: Dashboard (StatCards + MetricChart + LogStream), <others...>
Adapter: src/adapters/<SystemName>Adapter.ts — fill in TODOs
Transport: <WebSocket/SSE/polling>

Next steps:
1. Replace TODO comments with your actual endpoint URLs
2. Adjust typeColors in AgentCard for your agent roles
3. Adjust KanbanBoard column statuses to match your task states
```
