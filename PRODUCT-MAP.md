# Product Map

## Vision
Faster, accountable movement of donated supplies during the Venezuela earthquake response — combining logistics (arrival, inventory, special handling of medicine) with end-to-end traceability so every item can be traced from donor to recipient, handled only by KYC-verified volunteers.

## Key Personas
- **Volunteer** — complete assigned pickups and deliveries / pain point: proving who handled what, and unclear routing of supplies.
- **Logistics coordinator** — organize the flow of supplies, assign volunteers, and monitor arrivals / pain point: no real-time visibility into where supplies currently are.
- **Donor** — contribute supplies and see they reached someone in need / pain point: no confirmation that a donation was delivered.
- **Recipient / shelter** — confirm receipt and track stock at a distribution point / pain point: mismatched or missing items, and expired medicine.

## Strategic Metrics / OKRs
- **Traceability coverage** — % of delivered items with a complete, unbroken custody chain (donor → pickup → delivery → receipt). Target: >95%.
- **Delivery speed** — median time from donation intake to confirmed recipient receipt. Direction: down.
- **Volunteer KYC rate** — % of active volunteers fully KYC-verified before handling supplies. Target: 100%.

## Bounded Contexts (Business View)
- **Onboarding** — verifies the identity of everyone who handles supplies, so only real, checked people can take custody.
- **Locations** — keeps the map of trusted places: collection centers, transit points, and the hospitals/shelters where aid is meant to arrive.
- **Custody** — tracks every box and tracked item from the moment it's received until it reaches its destination, recording each hand-off so nothing goes missing unnoticed.
- **Needs** — lets hospitals and shelters say what they actually need right now, and how urgently.
- **Distribution** — shows where supplies are piling up versus where they're needed, and suggests the nearest match to move.

## Current Initiatives
- **Volunteer KYC onboarding** — identity-verified onboarding before a volunteer can handle supplies · status: planned
- **Supply intake & inventory** — register donated supplies and track stock levels · status: planned
- **Custody tracking** — record pickup → delivery → receipt with who/what/where at each hop · status: planned

## Cross-BC Notes
<!-- Added by to-prd --enrich when a feature spans multiple bounded contexts -->
