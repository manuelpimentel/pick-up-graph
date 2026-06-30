---
name: product-summary
description: Summarize what was just implemented for a product/stakeholder audience — user-facing value, scope and status, and product next steps — graded against the PRD ticket created by `to-prd`. Use when the user asks for a product summary, recap, "what did we ship", or a non-technical writeup of the work.
---

# Product Summary

Produce a tight, non-technical recap of what was just built, graded against the PRD ticket.
Synthesize from what you already know — do NOT interview the user.

Output **inline in the terminal**. No file written, no issue-tracker write.

## Process

### 1. Find the PRD ticket

The PRD was published by `to-prd` as a Linear parent issue in the `DEV` team (`DEV-XXX`). Find it in order:

1. Take the `DEV-XXX` from the current conversation if it's there.
2. Else `linear issue view` (infers the issue from the current git branch). See the `linear-cli` skill.
3. Else **ask the user for the ticket ID.** Do NOT grade against a guessed ticket.

Read the ticket's **User Stories**, **Solution**, and **Out of Scope** — that's the "what was required" baseline.

If the user confirms there's no ticket, summarize from session context alone and say so. Don't block.

### 2. Reconcile against observable evidence only

Map this session's actual work (conversation + git diff/commits if in a repo) against the PRD's user stories. Grade by **evidence**, not by the agent's narrative:

- **Delivered** — code present AND evidence it works (e.g. tests ran).
- **Implemented, unverified** — code present, no proof it works. Never say "shipped" or "working" without proof.
- **Partial / Deferred / Out-of-scope** — as applicable.

Also flag anything built that the PRD didn't ask for, and any user story not yet met.

### 3. Write the summary

A tight stakeholder update — scannable in ~20 seconds, the kind of thing pasted into Slack or a standup. Mostly bullets. Plain, non-technical language: no code, file paths, or internal mechanics unless they change user-visible behavior. Reference the PRD by `DEV-XXX` / URL rather than restating it.

Fixed structure (omit any section with nothing real to say — don't pad):

- **What shipped** — 1-2 line plain-language headline.
- **What the user can now do** — user-facing value, bullets, tied to the PRD's user stories.
- **Scope & status** — delivered / implemented-unverified / partial / deferred / out-of-scope, graded vs. the PRD on evidence.
- **Next steps** — product follow-ups (not technical TODOs).
