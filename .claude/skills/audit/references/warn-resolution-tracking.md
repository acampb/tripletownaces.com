# WARN Resolution Tracking System

Design and usage guide for the audit WARN resolution tracking system.

## Contents

- [Overview](#overview)
- [File Structure](#file-structure)
- [Data Formats](#data-formats)
- [Navigation Patterns](#navigation-patterns)
- [Write Patterns](#write-patterns)
- [Cross-Skill Integration](#cross-skill-integration)
- [Maintenance](#maintenance)

## Overview

After audit phases complete, all WARNs are categorized, documented, and persisted in `.claude/audits/`. This enables:

1. **Future audits** to reference past decisions and avoid re-flagging
2. **Audit agents** to receive context about accepted patterns via prompt injection
3. **Architecture skill** to discover and process queued doc updates
4. **Traceability** of all architectural decisions and their rationale

### Three-Tier Architecture

| Tier | Files | Purpose | Consumer |
|------|-------|---------|----------|
| **Index** | `index.yaml`, `by-status.yaml` | Fast lookup, grep queries | Orchestrator |
| **Agent Context** | `agent-context/*.md`, `overrides.yaml` | Injected into agent prompts | Audit agents |
| **Detail** | `by-run/{date}.md`, `outbox/doc-updates.md` | Full narrative + cross-skill handoff | Human, architecture skill |

## File Structure

```
.claude/audits/
├── README.md                    # User guide
├── index.yaml                   # Master index of all audit runs
├── warns/
│   ├── by-status.yaml           # All WARNs with current status (grep target)
│   ├── by-run/                  # Detail files (one per audit)
│   │   └── {YYYY-MM-DD}-{scope}.md
│   └── agent-context/           # Small files for agent prompts
│       ├── improvements.md      # Code > spec decisions
│       ├── divergences.md       # Valid alternative patterns
│       └── sequencing.md        # Blocked by future work
├── outbox/
│   └── doc-updates.md           # Queued updates for architecture repo
└── overrides.yaml               # Standing overrides (prevent re-flagging)
```

## Data Formats

### index.yaml

Master index of all audit runs. One entry per run.

```yaml
- run_id: "2026-02-07"
  scope: "MFA Implementation"
  tickets: [NCELAM-376, NCELAM-377, NCELAM-378, NCELAM-379]
  total_warns: 7
  actions:
    tickets_created: 2
    accepted: 4
    deferred: 1
  detail_file: "warns/by-run/2026-02-07-mfa.md"
```

**Size:** ~10 lines per audit. Archive to `index-archive.yaml` when exceeds 200 entries.

### warns/by-status.yaml

Denormalized index of every WARN ever recorded. One entry per WARN.

```yaml
- id: "W-001"
  run: "2026-02-07"
  phase: "arch"
  agent: "Strategic Brief Agent"
  rule: "Rule 17: Rate limiting on public endpoints"
  category: "gap"
  status: "ticket-created"
  ticket: "NCELAM-429"
  files: ["src/Ncel.Identity.Api/Endpoints/MfaEndpoints.cs"]
  summary: "Rate limiting not applied to MFA endpoints"
```

**Size:** ~12 lines per WARN. Archive terminal-status entries when exceeds 500.

### warns/by-run/{date}-{scope}.md

Full detail for one audit run. Immutable after creation.

Contains: Each WARN with agent findings, user decision, rationale, evidence, actions taken.

**Size:** ~30 lines per WARN. Split by phase if single audit produces 20+ WARNs.

### warns/agent-context/{category}.md

Small curated files injected into agent prompts.

- `improvements.md` — Accepted code-beyond-spec decisions
- `divergences.md` — Accepted alternative patterns
- `sequencing.md` — Active dependencies

**Size:** <100 lines total per file.

### overrides.yaml

Standing overrides for agent prompts. Prevents re-flagging.

```yaml
- id: "O-001"
  override: "Exception-based error handling instead of Result pattern"
  rationale: "ADR-007, ExceptionHandlingMiddleware"
  source_warn: "W-006"
  added: "2026-02-07"
  applies_to: ["**/*.cs"]
```

**Size:** <50 entries. Remove when `expires` ticket is Done.

### outbox/doc-updates.md

Queued architecture doc updates for cross-skill handoff.

```markdown
## Entry: code-contracts-backup-code-hashcode

**ID:** code-contracts-backup-code-hashcode
**Status:** pending
**Created:** 2026-02-07
**Category:** improvement

### Target Document
**Canonical Path:** docs/source/code-contracts.md
**Section:** 6.2

### Requested Change
Add `HashCode(string)` to IBackupCodeService interface specification.

### Evidence
- Implementation: src/Ncel.Identity.Domain/Interfaces/IBackupCodeService.cs:21
- Tests: tests/.../BackupCodeServiceTests.cs:80-89
```

**Size:** ~30 lines per entry. Archive `processed` entries after 30 days.

## Navigation Patterns

| Query | Action | Cost |
|-------|--------|------|
| "Has this WARN been seen?" | Grep `by-status.yaml` for rule + files | 1 grep |
| "What gaps became tickets?" | Grep `category: "gap"` in `by-status.yaml` | 1 grep |
| "Why accept this WARN?" | Read `by-run/{date}.md` for WARN ID | 1 read |
| "What overrides exist?" | Read `overrides.yaml` | 1 read |
| "What doc updates queued?" | Read `outbox/doc-updates.md` | 1 read |

## Write Patterns

### After Audit Completes (Phase 4)

1. **Assign IDs:** Read `by-status.yaml` for highest ID, assign W-{NNN}
2. **Write detail:** Create `by-run/{date}-{scope}.md` (pure write)
3. **Append status:** Append YAML blocks to `by-status.yaml`
4. **Append index:** Append one entry to `index.yaml`
5. **Update context:** Add relevant entries to `agent-context/*.md`
6. **Update overrides:** Append to `overrides.yaml` (if divergences accepted)
7. **Queue docs:** Append to `outbox/doc-updates.md` (if improvements/drift)

**Append efficiency:** Steps 2-4 can append without full file read.

### When Status Changes

Example: NCELAM-417 ships, override O-002 expires.

1. Read `overrides.yaml` → find + remove O-002
2. Read `by-status.yaml` → find W-{ID} → update status to "resolved"

## Cross-Skill Integration

### Audit → Architecture

**Handoff:** `outbox/doc-updates.md` contains queued updates.

**Architecture skill discovers** via:
- `CLAUDE.md` → Cross-Repo References table
- Reads outbox at configured path
- Processes via `/arch session`
- Marks entries as `processed`

**No tight coupling:** Skills communicate through files, not direct invocation.

### Audit → JIRA

**Direct:** Audit calls `/jira create` for gap WARNs.

**Records ticket ID** in `by-status.yaml` and detail file.

### Audit → Future Audits

**Agents read:**
- `overrides.yaml` — Standing overrides in {RESOLUTIONS_BLOCK}
- `agent-context/*.md` — Past decisions in {RESOLUTIONS_BLOCK}

**Orchestrator reads:**
- `by-status.yaml` — Check for duplicate WARNs before categorization

## Maintenance

**Archival rules:**
- `index.yaml` > 200 entries → archive old entries
- `by-status.yaml` > 500 entries → archive terminal-status entries
- `outbox/doc-updates.md` entries with `status: processed` → archive after 30 days

**Pruning rules:**
- Overrides with `expires: TICKET-ID` → remove when ticket is Done
- Agent-context entries referencing expired overrides → remove

**Sync rules:**
- After architecture skill processes outbox → sync updated docs back to `docs/architecture/`
