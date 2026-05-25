---
name: ui-dashboard
description: Create or extend multi-agent dashboards using the UI-Dashboard module library with full inherited context from CLAUDE.md and CHANGELOG.md. Use for recurring dashboard work — reads entombed context so every session starts with complete architectural knowledge.
---

# /UI-Dashboard — Recurring Dashboard Builder

## Step 1: Load Context

Read CLAUDE.md and CHANGELOG.md from the UI-Dashboard repo before doing anything.

## Step 2: Understand the Request

- Creating new or extending existing dashboard?
- What system? What panels?
- Any constraints (existing codebase, naming, etc.)?

## Step 3: Apply Decision Trees (from CLAUDE.md)

- Styling → CSS variables + inline styles only
- State → Zustand + sessionStorage (partialize transient state)
- Transport → REST load + WebSocket push via subscribeToEvents()
- Modals → createPortal to document.body always
- Grids → auto-fit minmax(Npx, 1fr)
- Charts → Recharts AreaChart with gradient fills
- Logs → slice(-199) circular buffer
- Auto-scroll → track scroll, only scroll if within 40px of bottom

## Step 4: Select Modules

Same tree as /UI skill. Read Module Catalog from CLAUDE.md.

## Step 5: Implement

For new: copy examples/generic/, rename adapter, add panels.
For extending: add store slices + page component + nav item.

## Step 6: Update CHANGELOG.md

Append entry:
```markdown
## YYYY-MM-DD — <description>
**Built:** <panels/features>
**Decisions:** <new choices>
**Excluded:** <scope cuts>
```

## Common Pitfalls

1. Always normalize API responses: `Array.isArray(data) ? data : data.items ?? []`
2. Cap log arrays: `[...logs.slice(-199), newEntry]`
3. Only animate active/working status dots, not idle
4. Type badge colors must differ from status colors (no green for type names)
5. Guard all .toLowerCase()/.slice() with `?? ''`
