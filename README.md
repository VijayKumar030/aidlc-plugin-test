# aidlc-plugin

Production-ready Devin plugin that exposes the full AI-DLC (AI-Driven
Development Life Cycle) methodology: every AI-DLC agent, every AI-DLC
skill, and the canonical AI-DLC workflow engine — with
`VijayKumar030/aidlc-workflows` vendored under `aidlc-source/` as the single
source of truth.

This repository is an **integration layer**. It contains no AI-DLC
methodology of its own: `agents/` holds verbatim copies of the packaged
AI-DLC agent definitions, skills are exposure wrappers that name and defer
to the canonical assets, and workflow execution is delegated to the real
`aidlc.ts engine`.

## Layout

```
aidlc-plugin/
├── .devin-plugin/plugin.json   # discovery + registration manifest
├── AGENTS.md                   # always-on plugin rules
├── rules/aidlc-routing.md      # intent → stage → agent routing rule
├── config/routing-map.yaml     # generated routing index (do not hand-edit)
├── agents/                     # 14 AI-DLC agent definitions (verbatim copies)
├── skills/                     # conductor + operational + skill wrappers
├── aidlc-common/               # layout mirror → pointers to aidlc-source
├── initialization|ideation|inception|construction|operation/
│                               # phase layout mirror → pointers
├── integrations/aidlc-bridge/  # engine bridge docs + wrapper generator
└── aidlc-source/               # vendored AI-DLC subset (read-only source of truth):
                                #   core/ + dist/kiro/ + AGENTS.md, LICENSE, SOURCE
```

## Usage in Devin

- `/aidlc` or `/aidlc-plugin:aidlc` — full workflow or a named stage through
  the conductor skill and the canonical engine.
- `aidlc-architect-agent`, `aidlc-developer-agent`, … — direct single-agent
  execution via the `agents/` definitions (also selectable as subagent
  profiles `aidlc-plugin:<name>`).
- Any other SDLC request — intent routing selects exactly one agent.
- `agent-discovery`, `workflow-status`, `workflow-recovery`,
  `workflow-audit` — operational skills over the canonical engine.

Workflow routes require AI-DLC installed in the target project (any
harness dir containing `tools/aidlc.ts`); see
`integrations/aidlc-bridge/README.md` for the install bridge.

## Maintenance

After updating `aidlc-source/`, run
`bun integrations/aidlc-bridge/generate-wrappers.ts` to regenerate wrappers
and `config/routing-map.yaml` (`--check` verifies without writing).
