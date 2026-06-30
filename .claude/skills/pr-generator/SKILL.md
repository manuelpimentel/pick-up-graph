---
name: pr-generator
description: Generate a polished Pull Request title and description from the current branch's diff against a target branch, following the established PR format with Linear issue linkage. Use when user says "write PR", "PR description", "generate PR", "create PR", or asks for a pull request title and body.
---

# PR Generator

## Workflow

### 1. Gather context

```bash
# Identify current and target branches
git branch --show-current
git log --oneline <target>..<current> --reverse

# Analyze full diff
git diff <target>...<current> --stat
git diff <target>...<current>
```

- **Target branch**: Ask the user if not obvious. Common targets: `dev`, `main`, or a parent feature branch (e.g. `feat/dev-167-...`).
- **Linear issue**: Extract from branch name (e.g. `feat/dev-489-...` → `DEV-489`, `feature/DEV-501-...` → `DEV-501`). If a parent issue exists, mention both.

### 2. Analyze the diff

Read every changed file. Classify changes into:

- **Domain / business logic** changes
- **Infrastructure / adapter** changes
- **API surface** changes (DTOs, controllers, routes)
- **Test** changes (new files, modified assertions, test helpers)
- **Bug fixes** discovered during implementation

### 3. Generate title

Format: `[DEV-XXX] Type: Concise Description of What This PR Does`

Rules:
- **Type** follows Conventional Commits: `Feat`, `Fix`, `Refactor`, `Chore`, etc.
- Title uses **imperative** mood and is **Title Case** after the type prefix.
- If multiple concerns exist (e.g. a feature + a bug fix), combine with `&`.
- Keep it under 80 characters when possible.

Examples:
```
[DEV-489] Feat: Implement Delete Leg Endpoint
[DEV-501] Feat: Add IDs Filter to Pax & Crew Search
[DEV-518] Fix: Prevent Flight Number Type Coercion on Leg Edit
```

### 4. Generate description

Use this exact structure:

```markdown
This PR addresses [the subtask/issue] DEV-XXX by [one-sentence summary of
what the PR accomplishes and why it matters].

## Changes Included

- **[Category]:** [Description of the change with relevant class/method names
  in backticks]. [Brief explanation of WHY, not just WHAT].

- **[Category]:** ...

## Testing / Validation

- `[exact test command]` — X/X passed (Y new tests).
- ...
- Global linting successfully fixed.

## Linear Issue

Addresses [subtask/issue] [DEV-XXX](https://linear.app/c4p/issue/DEV-XXX)[, child of [DEV-YYY](https://linear.app/c4p/issue/DEV-YYY)].
```

### 5. Description writing rules

- **Opening paragraph**: One or two sentences. State the Linear issue, what the PR does, and the business context. If a critical bug was found and fixed during implementation, call it out here.
- **Changes Included**: Each bullet starts with a **bold category label** followed by a colon. Use backticks for class names, method names, and field names. Focus on the architectural "why" — the reviewer can see the "what" in the diff.
- **Testing / Validation**: List the exact `npx jest` commands (or equivalent) with pass counts. Mention new test counts explicitly. Include linting status.
- **Linear Issue**: Always link to the issue. If it's a subtask, link to both the subtask and the parent issue.

### 6. Generate pre-filled PR URL

After generating the title and description, build a GitHub "New Pull Request" URL that pre-fills everything so the user can just open it and click "Create".

```
https://github.com/{owner}/{repo}/compare/{target}...{feature}?expand=1&title={url_encoded_title}&body={url_encoded_body}
```

To extract `{owner}/{repo}`:
```bash
git remote get-url origin
```

Parse the remote (handles both SSH and HTTPS formats):
- `git@github.com:Org/repo.git` → `Org/repo`
- `git@personal:Org/repo.git` → `Org/repo` (SSH alias — use `github.com` as host)
- `https://github.com/Org/repo.git` → `Org/repo`

URL-encode the title and body (replace spaces with `+`, newlines with `%0A`, `#` with `%23`, etc.). Present the final URL as a clickable link.

### 7. Present for review

Output the title, description, and PR URL as a ready-to-paste markdown block. Do NOT create a PR automatically — present it for the user to open and submit.

## Anti-patterns

- Do NOT write generic descriptions like "Updated files" or "Made changes."
- Do NOT list every single file changed — group by logical concern.
- Do NOT include implementation details that belong in code comments, not PR descriptions.
- Do NOT use past tense ("Added", "Fixed") — use present tense or noun phrases ("Add", "Fix", "Domain Encapsulation").
