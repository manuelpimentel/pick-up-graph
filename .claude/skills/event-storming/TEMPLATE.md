# Event Storming — Templates

Two artifacts. Keep them at different granularities so nothing is said twice:

- **Per-flow storm** (`docs/event-storming/<slug>.md`) — the full model.
- **Index + changelog** (`docs/event-storming/README.md`) — a *thin* roster that links into the flows. It must **not** re-narrate events; if it starts describing the timeline, it's drifting into the flow file's job.

---

## Per-flow storm — `docs/event-storming/<slug>.md`

```md
# Event Storm — <Flow name>

- **Scope:** <flow / cross-BC>  ·  **Level:** Big Picture | Process | Design
- **Bounded contexts:** <Operations, Sales, …>
- **Status:** draft | active | stable
- **Last session:** <YYYY-MM-DD>

## Timeline

> Past-tense 🟧 events left→right. ⭐ marks pivotal events that open a new phase.

### Phase: <e.g. Quoting>

#### ⭐ <Domain Event, past tense>        <!-- e.g. Itinerary Confirmed -->
- 🟦 **Command:** <Confirm Itinerary>
- 🟨 **Actor:** <Dispatcher>
- 📦 **Aggregate:** «<Itinerary>»
- 🟩 **Read model:** <Operations Calendar — what the actor reads to decide>
- 🟪 **Policy:** whenever <this event> → <next command / reaction>
- 🩷 **External:** <Pricing, email provider, …>  (or —)
- 🟥 **Hotspot:** <open question / conflict>  (or —)

#### <next event…>

## Hotspots (open)

| # | Event | Question / conflict | Status |
|---|-------|---------------------|--------|
| 1 | … | … | open |

## Harvest  <!-- suggest & hand off; do not auto-edit other files -->

- **Terms** (new / contested) → `/grill-with-docs` to settle into the BC's `CONTEXT.md`: <term — note>
- **Decisions** → ADR candidate (`/grill-with-docs` writes it): <decision — note>
- **Actionable hotspots** → `/to-issues`: <#1, #3>
- **Map check:** does any cross-BC arrow here differ from `CONTEXT-MAP.md` Relationships? <yes/no — note>

## Session log

- **<YYYY-MM-DD>** · <Process> · <who> — <short delta: what events/policies/hotspots changed this session>
```

---

## Index + changelog — `docs/event-storming/README.md`

```md
# Event Storming

Behavior models for General Air, organized by business **flow** (a new axis over
`CONTEXT-MAP.md`, which indexes by bounded context). Each row links to the full
storm — this file stays a pointer, not a summary.

See the [event-storming skill](../../.claude/skills/event-storming/SKILL.md) to run or evolve a session.

## Flows

| Flow | Scope | Level | Status | Last session |
|------|-------|-------|--------|--------------|
| [<Flow name>](./<slug>.md) | <BCs> | Process | active | <YYYY-MM-DD> |

## Changelog

> One line per session across all flows — which flow was touched, by whom, why.
> The *what-changed* detail lives in each flow's Session log.

- **<YYYY-MM-DD>** — [<Flow name>](./<slug>.md): <one-line reason / outcome>
```
