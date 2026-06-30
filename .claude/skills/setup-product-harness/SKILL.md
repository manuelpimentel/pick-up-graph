---
name: setup-product-harness
description: Bootstraps the product layer for the SDLC skill harness. Creates PRODUCT-MAP.md via a product vision interview, provides a checklist to create new Linear labels, and updates docs/agents/triage-labels.md and docs/agents/domain.md. Run once before first use of grill-product, to-product-prd, or to-prd --enrich. Re-run when onboarding a new PM or product lead.
disable-model-invocation: true
---

# Setup Product Harness

Bootstrap the product layer that the upstream SDLC skills assume:

- **PRODUCT-MAP.md** — product-wide overview: vision, personas, strategic metrics, BC business descriptions, current initiatives
- **Linear labels** — two new lifecycle labels for the product↔tech handoff
- **docs updates** — triage-labels.md and domain.md pointers

This is a prompt-driven skill. Explore, present findings, confirm with the user, then write.

## Process

### 1. Explore

- `PRODUCT-MAP.md` at repo root — does it already exist?
- `CONTEXT-MAP.md` — which bounded contexts exist? (for BC business descriptions)
- `docs/agents/triage-labels.md` — existing labels
- `docs/agents/domain.md` — existing domain doc references

### 2. Product vision interview

Walk through four areas **one at a time**:

**Vision** — What problem does this product solve, for whom, and why does it matter? One or two sentences in plain language.

**Key Personas** — Who are the primary users? For each: their role, what they're trying to accomplish, their main pain point.

**Strategic Metrics / OKRs** — What does success look like at the product level?

**Current Initiatives** — What features or bets are actively in progress or planned? One line each with status (planned / in progress / shipped).

### 3. BC business descriptions

Using bounded contexts from `CONTEXT-MAP.md`, ask the user to describe each in one plain-language sentence: "What does this area of the product do for the user?" Skip any the user doesn't recognise — they can be filled later.

### 4. Label checklist

Print this checklist and ask the user to create these labels in Linear before proceeding:

```
Please create the following labels in your Linear workspace (DEV team):

[ ] ready-for-tech-review       — Product PRD complete; tech team should grill and enrich
[ ] product-feedback-required   — Tech found a gap; product must clarify before enrichment continues

Confirm when done.
```

### 5. Confirm and write

Show drafts of all changes. Let the user edit before writing. Then write:

- `PRODUCT-MAP.md` at repo root — use format in [PRODUCT-MAP-FORMAT.md](./PRODUCT-MAP-FORMAT.md)
- `docs/agents/triage-labels.md` — append the two new labels
- `docs/agents/domain.md` — append PRODUCT-MAP.md + PRODUCT-CONTEXT.md section

### 6. Done

Confirm which skills are now ready: `grill-product`, `to-product-prd`, and `to-prd --enrich`.
