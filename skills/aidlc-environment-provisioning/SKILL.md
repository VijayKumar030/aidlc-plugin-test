---
name: aidlc-environment-provisioning
description: "Run the AI-DLC `environment-provisioning` stage (operation phase) in isolation, without advancing the main workflow. Packages `/aidlc --stage environment-provisioning --single`: the engine emits one run-stage directive for environment-provisioning and its gate, the conductor runs it, then the single-stage run commits a synthetic-id pair and stops. The main workflow's Current Stage is never touched."
---

# aidlc-environment-provisioning — AI-DLC skill exposure wrapper

This skill exposes the canonical AI-DLC skill without copying it. The real
skill definition is the single source of truth:

`aidlc-source/dist/kiro/.kiro/skills/aidlc-environment-provisioning/SKILL.md`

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
