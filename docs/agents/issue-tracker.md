# Issue Tracker

Issues for this repo live in **Linear**.

- **Workspace team:** _TBD_ — set the team key here once chosen (workspace has `MP` and `Development`). Until then, ask the user which team before creating issues.
- **Access:** use the Linear MCP tools available in-session, or the `linear-cli` skill for command-line workflows.

## How agents work with issues

| Action | Tool |
| --- | --- |
| Create an issue | `mcp__claude_ai_Linear__save_issue` (omit `id`) |
| Update an issue | `mcp__claude_ai_Linear__save_issue` (with `id`) |
| Read one issue | `mcp__claude_ai_Linear__get_issue` |
| Search / list | `mcp__claude_ai_Linear__list_issues` |
| Comment | `mcp__claude_ai_Linear__save_comment` |
| Labels (triage) | `mcp__claude_ai_Linear__list_issue_labels` / `create_issue_label`, then set on the issue |

When a skill says "create an issue", "file it", or "open a ticket", create a Linear issue in the configured team. Triage state is expressed with Linear labels — see `triage-labels.md`.

When a skill references an issue by ID (e.g. `MP-123`), resolve it with `get_issue`.
