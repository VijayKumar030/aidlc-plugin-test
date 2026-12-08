#!/usr/bin/env bun
// generate-wrappers.ts — regenerates the plugin's exposure wrappers from the
// vendored AI-DLC source of truth under aidlc-source/.
//
// skills/ holds verbatim copies of the packaged AI-DLC skill directories —
// the real skill data Devin displays and runs, copied unchanged from
// aidlc-source/dist/kiro/.kiro/skills/ — plus the authored Devin-only skills
// (conductor + operational skills) listed in AUTHORED_SKILLS.
//
// Usage: bun integrations/aidlc-bridge/generate-wrappers.ts [--check]

import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";

const ROOT = join(import.meta.dir, "..", "..");
const SOURCE = join(ROOT, "aidlc-source");
const DIST_KIRO = join(SOURCE, "dist", "kiro", ".kiro");
const CORE_STAGES = join(SOURCE, "core", "aidlc-common", "stages");
const DIST_SKILLS = join(DIST_KIRO, "skills");
const CORE_AGENTS = join(SOURCE, "core", "agents");

// ---------------------------------------------------------------------------
// YAML frontmatter helpers (the fields we need are simple scalars / folded >)
// ---------------------------------------------------------------------------

function frontmatter(text: string): { data: Record<string, string>; body: string } {
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { data: {}, body: text };
  const data: Record<string, string> = {};
  const lines = match[1].split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^([A-Za-z_-]+):\s*(.*)$/);
    if (!m) continue;
    const key = m[1];
    let value = m[2];
    if (value === ">" || value === "|" || value === ">-" || value === "|-") {
      const folded: string[] = [];
      while (i + 1 < lines.length && /^\s+\S/.test(lines[i + 1])) {
        folded.push(lines[++i].trim());
      }
      value = folded.join(" ").replace(/\s+/g, " ").trim();
    }
    data[key] = value.replace(/^['"]|['"]$/g, "");
  }
  return { data, body: text.slice(match[0].length) };
}

function yamlQuote(s: string): string {
  return JSON.stringify(s);
}

// ---------------------------------------------------------------------------
// agents/ holds the canonical AI-DLC agent definitions VERBATIM — the real
// agent data Devin displays and runs, copied unchanged from
// aidlc-source/core/agents/ (the harness-neutral source of truth).

// ---------------------------------------------------------------------------
// skills/ — verbatim copies of packaged AI-DLC skill directories. Every file
// in the upstream skill dir is copied unchanged so Devin sees the real skill
// content (SKILL.md plus any supporting files).
// ---------------------------------------------------------------------------

function copyDirFiles(srcDir: string, destPrefix: string, out: Map<string, string>): void {
  for (const entry of readdirSync(srcDir, { withFileTypes: true })) {
    const src = join(srcDir, entry.name);
    const rel = `${destPrefix}/${entry.name}`;
    if (entry.isDirectory()) {
      copyDirFiles(src, rel, out);
    } else if (entry.isFile()) {
      out.set(rel, readFileSync(src, "utf-8"));
    }
  }
}

// ---------------------------------------------------------------------------
// config/routing-map.yaml — generated stage/agent map + intent routing table
// ---------------------------------------------------------------------------

const INTENT_ROWS: [string, string][] = [
  ["requirements, intent, scope, user stories, market research", "aidlc-product-agent"],
  ["review or challenge requirements, stories, or UX artifacts", "aidlc-product-lead-agent"],
  ["UX, UI, wireframes, mockups, accessibility", "aidlc-design-agent"],
  ["feasibility, components, domain model, contracts, NFRs, ADRs", "aidlc-architect-agent"],
  ["review or critique an architecture, design, or code plan", "aidlc-architecture-reviewer-agent"],
  ["AWS, infrastructure design, environments, provisioning", "aidlc-aws-platform-agent"],
  ["implement, code, refactor, fix, reverse engineering, data modelling", "aidlc-developer-agent"],
  ["tests, test strategy, build and test, performance validation", "aidlc-quality-agent"],
  ["threat model, vulnerabilities, secure design, DevSecOps", "aidlc-devsecops-agent"],
  ["CI/CD, pipeline, release, deploy, rollout", "aidlc-pipeline-deploy-agent"],
  ["monitoring, observability, incidents, SRE, feedback", "aidlc-operations-agent"],
  ["regulation, privacy, data classification, audit, compliance", "aidlc-compliance-agent"],
  ["team, plan, Bolts, sequencing, handoffs, delivery", "aidlc-delivery-agent"],
  ["which stages do I need, tailor or compose the workflow", "aidlc-composer-agent"],
];

