# aidlc-bridge — AI-DLC ↔ Devin integration

This directory documents and tools the integration between the Devin plugin
surface (`agents/`, `skills/`, `rules/`, `config/`) and the canonical AI-DLC
engine vendored under `aidlc-source/`.

## Source of truth

`aidlc-source/` is a vendored copy of `VijayKumar030/aidlc-workflows` (see
`aidlc-source/SOURCE` for the pinned commit). It is **read-only**. The plugin
never modifies it and never duplicates its content:

- `aidlc-source/core/` — harness-neutral source of truth (agents, stages,
  protocols, knowledge, sensors, scopes, tools, templates, memory).
- `aidlc-source/dist/kiro/` — the generated Kiro projection retained as the
  runnable engine reference: resolved skills, packaged agents, and
  `tools/aidlc.ts` + the engine modules. It is what the plugin's wrappers and
  skills point at, and what the bridge installs into a target project.

## How the pieces connect

```
User request
   │
   ├─ /aidlc | /aidlc-plugin:aidlc ──► skills/aidlc/SKILL.md (conductor)
   │                                     │
   │                                     ▼
   │                            engine orchestrate next/report
   │                            (canonical AI-DLC engine, installed
   │                             in the target project)
   │
   ├─ aidlc-<name>-agent ──► agents/<name>.md (verbatim agent definition)
   │
   └─ other SDLC request ──► rules/aidlc-routing.md
                             config/routing-map.yaml
                             └─► exactly one agents/<name>.md definition
```

- **Agents** (`agents/`): the real AI-DLC agent definitions, copied
  byte-for-byte from `aidlc-source/dist/kiro/.kiro/agents/` (canonical
  source `aidlc-source/core/agents/`). Devin registers each file as a
  custom subagent profile (`aidlc-plugin:<name>`), so the actual AI-DLC
  names and personas appear in the UI unmodified.
- **Skills** (`skills/`): `aidlc` is the Devin conductor; `aidlc-conductor`
  aliases it; `agent-discovery`, `workflow-status`, `workflow-recovery`,
  `workflow-audit` are thin operational skills over canonical engine
  commands; every other directory is a generated wrapper pointing at the
  canonical packaged `SKILL.md` under `aidlc-source/dist/kiro/.kiro/skills/`.
- **Engine**: workflow state, stage graph, gates, sensors, audit, and
  artifacts are owned by `aidlc.ts engine` inside the *target project* —
  the plugin ships no second workflow engine.

## Installing the engine into a project

The plugin does not install AI-DLC into user projects automatically. When a
workflow route needs the engine and none is present, install the vendored
projection:

```bash
# From the plugin root, into the target project:
cp -r aidlc-source/dist/kiro/.kiro <project>/
cp aidlc-source/dist/kiro/AGENTS.md <project>/   # if present
# merge the shipped .gitignore block per AI-DLC's managed-block policy
```

This is exactly the artifact AI-DLC's own copy-channel installer produces;
it is unmodified. Requires `bun` on PATH. Alternatively install AI-DLC
upstream directly (any supported harness) — the conductor detects
`.kiro`, `.aidlc`, `.claude`, `.codex`, or `.cursor` containing
`tools/aidlc.ts`.

## Updating AI-DLC

1. Update `aidlc-source/` to the new upstream commit (re-vendor or apply the
   upstream diff). Never hand-edit files inside it.
2. If the Kiro projection changed, regenerate it in a fresh upstream clone
   (`bun scripts/package.ts kiro`) and copy `dist/kiro/` back into
   `aidlc-source/dist/kiro/`. The packaging scripts are not vendored.
3. Regenerate wrappers and the routing map:
   `bun integrations/aidlc-bridge/generate-wrappers.ts`
   (`--check` verifies wrappers are current without writing.)
4. Bump `version` in `.devin-plugin/plugin.json`.

## Files

- `generate-wrappers.ts` — regenerates `agents/`, generated `skills/`
  wrappers, and `config/routing-map.yaml` from `aidlc-source/`. Safe to
  re-run; it never touches authored skills or `aidlc-source/`.
