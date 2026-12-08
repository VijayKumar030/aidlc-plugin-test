---
name: workflow-audit
description: "Read the AI-DLC audit trail and gate history for the current workflow using the canonical engine audit commands. Read-only."
argument-hint: "[stage-slug]"
---

# workflow-audit

Show the workflow's recorded history. The audit trail is owned by the
canonical engine — read it through engine commands, never by parsing or
editing audit files directly.

1. Locate the installed harness directory in the target project (first of
   `.kiro`, `.aidlc`, `.claude`, `.codex`, `.cursor` containing
   `tools/aidlc.ts`). If none exists, report that and stop.
2. Run and present:
   - `bun <harnessDir>/tools/aidlc.ts engine audit history`
   - `bun <harnessDir>/tools/aidlc.ts engine audit turns`
   - If a stage slug was given, filter/add the stage flag per
     `engine audit --help`.
3. For gate decisions specifically, read the audit entries the engine
   returns; the format is defined by
   `aidlc-source/core/knowledge/aidlc-shared/audit-format.md`.

This skill is read-only: it never appends audit events, mutates state, or
writes files.
