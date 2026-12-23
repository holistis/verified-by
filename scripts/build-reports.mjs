#!/usr/bin/env node
// Renders reports/<id>.md from registry/<id>.json. The registry is the only
// source of truth; a hand-edited report would just be overwritten here.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, renameSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
export const DEFAULT_REGISTRY_DIR = join(ROOT, "registry");
export const DEFAULT_REPORTS_DIR = join(ROOT, "reports");

export function renderReport(entry) {
  const evidence = entry.evidence.map((e) => `- [${e.label}](${e.url})`).join("\n");
  return (
    `# ${entry.id}\n\n` +
    `**Subject:** ${entry.subject.repo}\n\n` +
    `**Claim:** ${entry.subject.claim}\n\n` +
    `**Verdict:** \`${entry.verdict}\`  \n` +
    `**Checked by:** ${entry.checked_by}  \n` +
    `**Checked at:** ${entry.checked_at}\n\n` +
    `## Method\n\n${entry.method}\n\n` +
    `## Evidence\n\n${evidence}\n\n` +
    `## Scope\n\n${entry.scope_note}\n`
  );
}

// Same write-atomicity as build-badges.mjs: the new report set is built in a
// sibling temp directory first, so a bad entry or a crash mid-build leaves
// reportsDir untouched, and reportsDir is rebuilt from scratch each time so
// a removed registry entry's old report does not survive as an orphan.
export function buildReports(registryDir, reportsDir) {
  const tmpDir = `${reportsDir}.tmp-${process.pid}-${Math.random().toString(36).slice(2)}`;
  if (existsSync(tmpDir)) rmSync(tmpDir, { recursive: true });
  mkdirSync(tmpDir, { recursive: true });

  const built = [];
  try {
    const files = readdirSync(registryDir).filter((f) => f.endsWith(".json")).sort();
    for (const filename of files) {
      const entry = JSON.parse(readFileSync(join(registryDir, filename), "utf8"));
      writeFileSync(join(tmpDir, `${entry.id}.md`), renderReport(entry));
      built.push(entry.id);
    }
  } catch (err) {
    rmSync(tmpDir, { recursive: true, force: true });
    throw err;
  }

  if (existsSync(reportsDir)) rmSync(reportsDir, { recursive: true });
  renameSync(tmpDir, reportsDir);
  return built;
}

const isMain = process.argv[1] && process.argv[1].endsWith("build-reports.mjs");
if (isMain) {
  const built = buildReports(DEFAULT_REGISTRY_DIR, DEFAULT_REPORTS_DIR);
  console.log(`built ${built.length} report(s): ${built.join(", ")}`);
}
