# UI-Dashboard — Entombed Context

This file is the persistent memory for all `/UI-Dashboard` skill sessions.
Every time you invoke `/UI-Dashboard`, you inherit everything written here.
**Never delete this file. Append to CHANGELOG.md instead of editing history.**

---

## Origin Story

This library was extracted from **RuFloUI** — a production React 19 dashboard for
claude-flow multi-agent orchestration. Every pattern here was battle-tested in that
system before being generalized. The "why" behind each decision is documented in the
decision trees below.

**RuFloUI repo**: https://github.com/sagegardenholdingcompany/rufloui  
**Extracted**: 2026-05-25, Session: conversation with Tolani Oyefule

---

## What This Repo Is

A **plug-and-play dashboard module library** for multi-agent systems:

1. **`modules/`** — Self-contained React components (no CSS framework, no internal coupling)
2. **`adapters/`** — 8 universal interfaces every multi-agent system shares
3. **`examples/generic/`** — Working dashboard using MockAdapter (no backend needed)
4. **`skills/`** — Claude Code slash commands for building dashboards in future sessions

---

## Decision Trees

### Decision Tree 1: Styling

```
Do you need CSS-in-JS or a component library?
└── NO:
    ├── Components must be copy-pasteable without build tool config changes
    ├── CSS variables allow full theme override at :root
    ├── Dark-only dashboards rarely need responsive utility classes
    └── Solution: Inline CSSProperties + CSS custom properties in global.css

Rule: Every color is a CSS variable. Never hardcode hex in components.
Exception: Status/type color maps (these are data, not theme tokens).
```

CSS Variable Naming:
- `--bg-*` background layers (primary=darkest, card=lighter)
- `--text-*` hierarchy (primary=bright, secondary=medium, muted=dim)
- `--accent-*` semantic colors (blue, cyan, green, yellow, red, purple, pink, orange)
- `--glow-*` box-shadow glow presets
- `--radius` / `--radius-lg` border radius tokens
- `--transition` standard transition speed

---

### Decision Tree 2: State Management

```
Which state library?
├── Redux: Too much boilerplate
├── Context: Re-renders entire tree
├── Jotai/Recoil: Overkill for flat domain slices
└── Zustand ✓
    ├── Minimal boilerplate, slice-based, excellent TypeScript inference
    ├── Persistence: sessionStorage (not localStorage)
    │   └── Why sessionStorage?
    │       ├── Survives page reload within the same tab
    │       └── Clears on tab close — prevents stale agent state pollution
    └── partialize(): exclude transient state from persistence
```

Store slice pattern:
```typescript
setAgents: (agents) => set({ agents }),
addAgent: (agent) => set((s) => ({ agents: [...s.agents, agent] })),
updateAgent: (id, patch) => set((s) => ({ agents: s.agents.map(a => a.id === id ? {...a, ...patch} : a) })),
```

---

### Decision Tree 3: Real-time Transport

```
REST only? SSE only? WebSocket only?
└── Hybrid: REST + WebSocket ✓
    ├── REST for initial load (reliable, retryable, cacheable)
    ├── WebSocket for live events (low latency, essential for output streaming)
    ├── 30s health poll as heartbeat (detects silent WS disconnects)
    └── subscribeToEvents() hides transport — swap WS/SSE/polling freely
```

Reconnect pattern:
```typescript
let retries = 0
const connect = () => {
  const ws = new WebSocket(url)
  ws.onclose = () => { if (retries < 50) setTimeout(connect, Math.min(1000 * 2 ** retries++, 30000)) }
  ws.onmessage = (e) => { retries = 0; handler(JSON.parse(e.data)) }
}
```

---

### Decision Tree 4: Modal Pattern

```
How to render modals?
├── CSS z-index: Fails when parent has overflow:hidden or transform
└── createPortal(modal, document.body) ✓
    └── Renders at document root — no ancestor can clip or block it
        Portal still participates in React event bubbling (stopPropagation works)
```

```tsx
return createPortal(
  <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 1000 }}>
    <div onClick={e => e.stopPropagation()}>{children}</div>
  </div>,
  document.body
)
```

---

### Decision Tree 5: Log Buffer

```
How many log entries in memory?
└── 200-500 entries ✓
    └── sessionStorage ~5MB limit; ~200 bytes/entry; recent logs matter most
        Circular buffer: logs: [...state.logs.slice(-199), newEntry]
```

---

### Decision Tree 6: Grid Layout

```
N agents/cards without knowing N at build time?
└── CSS auto-fit minmax ✓
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))'
    └── Self-adjusts 1→N items, no JS, no media queries
        220px = minimum that fits meaningful card content
```

---

### Decision Tree 7: Color Semantics

```
Color-code status?
└── Semantic mapping: status → CSS variable ✓
    active/healthy/completed → --accent-green ("good")
    working/pending/paused   → --accent-yellow ("in progress")
    error/failed/unhealthy   → --accent-red ("bad")
    idle/saved               → --accent-blue ("waiting")
    └── Terminal conventions everyone knows. Zero learning curve.

Type colors (agent roles) → distinct non-semantic colors
    coordinator=purple, coder=green, researcher=blue, tester=yellow, reviewer=red
    Never reuse semantic colors for type labels.
```

