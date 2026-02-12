# Loop Safeguards

Rules for preventing infinite fix-and-recheck cycles during audit runs.

## Contents

- [Detection Rules](#detection-rules)
- [Conflict Report Format](#conflict-report-format)
- [Resolution Flow](#resolution-flow)

## Detection Rules

| Pattern | Detection | Action |
|---------|-----------|--------|
| **Contradictory feedback** | Same file gets opposing guidance from different agents in the same phase | STOP — compile conflict report |
| **Cross-phase regression cycle** | Fixing Phase N breaks Phase N-1, fixing N-1 re-breaks N (detected when same file fails in both phases across 2 consecutive runs) | STOP — compile conflict report |
| **Churn detection** | Same file has been modified in 3+ fix cycles (regardless of phase) | STOP — flag for human review |
| **Persistent failure** | Same criterion/rule fails after a targeted fix (same criterion ID, same file) | STOP after 2 identical failures |
| **Phase cycle limit** | Any single phase exceeds 3 fix-and-recheck cycles | STOP — compile conflict report |
| **Total cycle limit** | Total fix cycles across all phases exceeds 7 | STOP — compile conflict report |

## Conflict Report Format

When a loop is detected, STOP and present:

```
AUDIT PAUSED — Conflict Detected
=================================

Type: [Contradictory feedback | Regression cycle | Persistent failure | Cycle limit]

What's conflicting:
  Agent A (architecture/code-contracts.md) says:
    "Extract PasswordHasher into a dedicated service class" (src/Infrastructure/...)

  Agent B (dotnet-api/patterns.md) says:
    "Keep hash verification inline in the handler for single-responsibility" (src/Application/...)

Affected files:
  src/Application/Features/Users/RegisterUser.cs
  src/Infrastructure/Services/PasswordHasher.cs

Fix attempts so far:
  Cycle 1: Extracted service → Phase 3 failed (inline pattern)
  Cycle 2: Inlined back → Phase 2 failed (architecture contract)

What I need from you:
  Which approach should I take? Your resolution will be incorporated into
  subsequent agent context to prevent recurrence.
```

## Resolution Flow

After user resolves a conflict:

1. Build the resolution into the `{RESOLUTIONS_BLOCK}` for affected agents (see [agent-prompts.md](agent-prompts.md) § Resolution Block for format)
2. Re-run from the earliest affected phase
