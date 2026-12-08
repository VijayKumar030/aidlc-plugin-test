---
name: workflow-status
description: "Show the current AI-DLC workflow status using the canonical engine (orchestrate next --status, engine status, runtime summary). Read-only."
argument-hint: "[space] [intent]"
---

# workflow-status

Show where the AI-DLC workflow stands. All numbers and state come from the
canonical engine — never count stages or read state files by hand.

1. Locate the installed harness directory in the target project: the first
   of `.kiro`, `.aidlc`, `.claude`, `.codex`, `.cursor` containing
   `tools/aidlc.ts`. If none exists, say "No AI-DLC install found in this
   project" and stop — see `integrations/aidlc-bridge/README.md`.
2. Run, in order, and present the output:
   - `bun <harnessDir>/tools/aidlc.ts engine orchestrate next --status`
   - `bun <harnessDir>/tools/aidlc.ts engine status`
   - `bun <harnessDir>/tools/aidlc.ts engine runtime summary --json` (if a
     runtime graph exists)
3. If the user passed a space or intent, add the engine's space/intent
   selection flags per `engine orchestrate next --help`.

This skill is read-only: it never advances state, approves gates, or writes
files.
