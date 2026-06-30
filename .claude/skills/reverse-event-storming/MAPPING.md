# Code → Sticky Mapping & Gap Rules

The deterministic core of [reverse-event-storming](SKILL.md). Grounded in the
`ddd-hexa-nestjs` standard (`~/.claude/skills/ddd-hexa/SKILL.md`). Notation legend
lives in [REFERENCE.md](../event-storming/REFERENCE.md).

## Module layout (ddd-hexa)

```
src/modules/<bc>/
├── domain/
│   ├── <aggregate>.aggregate.ts        → 📦 Aggregate (extends AggregateRoot)
│   ├── value-objects/*.value-object.ts → (detail on the aggregate)
│   ├── exceptions/*.exception.ts       → (invariants / hotspot hints)
│   ├── events/*.event.ts               → 🟧 Domain Event
│   └── ports/*.repository.ts           → 🩷 outbound port (persistence)
├── application/
│   ├── commands/*.command.ts + *.handler.ts → 🟦 Command (+ its handler)
│   ├── queries/*.query.ts + *.handler.ts    → 🟩 Read Model
│   └── listeners/*.listener.ts (@EventsHandler) → 🟪 Policy / Reaction
└── infrastructure/
    ├── persistence/*.repository.adapter.ts  → adapter behind a 🩷 port
    └── <bc>.module.ts                        → DI wiring (token → adapter)
```

## Extraction rules

| Sticky | How to find it | How to name / render it |
|--------|----------------|--------------------------|
| 📦 **Aggregate** | class extending `AggregateRoot` in `domain/*.aggregate.ts` | `«Itinerary»` — glossary term |
| 🟦 **Command** | `*.command.ts` in `application/commands/`; pair with its `*.handler.ts` | imperative, glossary verb: `Confirm Itinerary` |
| 🟧 **Domain Event** | `*.event.ts` in `domain/events/`; confirm it is `apply()`'d inside the aggregate | **past tense**, glossary: `Itinerary Confirmed` (not `ItineraryConfirmedEvent`) |
| 🟪 **Policy / Reaction** | `*.listener.ts` with `@EventsHandler(SomeEvent)`; read what command/side-effect it triggers | `whenever Itinerary Confirmed → <command it dispatches>` |
| 🟩 **Read Model** | `*.query.ts` + handler returning a flat DTO | the DTO's business meaning: `Operations Calendar` |
| 🩷 **External System** | injected outbound/gateway/repository **ports** (`@Inject('XxxRepository')`, `*GatewayPort`, `*ServicePort`) used by a handler | the system behind the port: `Pricing`, `email provider` |
| 🟨 **Actor** | inbound HTTP controller method calling `commandBus.execute(...)`, plus the guard/role decorator on it | the role: `Dispatcher`, `Owner`, `Backoffice` |

**Ordering events into a timeline:** read the aggregate's status/state field and
its transition methods. The order in which methods move the aggregate through its
states (e.g. `draft → confirmed → completed → cancelled`) is the timeline. Mark the
status-changing events as ⭐ pivotal.

**Cross-BC edges (integration):** a domain event consumed by a listener in a
*different* module, or an explicit `*IntegrationEvent`. Each such edge MUST appear
in `CONTEXT-MAP.md` **Relationships**; if it doesn't, that's a gap (below).

## Gap-detection rules → 🟥 hotspots

Build the graph (command → handler → event(s) → listener(s) → command…), then check:

| Gap | Detection | Hotspot |
|-----|-----------|---------|
| **Silent state change** | command handler persists the aggregate but `apply()`s no domain event | "Command `X` mutates state without emitting an event — is a domain event missing, or is this intentional?" |
| **Dead event** | domain event with no `@EventsHandler` anywhere and no integration consumer | "Event `Y` is emitted but nothing reacts to it — dead event, or undocumented downstream?" |
| **Dead-end reaction** | listener handles an event but dispatches no follow-up command / side-effect | "Listener on `Y` reacts but produces no command — incomplete policy?" |
| **Orphan command** | command with no inbound controller AND not dispatched by any listener | "Command `X` is unreachable — no actor and no policy triggers it." |
| **Undocumented coupling** | cross-module event consumption missing from `CONTEXT-MAP.md` Relationships | "Module A → Module B via `Y` is not in CONTEXT-MAP.md — undocumented coupling." |
| **Anemic aggregate** | aggregate with commands but no events (or events with no aggregate) | "Aggregate `Z` changes state but emits no events — behavior may be hidden in handlers." |
| **Glossary drift** | code term contradicts the BC's `CONTEXT.md` `_Avoid_` list | "Code uses `flight`; glossary mandates `Leg` — rename or reopen the term." |

Report confidence per hotspot. These are **questions for human validation**, not
defects — they feed the validation ticket and the next `/event-storming` session.

## Rendering

Use [TEMPLATE.md](../event-storming/TEMPLATE.md) verbatim. Per generated flow set
`Status: reverse-engineered — needs human validation`, fill the timeline from
extraction, the Hotspots table from gap analysis, the Harvest section from terms +
gaps, and a Session log line dated today: `generated from code (reverse-event-storming)`.
