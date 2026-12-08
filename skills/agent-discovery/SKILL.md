---
name: agent-discovery
description: "List every AI-DLC agent exposed by this plugin with its canonical source, lead stages, and routing signals. Read-only discovery; changes nothing."
argument-hint: "[agent-name filter]"
---

# agent-discovery

Report the AI-DLC agent registry exposed by this plugin. All data comes from
canonical sources — do not invent agents.

1. List `agents/aidlc-*-agent.md` in the plugin root; each file is a
   verbatim packaged AI-DLC persona (canonical source under `aidlc-source/`).
2. For each agent, extract `display_name`/`description` from its canonical
   persona and the stages where it is `lead_agent` by grepping
   `lead_agent:` under `aidlc-source/core/aidlc-common/stages/`.
3. Cross-reference `config/routing-map.yaml` `intent_routing` for the intent
   signals that select each agent.
4. Print a table: agent name | display name | lead stages | intent signals |
   canonical path. If an argument filters by name, show only matches.

This skill never runs an agent, never advances workflow state, and never
writes files.