---

### Decision Tree 8: Chart Library

```
D3.js vs Recharts?
└── Recharts ✓
    ├── React-native: declarative JSX, no DOM refs
    ├── Built-in ResponsiveContainer
    ├── TypeScript-friendly
    └── ~10KB gzipped for AreaChart + axes

Standard setup:
- <ResponsiveContainer width="100%" height={N}>
- linearGradient fills: opacity 0.4 at top → 0 at bottom
- Tooltip: background=var(--bg-secondary), border=var(--border), fontSize=12
- Axis ticks: fill=var(--text-muted), fontSize=11
```

---

### Decision Tree 9: Auto-scroll

```
Auto-scroll live output?
└── Conditional auto-scroll with manual override ✓
    Problem: user scrolls up to read history → don't yank back
    Solution:
      const autoScrollRef = useRef(true)
      const handleScroll = () => {
        autoScrollRef.current = scrollHeight - scrollTop - clientHeight < 40
      }
      useEffect(() => {
        if (autoScrollRef.current) el.scrollTop = el.scrollHeight
      }, [lines])
    40px threshold = "close enough to bottom to be following"
```

---

## Module Catalog

| Need | Module | Key Props |
|---|---|---|
| Full app shell | `SidebarLayout` | navGroups, activeId, onNavigate, wsStatus |
| Responsive card grid | `GridLayout` | minWidth, gap |
| Left grid + right detail | `MasterDetail` | items, selected, renderItem, renderDetail |
| Metric number + icon | `StatCard` | label, value, icon, color, delay |
| Time-series chart | `MetricChart` | data, series[{dataKey, color}] |
| Color-coded log feed | `LogStream` | entries[{level, message, source}] |
| Entity card with status glow | `AgentCard` | agent, selected, onClick, onViewOutput |
| Status-column board | `KanbanBoard` | items, columns[{key, label, statuses}], renderCard |
| Console streaming modal | `LiveOutputModal` | entityId, initialLines, subscribeToLines, onClose |
| Confirm/cancel dialog | `ConfirmDialog` | title, message, onConfirm, onCancel |
| Scalar progress bar | `ProgressBar` | value, warnAt, dangerAt |
| Status dot + label | `StatusBadge` | status, colorMap? |
| Click action | `Button` | variant, size, loading, onClick |
| Content container | `Card` | title, actions |

### Module Selection Decision Tree

```
Building a new panel?
├── Need navigation shell? → SidebarLayout
├── List of entities? → GridLayout + AgentCard (or MasterDetail for detail view)
├── Task/job status? → KanbanBoard
├── Metrics over time? → MetricChart
├── A stat number? → StatCard
├── Live streaming output? → LiveOutputModal + subscribeToLines
├── Log/event feed? → LogStream
├── User confirmation? → ConfirmDialog
└── Everything else → compose Button + Card + StatusBadge
```

---

## The 8 Universal Adapter Concepts

Every multi-agent system has these. `ISystemAdapter` in `adapters/types.ts` formalizes them:

```
1. Agent Registry  — who is running, type, status
2. Task Queue      — what work exists, what state
3. Workflow Engine — ordered steps with dependencies
4. Topology/Swarm — how agents are organized
5. Memory Store   — shared knowledge between agents
6. Session Manager — named snapshots of state
7. Event Bus      — real-time push of changes
8. Health Monitor — system liveness + subsystem checks
```

Implementing for a new system: ~200 lines of glue code in GenericAdapter subclass.

Normalization: `const list = Array.isArray(data) ? data : data.items ?? []`

---

## Adding a New Panel

1. Identify data shape → which entities?
2. Walk module selection tree → pick modules
3. Wire adapter → which `ISystemAdapter` methods?
4. Wire events → which `DashboardEvent` types?
5. Add store slice (setX, addX, updateX)
6. Add NavItem to NAV_GROUPS in App.tsx
7. Update CHANGELOG.md

---

## File Map

```
modules/
├── theme/global.css        CSS variables
├── primitives/             Button, Card, StatusBadge, ProgressBar
├── data-display/           StatCard, MetricChart, LogStream, AgentCard
├── layout/                 SidebarLayout, GridLayout, MasterDetail
├── modals/                 ConfirmDialog, LiveOutputModal
└── boards/                 KanbanBoard

adapters/
├── types.ts               8 core interfaces + DashboardEvent union
└── generic.ts             GenericAdapter + MockAdapter

examples/generic/          Working example dashboard
├── App.tsx                SidebarLayout + routing
├── store.ts               Zustand store
├── api.ts                 Adapter instantiation (swap here)
└── pages/                 Dashboard, AgentsPanel, TasksPanel

skills/
├── ui/SKILL.md            /UI skill
└── ui-dashboard/SKILL.md  /UI-Dashboard skill
```

---

See `CHANGELOG.md` for session-by-session design decisions.
