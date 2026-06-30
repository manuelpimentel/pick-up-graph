# PRODUCT-CONTEXT.md Format

Reference format for per-bounded-context product documentation. Written by `to-prd --enrich`, lives at `src/modules/<bc>/PRODUCT-CONTEXT.md` alongside `CONTEXT.md`.

---

```markdown
# Product Context: <BC Name>

## Problem
<What business problem does this bounded context solve? Plain language, user's perspective.>

## Personas
<Who interacts with this area of the product? What are they trying to accomplish?>

## Business Rules
<Non-negotiables from the business perspective. What must NEVER happen here?>

## Agreements
<Stakeholder commitments, SLAs, or non-negotiables scoped to this context.>

## Metrics / Success Criteria
<KPIs specific to this bounded context. How do we know this area is working?>

## Out of Scope
<What this bounded context explicitly does not handle — helps agents avoid scope creep.>
```

---

## Rules

- Content must be **scoped to this bounded context only** — if a rule applies to another BC, write it there
- Language must be **business-facing** — no module names, file paths, or technical constraints
- This file complements `CONTEXT.md` (domain language) — do not duplicate glossary terms here
- Created lazily — only when a PRD enrichment session touches this bounded context
- Updated in subsequent enrichment sessions by appending or refining existing sections
