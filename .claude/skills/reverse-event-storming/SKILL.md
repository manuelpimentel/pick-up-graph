---
name: reverse-event-storming
description: Reverse-engineer Event Storming flow documents from an existing DDD/Hexagonal NestJS codebase, and detect gaps in those flows. Use when the user wants to bootstrap event-storming docs from code, generate the catalog of flows a codebase already implements, document existing behavior automatically, reconstruct a domain model from source, or find missing events/reactions/coupling. Extracts stickies from code using the ddd-hexa-nestjs conventions (commands, domain events, aggregates, listeners, queries, ports), renders the same documents as the event-storming skill, and tracks them in docs/event-storming/.
---

# Reverse Event Storming

The mirror of [event-storming](../event-storming/SKILL.md): instead of facilitating a
team to model intended behavior, you read the **code that already exists** and
reconstruct the Event Storming model from it — then flag where reality has gaps.

Extraction follows the **`ddd-hexa-nestjs` conventions** (the source of truth),
not whatever any individual file happens to do. The full code→sticky mapping and
gap-detection rules are in [MAPPING.md](MAPPING.md). The notation, anti-patterns,
and output templates are **shared** with the event-storming skill —
[REFERENCE.md](../event-storming/REFERENCE.md) and
[TEMPLATE.md](../event-storming/TEMPLATE.md). Do not invent new formats.

## Workflow

1. **Read context first** (per `docs/agents/domain.md`): `PRODUCT-MAP.md`,
   `CONTEXT-MAP.md`, every relevant `CONTEXT.md`, and related ADRs. Render events
   in **ubiquitous-language** names, never raw class names (`Itinerary Confirmed`,
   not `ItineraryConfirmedEvent`). Missing files → proceed silently.
2. **Pick scope.** Default: **full sweep** of every module under `src/modules/`,
   bootstrapping the whole catalog. If the user names a module/flow, narrow to it.
   Read `docs/event-storming/README.md` first; never clobber a validated storm —
   re-derive into a delta and log it.
3. **Extract stickies** per module, following [MAPPING.md](MAPPING.md):
   🟦 commands, 🟧 domain events, 📦 aggregates, 🟪 listeners/policies,
   🟩 queries/read models, 🩷 ports (external systems), 🟨 actors (controllers + guards).
4. **Assemble flows** at two granularities:
   - **Aggregate-lifecycle** — one storm per aggregate, events ordered by status
     transitions (drafted → confirmed → completed). Read the aggregate's state
     machine to order them.
   - **Cross-BC process** — chains where a listener / integration event in one
     module triggers a command in another. Reconcile every cross arrow against
     `CONTEXT-MAP.md` **Relationships**.
5. **Gap analysis** → plant 🟥 hotspots (rules in [MAPPING.md](MAPPING.md)): silent
   state changes, dead events, dead-end reactions, orphan commands, undocumented
   cross-BC coupling, aggregates missing events. State your confidence; a gap is a
   question to validate, not a verdict.
6. **Render** each flow to `docs/event-storming/<slug>.md` from `TEMPLATE.md`, with
   Status = **`reverse-engineered — needs human validation`**. Seed/append
   `docs/event-storming/README.md` (index row + dated changelog entry). Add a
   Session log entry dated today noting it was generated from code.
7. **Harvest — suggest & hand off** (never silently auto-edit other files):
   - New/contested terms → recommend `/grill-with-docs` (settles `CONTEXT.md`).
   - Actionable 🟥 gaps → recommend `/to-issues`.
   - **Optional:** offer to file a Linear validation ticket per flow
     ("Validate reverse-engineered storm: <flow>", team `DEV`) via `/triage` /
     `/to-issues` / `linear-cli`. **Ask before filing; never auto-create.**
   - Team refinement → `/event-storming` (a session there flips Status to validated).

## Guardrails

- Reverse-engineered ≠ ground truth. The code shows what *is*, not what *should
  be*; keep the validation marker until a human confirms.
- Honor the glossary — if code uses a term the `CONTEXT.md` avoids, render the
  preferred term and plant a 🟥 hotspot on the drift.
- Don't deepen the README; it stays a thin index + changelog (the flow files hold detail).
