# Changelog

Design decisions are recorded here. Each entry = one session.
New entries go at the TOP.

---

## 2026-05-25 — Initial Extraction from RuFloUI

**What was built:**
- 13 reusable React modules extracted from RuFloUI (claude-flow dashboard)
- `ISystemAdapter` with 8 universal multi-agent concepts
- `GenericAdapter` + `MockAdapter` templates
- Working example dashboard (Dashboard + AgentsPanel + TasksPanel)
- `/UI` and `/UI-Dashboard` Claude Code skills
- CLAUDE.md with architectural decision trees

**Key decisions:**
- CSS variables over Tailwind/MUI: zero-config portability
- Zustand + sessionStorage: survives tab reload, clears on close
- WebSocket + REST hybrid: REST for initial load, WS for live events
- `createPortal` for all modals: prevents z-index/overflow issues
- `auto-fit minmax(220px, 1fr)` for all entity grids
- Recharts over D3: React-native, responsive containers, TS-friendly
- 200-entry log buffer ceiling

**Not extracted (claude-flow-specific):**
- HiveMind consensus panel
- Neural network status panel
- Agent Viz (JSONL tree visualization)
- Webhook receiver panel
- Telegram bot integration
- `launchSwarmPipeline()` (3-phase multi-agent execution engine)