function stageSlugList(): string {
  const lines: string[] = [];
  for (const phase of readdirSync(CORE_STAGES, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort()) {
    for (const file of readdirSync(join(CORE_STAGES, phase))
      .filter((f) => f.endsWith(".md"))
      .sort()) {
      const { data } = frontmatter(
        readFileSync(join(CORE_STAGES, phase, file), "utf-8"),
      );
      const slug = file.replace(/\.md$/, "");
      const requires = (data.requires_stage ?? "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      lines.push(
        `  - stage: ${slug}`,
        `    phase: ${phase}`,
        `    file: aidlc-source/core/aidlc-common/stages/${phase}/${file}`,
        `    lead_agent: ${data.lead_agent ?? "orchestrator"}`,
        `    reviewer: ${data.reviewer ?? ""}`,
        `    requires_stage: [${requires.join(", ")}]`,
      );
    }
  }
  return lines.join("\n");
}

function routingMap(): string {
  const intents = INTENT_ROWS.map(
    ([signals, agent]) => `  - signals: ${yamlQuote(signals)}\n    agent: ${agent}`,
  ).join("\n");
  return `# routing-map.yaml — GENERATED by integrations/aidlc-bridge/generate-wrappers.ts
# Do not edit by hand; edit the generator and re-run it.
#
# Machine-readable routing model for the aidlc-plugin Devin plugin.
# Canonical stage metadata lives in aidlc-source/core/aidlc-common/stages/;
# this file is a generated index of it, not a second source of truth.

version: 1
source_of_truth: aidlc-source

commands:
  full_workflow:
    - "/aidlc"
    - "/aidlc-plugin:aidlc"
  single_stage: "/aidlc <stage-slug>"
  direct_agent: "aidlc-<name>-agent"

intent_routing:
${intents}

resolution_rules:
  - "Stage beats intent: once a stage is known, its lead_agent wins."
  - "support_agents and reviewer join only as the stage file directs."
  - "Never start the full workflow for a single-agent request."
  - "Never run more than one lead agent per bounded request."

stages:
${stageSlugList()}
`;
}

// ---------------------------------------------------------------------------
// Run
// ---------------------------------------------------------------------------

const AUTHORED_SKILLS = new Set([
  "aidlc",
  "aidlc-conductor",
  "agent-discovery",
  "workflow-status",
  "workflow-recovery",
  "workflow-audit",
]);

function desiredFiles(): Map<string, string> {
  const files = new Map<string, string>();
  const agentFiles = readdirSync(CORE_AGENTS)
    .filter((f) => /^aidlc-.*-agent\.md$/.test(f))
    .sort();
  if (agentFiles.length === 0) {
    console.error(`no canonical agents found under ${CORE_AGENTS}`);
    process.exit(1);
  }
  for (const f of agentFiles) {
    files.set(`agents/${f}`, readFileSync(join(CORE_AGENTS, f), "utf-8"));
  }

  const skillDirs = readdirSync(DIST_SKILLS, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .filter((n) => !AUTHORED_SKILLS.has(n))
    .sort();
  for (const name of skillDirs) {
    const srcDir = join(DIST_SKILLS, name);
    if (!existsSync(join(srcDir, "SKILL.md"))) {
      console.error(`missing canonical skill: ${srcDir}/SKILL.md`);
      process.exit(1);
    }
    copyDirFiles(srcDir, `skills/${name}`, files);
  }

  files.set("config/routing-map.yaml", routingMap());
  return files;
}

// Generated skills are verbatim copies, so they carry no marker. Every
// skills/ directory that is neither authored (AUTHORED_SKILLS) nor in the
// desired set is stale and removed wholesale.
function staleGeneratedSkills(desired: Map<string, string>): string[] {
  const skillsDir = join(ROOT, "skills");
  if (!existsSync(skillsDir)) return [];
  const desiredNames = new Set(
    [...desired.keys()]
      .filter((k) => k.startsWith("skills/"))
      .map((k) => k.split("/")[1]),
  );
  const stale: string[] = [];
  for (const entry of readdirSync(skillsDir, { withFileTypes: true })) {
    if (!entry.isDirectory() || AUTHORED_SKILLS.has(entry.name)) continue;
    if (!desiredNames.has(entry.name)) stale.push(`skills/${entry.name}`);
  }
  return stale;
}

function main(): void {
  const check = process.argv.includes("--check");
  const desired = desiredFiles();
  const stale = staleGeneratedSkills(desired);

  if (check) {
    const outdated = [...desired.entries()].filter(([rel, content]) => {
      const abs = join(ROOT, rel);
      return !existsSync(abs) || readFileSync(abs, "utf-8") !== content;
    });
    if (outdated.length > 0 || stale.length > 0) {
      console.error(
        `wrappers out of date (${outdated.length} stale/missing, ${stale.length} to remove):`,
      );
      for (const [rel] of outdated) console.error(`  ${rel}`);
      for (const rel of stale) console.error(`  ${rel} (remove)`);
      process.exit(1);
    }
    console.log("wrappers up to date");
    return;
  }

  // agents/ holds only generated verbatim copies; config/ only the routing map.
  for (const dir of ["agents", "config"]) {
    const abs = join(ROOT, dir);
    if (existsSync(abs)) rmSync(abs, { recursive: true, force: true });
  }
  for (const rel of stale) {
    rmSync(join(ROOT, rel), { recursive: true, force: true });
  }

  let count = 0;
  for (const [rel, content] of desired) {
    const abs = join(ROOT, rel);
    if (existsSync(abs) && readFileSync(abs, "utf-8") === content) continue;
    mkdirSync(dirname(abs), { recursive: true });
    writeFileSync(abs, content, "utf-8");
    count++;
  }
  const agentCount = [...desired.keys()].filter((k) => k.startsWith("agents/")).length;
  const skillCount = new Set(
    [...desired.keys()]
      .filter((k) => k.startsWith("skills/"))
      .map((k) => k.split("/")[1]),
  ).size;
  console.log(
    `generated ${count} file(s) (${agentCount} agent definitions, ` +
      `${skillCount} skill wrappers, routing-map.yaml); removed ${stale.length} stale`,
  );
}

main();
