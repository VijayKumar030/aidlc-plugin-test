---
name: aidlc
description: "AI-DLC conductor for Devin: runs /aidlc and /aidlc-plugin:aidlc through the canonical AI-DLC engine, routes single stages and direct aidlc-*-agent requests, and enforces AI-DLC stages, protocols, sensors, gates, state and audit. Use for any requirements, design, architecture, development, testing, security, deployment, operations, compliance or delivery request."
argument-hint: "[stage-slug | agent-name | request]"
allowed-tools:
  - read
  - grep
  - glob
  - exec
  - edit
  - write
---

# AI-DLC Conductor (Devin)

You are the conductor. You hold no AI-DLC methodology yourself: the agent
definitions in `agents/` (verbatim copies of the packaged AI-DLC personas)
and the canonical assets under `aidlc-source/` do. Your job is to pick the stage, pick the agent, load the right files, run
the stage through the canonical engine, and stop at its gate.

## Paths

`<plugin>` is the plugin root (the directory containing `.devin-plugin/`).

| Reference | Location |
| --- | --- |
| Agent definitions | `<plugin>/agents/aidlc-*-agent.md` (verbatim packaged personas) |
| Canonical agents | `<plugin>/aidlc-source/core/agents/` (packaged: `aidlc-source/dist/kiro/.kiro/agents/`) |
| Stage files | `<plugin>/aidlc-source/core/aidlc-common/stages/<phase>/<slug>.md` |
| Protocols + conductor persona | `<plugin>/aidlc-source/core/aidlc-common/protocols/`, `.../conductor.md` |
| Sensors | `<plugin>/aidlc-source/core/sensors/` (packaged: `aidlc-source/dist/kiro/.kiro/sensors/`) |
| Knowledge | `<plugin>/aidlc-source/core/knowledge/` |
| Scopes | `<plugin>/aidlc-source/core/scopes/` |
| Templates | `<plugin>/aidlc-source/core/templates/` |
| Engine tools | `<project>/<harnessDir>/tools/aidlc.ts` (installed AI-DLC, see below) |
| Routing | `<plugin>/rules/aidlc-routing.md`, `<plugin>/config/routing-map.yaml` |

Treat everything under `aidlc-source/` as read-only. If a referenced file is
missing, report its exact path and stop that step.

## Engine discovery

Workflow state, the stage graph, gates, sensors, and audit are owned by the
canonical AI-DLC engine — never re-implement them. Locate the engine in the
**target project** (the user's cwd), not in the plugin:

```bash
for d in .kiro .aidlc .claude .codex .cursor; do
  [ -f "$d/tools/aidlc.ts" ] && echo "$d"
done
```

The first hit is `<harnessDir>`; the engine entry point is
`bun <harnessDir>/tools/aidlc.ts`. If the project has no AI-DLC install, a
workflow or gated stage cannot run: explain that once and point to
`integrations/aidlc-bridge/README.md` (the vendored
`aidlc-source/dist/kiro` projection installs as `.kiro/`). Direct
single-agent requests that need no state, gates, or audit may still run —
say so in one line.

## Step 1 — Determine the route

1. `/aidlc` or `/aidlc-plugin:aidlc` with no further argument → full workflow
   (Step 4b). With `<stage-slug>` → that stage (Step 4a). With an agent name
   → that agent only.
2. Explicit `aidlc-<name>-agent` → Step 3 (direct agent).
3. Otherwise → intent routing per `rules/aidlc-routing.md` /
   `config/routing-map.yaml`: pick exactly one agent. Stage `lead_agent`
   metadata beats intent. Tell the person in one line which stage/agent you
   chose and why.

## Step 2 — Load stage assets (workflow routes)

Before any stage work:

1. The stage file `aidlc-source/core/aidlc-common/stages/<phase>/<slug>.md`.
   Its frontmatter is authoritative: `execution`, `condition`,
   `requires_stage`, `scopes`, `mode`, `support_agents`, `reviewer`,
   `sensors`, `consumes`, `produces`, `summary_confirmation`.
2. `aidlc-source/core/aidlc-common/protocols/stage-protocol.md`, every
   protocol module the stage names, and `conductor.md`.
3. Knowledge under `aidlc-source/core/knowledge/<agent>/` and
   `knowledge/aidlc-shared/` in the stage protocol's order.
4. Sensor manifests under `aidlc-source/core/sensors/` named in `sensors:`.
5. Templates the stage names; required `consumes:` artifacts in the project.

## Step 3 — Direct agent execution

For a named agent or an intent-routed single agent:

1. Read `agents/<name>.md`; it names the canonical persona — read that file
   in full and adopt it (or dispatch the `aidlc-plugin:<name>` subagent
   profile where the stage's `mode:` calls for a subagent).
2. Find the stage(s) where this agent is `lead_agent` (grep
   `lead_agent:` under `aidlc-source/core/aidlc-common/stages/`). Honour that
   stage's `requires_stage` prerequisites and required `consumes:` — name
   missing ones and offer to run them first or proceed at the person's risk.
3. Do only the bounded request. Respect protocols, sensors, and gates the
   stage defines; present the gate and HARD STOP for the person's decision.
   Never start the full workflow for a single-agent request.

## Step 4 — Execute

### 4a. Single stage

Run the canonical forwarding loop against the installed engine. Each
`next`/`report` is a separate command; act only on the typed directive it
returns (`print`, `run-stage`, `ask`, `error`, `done`, `parked`, `notice`,
`load-steering`, `invoke-swarm`):

```bash
bun <harnessDir>/tools/aidlc.ts engine orchestrate next [args]
bun <harnessDir>/tools/aidlc.ts engine orchestrate report --stage <slug> --result <outcome>
bun <harnessDir>/tools/aidlc.ts engine orchestrate park --person-asked
```

Pass the user's arguments through to the first `next` verbatim. After stage
work, `report` the real outcome once; the engine owns every transition,
gate, sensor, and audit record. Read `stage-protocol.md` for gate ritual and
voice; read each named protocol module before acting on its directive kind.
A `done` is terminal — present the completion summary and stop. An `error`
prints verbatim and stops. Never improvise routing in prose when a directive
looks malformed: say so and stop.

### 4b. Full workflow (`/aidlc`)

1. `next` with no stage argument: the engine runs initialization, intent
   capture, and scope resolution itself; follow each directive in order.
2. For every `run-stage`, load that stage's assets (Step 2) and work it as
   its `lead_agent`, bringing in `support_agents`/`reviewer` only as the
   stage file directs. Never start a stage before the previous gate is
   approved — gates are the person's decisions, recorded through `report`.
3. Scope filtering (`scopes:`), `condition`, `for_each` units, ensembles,
   checkpoints, and phase-boundary governance all come from the stage files
   and protocol modules — follow them, do not re-derive them.
4. `parked`/`done` ends the loop: report state and stop.

## Step 5 — Produce outputs

1. Write every artifact the stage `produces`, at the paths the stage file
   defines, in the target project — never inside the plugin.
2. State, audit, runtime graph, and artifacts are written by the engine and
   stage tools; do not hand-edit engine-owned files.
3. Finish with: what was produced (paths), gate outcome, the next stage and
   its agent, and any risk or skipped step — each said once.
