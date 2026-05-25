# UI-Dashboard

Plug-and-play React dashboard module library for multi-agent AI systems.

Extracted from [RuFloUI](https://github.com/sagegardenholdingcompany/rufloui) and generalized into reusable building blocks.

## Quick Start

```bash
npm install
npm run dev  # Runs the generic example dashboard with mock data
```

## Module Overview

| Module | What it does |
|---|---|
| `SidebarLayout` | Full app shell: sidebar nav + header + main |
| `GridLayout` | Auto-fit responsive card grid (no media queries) |
| `MasterDetail` | Left grid + right detail panel |
| `StatCard` | Big metric number with icon and accent color |
| `MetricChart` | Recharts AreaChart with gradient fills |
| `LogStream` | Auto-scroll log feed with level colors |
| `AgentCard` | Status-glow entity card with memory bar |
| `KanbanBoard` | N-column status board (fully generic) |
| `LiveOutputModal` | Streaming console output portal modal |
| `ConfirmDialog` | Portal confirm/cancel dialog |
| `ProgressBar` | Threshold-colored progress indicator |
| `StatusBadge` | Dot + label with semantic color map |
| `Button` | 4 variants, 2 sizes, loading state |
| `Card` | Header/actions/body container |

## Building a Dashboard for Your System

1. Copy `examples/generic/` into your project
2. Open `examples/generic/api.ts` and swap `MockAdapter` for `GenericAdapter`
3. Override the adapter methods to match your system's API
4. Wire `subscribeToEvents()` to your WebSocket or SSE endpoint

See `adapters/generic.ts` for the full template with `// TODO:` markers.

## Claude Code Skills

```bash
mkdir -p ~/.claude/skills/ui ~/.claude/skills/ui-dashboard
cp ui-dashboard/skills/ui/SKILL.md ~/.claude/skills/ui/SKILL.md
cp ui-dashboard/skills/ui-dashboard/SKILL.md ~/.claude/skills/ui-dashboard/SKILL.md
```

Then: `/UI` to scaffold a new dashboard, `/UI-Dashboard` for recurring work.

## Design Principles

All decisions are in `CLAUDE.md`. Short version:

- No CSS framework — inline styles + CSS variables
- Zustand + sessionStorage — tab-scoped persistence
- REST + WebSocket hybrid — REST for load, WS for live events
- `createPortal` for modals — never z-index fights
- `auto-fit minmax` grids — responsive without media queries
- Circular log buffer — 200 entries max
- Semantic color mapping — green=active, yellow=working, red=error
