# Event Storming — Reference

Deep reference for the facilitator. The session workflow lives in [SKILL.md](SKILL.md).

## Notation

Event Storming uses colored sticky notes. We mirror the colors with emoji so the
text model reads like the wall:

| Emoji | Sticky | Meaning | Rule |
|-------|--------|---------|------|
| 🟧 | Orange | **Domain Event** | A fact that happened. **Past tense.** `Itinerary Confirmed`. |
| 🟦 | Blue | **Command** | An intention/action that causes an event. Imperative. `Confirm Itinerary`. |
| 🟨 | Yellow | **Actor** | The person/role issuing a command. `Dispatcher`. |
| 📦 | (large pale yellow) | **Aggregate** | The consistency boundary that accepts the command and emits the event. Use `«Itinerary»`. |
| 🟪 | Purple | **Policy / Reaction** | Reactive rule: *"whenever ‹event› then ‹command›"*. Where the interesting logic hides. |
| 🟩 | Green | **Read Model** | The information an actor reads to decide. `Operations Calendar`. |
| 🩷 | Pink | **External System** | A system outside the boundary that emits or receives. `Pricing`, `email provider`. |
| 🟥 | Red | **Hotspot** | A problem, conflict, unknown, or pain. Plant freely; resolve later. |
| ⭐ | — | **Pivotal Event** | A domain event significant enough to split the timeline into phases. |

The grammar of a single behavior:

> 🟨 **Actor** issues a 🟦 **Command** to a 📦 **Aggregate**, which emits a 🟧 **Domain Event**; a 🟪 **Policy** may react to it by issuing the next 🟦 command; the actor consults a 🟩 **Read Model** to decide; 🩷 **External Systems** sit at the edges.

## Anti-patterns to correct on the spot

- **Present/future-tense events** — "Confirm Itinerary" is a command, not an event. The event is "Itinerary Confirmed".
- **CRUD / database events** — "Itinerary Updated", "Row Inserted", "Record Saved" model the storage, not the business. Ask *what really changed in the domain?* — usually a more meaningful event hides behind it (e.g. "Aircraft Reassigned", "Leg Added").
- **Compound events** — "Itinerary Confirmed and Control Number Assigned" is two stickies. Split on "and".
- **Command/event confusion** — a command can be rejected; an event is a fact that already happened. If it can fail, it's still a command.
- **Orphan commands** — every command needs an actor (or a policy that triggers it automatically).
- **Technical/UI events** — "Button Clicked", "Page Loaded" — stay at domain altitude.
- **Synonym drift** — if `CONTEXT.md` says **Leg** and avoids "flight/segment", hold the line. New language that *isn't* in the glossary is a 🟥 harvest candidate, not a license to coin terms.

## Facilitation tips

- **One conversation at a time.** When two threads open, park one as a 🟥 hotspot and finish the first.
- **Don't stall on disagreement.** A hotspot *is* progress. Move the timeline forward.
- **Chaotic before ordered.** In Big Picture, collect events messily first; impose the timeline only in phase 2.
- **Find pivotal events early.** They reveal the phases of the business (e.g. *Quoted → Confirmed → Flown → Invoiced*) and natural context seams.
- **Watch for swimlanes.** Parallel timelines (e.g. crew prep vs. passenger prep) often signal separate concerns or aggregates.
- **End on harvest, not exhaustion.** Stop while energy is high; capture terms, decisions, and hotspots, then hand off.

## From storm to building blocks (Design Level)

When the team is ready to translate to code, this maps onto the repo's DDD/hexagonal conventions — hand off to [ddd-hexa](../ddd-hexa/SKILL.md):

- 📦 Aggregate → aggregate root in `src/modules/<bc>/domain/`.
- 🟦 Command → a CQRS command + handler.
- 🟧 Domain Event → a domain event (and an integration event when it crosses a BC — compare with the relationships in `CONTEXT-MAP.md`).
- 🟪 Policy → a reaction/handler subscribing to the event.
- 🟩 Read Model → a query + projection.
- 🩷 External System → a port/adapter (e.g. `*ServicePort`, mirroring the `AircraftServicePort` pattern).
- Bounded Context grouping → a `src/modules/<bc>/` module with its own `CONTEXT.md`.

Cross-context arrows from the storm should reconcile with the **Relationships** section of `CONTEXT-MAP.md`. Any new arrow is a hotspot worth an ADR.
