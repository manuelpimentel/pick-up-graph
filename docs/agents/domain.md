# Domain Docs

How the engineering skills should consume this repo's domain documentation when exploring the codebase.

This repo is **multi-context** (DDD modular monorepo). Bounded contexts live under `src/modules/<bc>/`, each with its own ubiquitous language.

## Product layer

- **`PRODUCT-MAP.md`** at the repo root — product-wide vision, personas, strategic metrics, business view of each bounded context, and current initiatives. Read it for product/business context (the *why* and *for whom*), not implementation detail.
- **`src/modules/<bc>/PRODUCT-CONTEXT.md`** — per-bounded-context product context, written by `to-prd --enrich`. Read the one for the BC you're working in.

## Before exploring, read these

- **`CONTEXT-MAP.md`** at the repo root — points at one `CONTEXT.md` per bounded context. Read each one relevant to the topic.
- **`src/modules/<bc>/CONTEXT.md`** — the ubiquitous language for that bounded context.
- **`docs/adr/`** — system-wide architectural decisions. Also check `src/modules/<bc>/docs/adr/` for context-scoped decisions.

If any of these files don't exist, **proceed silently**. Don't flag their absence; don't suggest creating them upfront. The producer skill (`/grill-with-docs`) creates them lazily when terms or decisions actually get resolved.

## File structure

```
/
├── CONTEXT-MAP.md
├── docs/adr/                          ← system-wide decisions
└── src/modules/
    ├── volunteers/
    │   ├── CONTEXT.md
    │   └── docs/adr/                  ← context-specific decisions
    └── inventory/
        ├── CONTEXT.md
        └── docs/adr/
```

## Use the glossary's vocabulary

When your output names a domain concept (in an issue title, a refactor proposal, a hypothesis, a test name), use the term as defined in the relevant `CONTEXT.md`. Don't drift to synonyms the glossary explicitly avoids.

If the concept you need isn't in the glossary yet, that's a signal — either you're inventing language the project doesn't use (reconsider) or there's a real gap (note it for `/grill-with-docs`).

## Flag ADR conflicts

If your output contradicts an existing ADR, surface it explicitly rather than silently overriding:

> _Contradicts ADR-0007 (event-sourced orders) — but worth reopening because…_
