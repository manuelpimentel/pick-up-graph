---
name: to-product-prd
description: Publishes the output of a grill-product session to Linear as a business-only Product PRD. Use immediately after grill-product to create the handoff issue for the tech team. Labels the issue ready-for-tech-review. Do not use for tech-initiated PRDs — use to-prd instead.
---

# to-product-prd

Takes the structured summary from a `grill-product` session and publishes it to Linear as a Product PRD. Business sections only — Implementation Decisions and Testing Decisions are intentionally left blank for the tech team to fill via `to-prd --enrich`.

Do NOT re-interview the user — synthesize from the session summary already in the conversation.

## Process

1. **Present the full PRD draft** for the PM to review. Ask: "Does this capture everything correctly? Any changes before I publish?"

2. **Incorporate edits**, then publish:

```bash
linear issue create \
  --title "Product PRD: <title>" \
  --description-file <body-file> \
  --team DEV \
  --label "ready-for-tech-review"
```

Always use `--description-file` for multi-line content. Write the PRD body to a temp file first.

3. **Confirm** the returned `DEV-XXX` identifier. Tell the PM:

> "Published as DEV-XXX. The tech team will pick this up, challenge it against the domain model, and add implementation details. You'll be notified if they need clarification (`product-feedback-required`)."

<prd-template>

## Problem Statement

[Plain language — PM's perspective, from grill-product session]

## Personas & Jobs-to-be-done

[Who benefits and what they're trying to accomplish]

## Business Rules

[Non-negotiables — business perspective only, not technical constraints]

## Agreements

[Stakeholder commitments, SLAs, deadlines]

## Success Metrics

[KPIs and business-level acceptance criteria]

## Out of Scope

[What this feature explicitly will not solve]

## Open Questions for Tech Team

[tech-feedback-required markers from the session, if any]

---

*Implementation Decisions — to be added by tech team via `to-prd --enrich`*

*Testing Decisions — to be added by tech team via `to-prd --enrich`*

</prd-template>
