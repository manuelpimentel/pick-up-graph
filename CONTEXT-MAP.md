# Context Map

Bounded contexts for pick-up-graph. Each lives under `src/modules/<bc>/`. Per-BC ubiquitous
language goes in `src/modules/<bc>/CONTEXT.md` (created lazily by `/grill-with-docs` as terms
get resolved — absent is fine).

| Bounded Context | Responsibility | Created |
|---|---|---|
| **onboarding** | People & identity verification. Volunteers, institution staff, donors, coordinators (roles). didit.me KYC; `verified` gate before holding custody. | when slice 2 starts |
| **locations** | Registry of nodes: collection centers, transit points, destination institutions. Coarse geo point per node. The graph's vertices. | when slice 3 starts |
| **custody** | Core. `Parcel` aggregate: manifest, `traceabilityTier`, Locator/QR, intake, dual-confirm handoffs, content-verification events, terminal receipt. | when slice 4 starts |
| **needs** | Institution demand reports (category, quantity, urgency, status). | when slice 8 starts |
| **distribution** | Read-model only. Supply-on-hand vs needs → surplus/deficit + nearest-match suggestions. Feeds the dashboard. | when slice 9 starts |

**Shared (not domains):** WhatsApp gateway (inbound webhook router + outbound send) and outbound
notifications live under `src/shared/`.

## Relationships
- **custody** consumes verified actors from **onboarding** and node identity from **locations**.
- **distribution** is downstream of **custody** (supply) and **needs** (demand) — read-only, no writes back.
- All field interactions enter through the shared **WhatsApp gateway**, which translates messages
  into commands/queries against the relevant context.

See `PRODUCT-MAP.md` for the business view and `docs/agents/domain.md` for doc-consumption rules.
