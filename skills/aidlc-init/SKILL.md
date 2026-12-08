---
name: aidlc-init
description: "Start an AI-DLC workflow - run the whole Initialization phase (mint the intent, detect the workspace, build state) in one step, without typing a stage. The engine normally auto-creates the first intent; this is opt-in packaging over that move. Pass `--scope <name>` to seed the initial scope. A freeform description without a scope first gets the same plan offer as `/aidlc`, then continues as `/aidlc` does."
---

# aidlc-init — AI-DLC skill exposure wrapper

This skill exposes the canonical AI-DLC skill without copying it. The real
skill definition is the single source of truth:

`aidlc-source/dist/kiro/.kiro/skills/aidlc-init/SKILL.md`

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
