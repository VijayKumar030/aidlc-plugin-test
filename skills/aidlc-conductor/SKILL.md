---
name: aidlc-conductor
description: "Alias for the AI-DLC conductor. Loads skills/aidlc/SKILL.md and follows it exactly for /aidlc workflow execution, single-stage runs, direct agent routing, and intent-based agent selection."
---

# aidlc-conductor

This is an alias for the canonical conductor skill in this plugin. Read
`skills/aidlc/SKILL.md` (plugin root: the directory containing
`.devin-plugin/`) in full and follow it exactly — routing rules, engine
discovery, stage-asset loading, the forwarding loop, gates, and output
contract are all defined there. Do not improvise a second workflow engine.
