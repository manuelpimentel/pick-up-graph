# Triage Labels

The skills speak in terms of five canonical triage roles. This file maps those roles to the actual label strings used in this repo's issue tracker (Linear).

| Canonical role    | Label in our tracker | Meaning                                  |
| ----------------- | -------------------- | ---------------------------------------- |
| `needs-triage`    | `needs-triage`       | Maintainer needs to evaluate this issue  |
| `needs-info`      | `needs-info`         | Waiting on reporter for more information |
| `ready-for-agent` | `ready-for-agent`    | Fully specified, ready for an AFK agent  |
| `ready-for-human` | `ready-for-human`    | Requires human implementation            |
| `wontfix`         | `wontfix`            | Will not be actioned                     |

When a skill mentions a role (e.g. "apply the AFK-ready triage label"), use the corresponding label string from this table. In Linear, create the label once with `create_issue_label` if it doesn't exist yet, then set it on the issue.

Edit the right-hand column to match whatever vocabulary you actually use.

## Product ↔ Tech Handoff Labels

Two lifecycle labels used by the product/SDLC skills (`grill-product`, `to-product-prd`, `to-prd --enrich`):

| Label                       | Meaning                                                           |
| --------------------------- | ---------------------------------------------------------------- |
| `ready-for-tech-review`     | Product PRD complete; tech team should grill and enrich          |
| `product-feedback-required` | Tech found a gap; product must clarify before enrichment continues |
