---
name: workflow-recovery
description: "Recover an AI-DLC workflow session: resume parked work, diagnose a stopped run, or restart safely using the canonical engine's resume/park/doctor commands and the AI-DLC recovery protocol."
argument-hint: "[--resume | --doctor | description]"
---

# workflow-recovery

Recover AI-DLC workflow state using only the canonical engine and AI-DLC's
own recovery protocol — never hand-edit state, audit, or runtime files.

1. Locate the installed harness directory in the target project (first of
   `.kiro`, `.aidlc`, `.claude`, `.codex`, `.cursor` containing
   `tools/aidlc.ts`). If none exists, report that and stop.
2. Read the canonical recovery protocol:
   `aidlc-source/core/aidlc-common/protocols/stage-protocol-recovery.md`.
3. Act on the argument:
   - `--resume` or a request to carry on → run
     `bun <harnessDir>/tools/aidlc.ts engine orchestrate next --resume` and
     follow the returned directive (see `skills/aidlc/SKILL.md` Step 4a).
   - `--doctor` or "something is broken" → run
     `bun <harnessDir>/tools/aidlc.ts doctor` and report its findings and
     fixes verbatim.
   - A description of where the run stopped → first run
     `engine orchestrate next --status`, then follow the recovery protocol's
     session-resume rules; offer redo/jump/fresh only through the engine's
     `report --result resumed --choice <...>` route, never by editing state.
4. Every state change goes through `engine` commands. If a command is
   refused, report the refusal's named next step verbatim and stop.
