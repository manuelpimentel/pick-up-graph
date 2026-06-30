# PRODUCT-MAP.md Format

Reference format for the root-level product overview document. Created by `setup-product-harness`, maintained by `to-prd --enrich` (cross-BC linking notes).

---

```markdown
# Product Map

## Vision
<What problem does this product solve, for whom, and why does it matter? 1-2 sentences.>

## Key Personas
- **<Role>** — <what they're trying to accomplish> / pain point: <main friction>
- ...

## Strategic Metrics / OKRs
- <Metric or OKR> — <target or direction>
- ...

## Bounded Contexts (Business View)
- **<BC Name>** — <what this area does for the user, plain language>
- ...

## Current Initiatives
- **<Feature name>** — <one-line description> · status: planned | in progress | shipped
- ...

## Cross-BC Notes
<!-- Added by to-prd --enrich when a feature spans multiple bounded contexts -->
- **DEV-XXX <Feature name>** touches: <BC1>, <BC2> — <one-line reason>
```

---

## Rules

- Keep language plain — no technical terms, no references to modules or files
- **Bounded Contexts (Business View)** should describe what the area does *for the user*, not how it works internally
- **Cross-BC Notes** are added automatically by `to-prd --enrich` — do not edit manually
- Update **Current Initiatives** status as features ship; remove entries that have been shipped for more than one quarter
