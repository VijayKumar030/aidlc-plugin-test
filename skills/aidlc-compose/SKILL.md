---
name: aidlc-compose
description: "Compose a tailored AI-DLC workflow plan - the adaptive composer reads your task (or a scan report), proposes the EXECUTE/SKIP stage grid that fits, and after your approval authors it as a scope and runs it. A typeable shortcut for `/aidlc compose`; the same one door, forced to the full composer even when a stock scope would match."
---

# aidlc-compose — AI-DLC skill exposure wrapper

This skill exposes the canonical AI-DLC skill without copying it. The real
skill definition is the single source of truth:

`aidlc-source/dist/kiro/.kiro/skills/aidlc-compose/SKILL.md`

## Execution contract

1. Read the canonical `SKILL.md` above in full and follow it exactly. It is
   the authoritative procedure; this wrapper adds nothing and changes
   nothing.
2. The canonical skill's `{{INVOKE}}`-style engine paths assume AI-DLC is
   installed in the target project. Before running engine commands, locate the
   installed harness directory (`.kiro`, `.aidlc`, `.claude`, `.codex` or
   `.cursor` containing `tools/aidlc.ts`) and substitute that directory for
   the harness path the canonical skill uses. If no install exists, follow
   `integrations/aidlc-bridge/README.md` to install the vendored
   `aidlc-source/dist/kiro` projection into the project first.
3. `aidlc-source/` is read-only. Write all outputs to the target project.
