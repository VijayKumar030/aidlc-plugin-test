---
name: aidlc-knowledge
description: "Index the team's own documents — PDFs, Word files, Markdown, plain text — into a per-space catalog the AI-DLC agents can cite. Wraps `aidlc-knowledge.ts`: onboard, sync, list, show, associate, dissociate, rebind, summarize. Every catalog row is written by the tool under a workspace lock; this skill never edits the catalog by hand and never advances workflow state."
---

# aidlc-knowledge — AI-DLC skill exposure wrapper

This skill exposes the canonical AI-DLC skill without copying it. The real
skill definition is the single source of truth:

`aidlc-source/dist/kiro/.kiro/skills/aidlc-knowledge/SKILL.md`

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
