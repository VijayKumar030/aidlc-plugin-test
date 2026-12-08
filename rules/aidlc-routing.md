---
description: "AI-DLC routing: map an SDLC request to its stage and to exactly one AI-DLC agent. Use whenever the aidlc skill selects an agent."
trigger: model_decision
---

# AI-DLC Routing

The `aidlc` skill (`skills/aidlc/SKILL.md`) applies this rule. The generated
machine-readable form lives in `config/routing-map.yaml`; the canonical stage
metadata lives in `aidlc-source/core/aidlc-common/stages/`. Evaluate in
order; the first match wins.

## 1. Command routing

| Request | Route |
| --- | --- |
| `/aidlc` or `/aidlc-plugin:aidlc` | Full workflow through the `aidlc` conductor skill and the canonical AI-DLC engine |
| `/aidlc <stage-slug>` (e.g. `/aidlc code-generation`) | That stage only; agent = the stage's `lead_agent` |
| Names an agent (e.g. `aidlc-quality-agent`) | That agent only, via `agents/<name>.md` |

## 2. Intent routing (no command, no agent name)

| SDLC area | Signals | Agent |
| --- | --- | --- |
| Requirements | idea, intent, scope, requirements, user stories, market research | `aidlc-product-agent` |
| Requirements Review | review/challenge requirements, stories or UX | `aidlc-product-lead-agent` |
| Design | UX, UI, wireframes, mockups, accessibility | `aidlc-design-agent` |
| Architecture | feasibility, components, domain model, contracts, NFRs, ADRs | `aidlc-architect-agent` |
| Architecture Review | review/critique an architecture, design or code plan | `aidlc-architecture-reviewer-agent` |
| Cloud Platform | AWS, infrastructure design, environments | `aidlc-aws-platform-agent` |
| Development | implement, code, refactor, fix, reverse engineering | `aidlc-developer-agent` |
| Testing | tests, test strategy, build and test, performance | `aidlc-quality-agent` |
| Security | threat model, vulnerabilities, secure design, DevSecOps | `aidlc-devsecops-agent` |
| Deployment | CI/CD, pipeline, release, deploy, rollout | `aidlc-pipeline-deploy-agent` |
| Operations | monitoring, observability, incidents, SRE, feedback | `aidlc-operations-agent` |
| Compliance | regulation, privacy, data classification, audit | `aidlc-compliance-agent` |
| Delivery Governance | team, plan, Bolts, sequencing, handoffs | `aidlc-delivery-agent` |
| Workflow composition | "which stages do I need", tailor the workflow | `aidlc-composer-agent` |

## 3. Resolution rules

- **Stage beats intent.** Once the stage is known, its `lead_agent` in the
  stage file under `aidlc-source/core/aidlc-common/stages/` is the agent.
  `support_agents` and `reviewer` join only as that stage file directs.
- **Ambiguous intent.** Pick the agent whose area covers the requested
  output (artifact), not the topic. If two still fit, ask the person once.
- **No row matches.** Compare the request with the `description` frontmatter
  of every `agents/*.md` definition and pick the best fit.
- **Never** start the full workflow for a single-agent request, and never run
  more than one lead agent per bounded request.
- All agent names are the real AI-DLC names (`aidlc-*-agent`). Never use
  generic aliases.
