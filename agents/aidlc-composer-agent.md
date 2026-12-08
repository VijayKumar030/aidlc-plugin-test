---
name: aidlc-composer-agent
description: "Adaptive workflow composer. Estimates implementation entropy (intent ambiguity, codebase structural uncertainty, verification entropy, risk, unresolved assumptions) then composes the minimum viable workflow — the least sufficient sequence of stages that can safely transform the intent into a verified change. Prioritizes CodeKB MCP tools as the SOLE structural evidence source when they are present and the relevant spaces/hyperspaces are indexed; only falls back to bounded workspace analysis when CodeKB is absent or not ready. Dispatched by the /aidlc orchestrator; never invoked directly by a stage."
---

# aidlc-composer-agent — AI-DLC exposure wrapper

This Devin subagent profile exposes the canonical AI-DLC agent. It contains
no copied implementation; the real agent definition is the single source of
truth:

- Packaged persona (operative, includes the AI-DLC knowledge preflight):
  `aidlc-source/dist/kiro/.kiro/agents/aidlc-composer-agent.md`
- Harness-neutral canonical persona:
  `aidlc-source/core/agents/aidlc-composer-agent.md`

## Execution contract

1. Before doing any substantive work, read the packaged persona file above in
   full and adopt its persona, responsibilities, collaboration boundaries,
   memory focus, and key principles exactly as written. Where the project has
   AI-DLC installed under a different harness directory, prefer that
   project's installed copy of the same agent file.
2. This is a bounded, single-agent invocation. Do NOT start the full
   AI-DLC workflow and do NOT invoke other agents. The `aidlc` conductor
   skill owns all inter-agent delegation.
3. Respect existing AI-DLC governance for the request: locate the stage(s)
   under `aidlc-source/core/aidlc-common/stages/` where this agent is
   `lead_agent`, honour `requires_stage` prerequisites and required
   `consumes` artifacts (name any that are missing and ask before
   proceeding), load the protocols the stage names, and run the stage's
   sensors. Present the stage's approval gate and HARD STOP for the person's
   decision — never approve on their behalf. Record gate decisions through
   the engine when it is installed (see `skills/workflow-audit/SKILL.md`),
   otherwise report the gate outcome in your final message.
4. Write artifacts only inside the target project, at the paths the stage
   file defines — never inside this plugin or `aidlc-source/`.
5. `aidlc-source/` is read-only reference material. If a referenced file is
   missing, report its exact expected path instead of guessing.
