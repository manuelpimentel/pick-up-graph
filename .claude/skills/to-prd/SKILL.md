---
name: to-prd
description: Turn the current conversation context into a PRD and publish it to the project issue tracker. Use when user wants to create a PRD from the current context. Also supports --enrich DEV-XXX mode: fetches an existing Product PRD, adds implementation and testing decisions, writes PRODUCT-CONTEXT.md per bounded context, and flips the label to ready-for-agent.
---

## Changes

**Added: `--enrich DEV-XXX` mode**
Previously this skill only created new PRDs from conversation context. It now supports enriching an existing Product PRD (created by `to-product-prd`) by appending Implementation Decisions and Testing Decisions to the Linear issue, writing `PRODUCT-CONTEXT.md` for each affected bounded context, and updating `PRODUCT-MAP.md` with a cross-linking note when the feature spans multiple contexts. The label is then flipped from `ready-for-tech-review` to `ready-for-agent`.

---

This skill operates in two modes:

## Mode 1: Create (default)

Takes the current conversation context and codebase understanding and produces a new PRD. Do NOT interview the user — just synthesize what you already know.

The issue tracker and triage label vocabulary should have been provided to you — run `/setup-matt-pocock-skills` if not.

### Process

1. Explore the repo to understand the current state of the codebase, if you haven't already. Use the project's domain glossary vocabulary throughout the PRD, and respect any ADRs in the area you're touching.

2. Sketch out the major modules you will need to build or modify to complete the implementation. Actively look for opportunities to extract deep modules that can be tested in isolation.

   A deep module (as opposed to a shallow module) is one which encapsulates a lot of functionality in a simple, testable interface which rarely changes.

   Check with the user that these modules match their expectations. Check with the user which modules they want tests written for.

3. Write the PRD using the template below, then publish it to the Linear issue tracker. Apply the `ready-for-agent` triage label — no need for additional triage.

> [!IMPORTANT] Linear CLI Issue Creation
> PRDs MUST be created as a parent issue in the `DEV` team:
> ```bash
> linear issue create --title "PRD: Title" --description-file <body-file> --team DEV --label "ready-for-agent"
> ```
> After creating the issue, note the returned `DEV-XXX` identifier for sub-issue linking via `to-issues`.

> [!TIP] Markdown content
> Always use `--description-file` instead of `--description` for multi-line content. Write the PRD body to a temp file first, then pass it. See the `linear-cli` skill for details.

## Mode 2: Enrich (`--enrich DEV-XXX`)

Fetches an existing Product PRD created by `to-product-prd` and enriches it with technical decisions. Do NOT re-interview the user about business context — that is already captured.

### Process

1. Fetch the Linear issue:
   ```bash
   linear issue view DEV-XXX
   ```

2. Explore the codebase to understand which bounded contexts are affected. Read `CONTEXT-MAP.md`, relevant `CONTEXT.md` files, and ADRs.

3. Sketch the major modules to build or modify (same deep-module thinking as Mode 1). Check with the user on modules and test coverage.

4. Append the technical sections to the existing Linear issue description:
   ```bash
   linear issue edit DEV-XXX --description-file <updated-body-file>
   ```

5. Write `PRODUCT-CONTEXT.md` for each affected bounded context, partitioned by what belongs to that context. Use the format in [PRODUCT-CONTEXT-FORMAT.md](../setup-product-harness/PRODUCT-MAP-FORMAT.md) as a guide.

   If the feature spans multiple bounded contexts, also add a cross-linking note to `PRODUCT-MAP.md` under `## Cross-BC Notes`:
   ```
   - **DEV-XXX <Feature name>** touches: <BC1>, <BC2> — <one-line reason>
   ```

6. Flip the label to `ready-for-agent`:
   ```bash
   linear issue edit DEV-XXX --label "ready-for-agent"
   ```

7. Confirm to the user: "DEV-XXX is now fully enriched and labelled `ready-for-agent`. Run `/to-issues DEV-XXX` to break it into vertical slices."

<prd-template>

## Problem Statement

The problem that the user is facing, from the user's perspective.

## Solution

The solution to the problem, from the user's perspective.

## User Stories

A LONG, numbered list of user stories. Each user story should be in the format of:

1. As an <actor>, I want a <feature>, so that <benefit>

<user-story-example>
1. As a mobile bank customer, I want to see balance on my accounts, so that I can make better informed decisions about my spending
</user-story-example>

This list of user stories should be extremely extensive and cover all aspects of the feature.

## Implementation Decisions

A list of implementation decisions that were made. This can include:

- The modules that will be built/modified
- The interfaces of those modules that will be modified
- Technical clarifications from the developer
- Architectural decisions
- Schema changes
- API contracts
- Specific interactions

Do NOT include specific file paths or code snippets. They may end up being outdated very quickly.

Exception: if a prototype produced a snippet that encodes a decision more precisely than prose can (state machine, reducer, schema, type shape), inline it within the relevant decision and note briefly that it came from a prototype. Trim to the decision-rich parts — not a working demo, just the important bits.

## Testing Decisions

A list of testing decisions that were made. Include:

- A description of what makes a good test (only test external behavior, not implementation details)
- Which modules will be tested
- Prior art for the tests (i.e. similar types of tests in the codebase)

## Out of Scope

A description of the things that are out of scope for this PRD.

## Further Notes

Any further notes about the feature.

</prd-template>
