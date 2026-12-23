#!/usr/bin/env node
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, renameSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { badgeForVerdict } from "../src/badge-mapping.mjs";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
export const DEFAULT_REGISTRY_DIR = join(ROOT, "registry");
export const DEFAULT_BADGE_DIR = join(ROOT, "badge");

const REQUIRED_FIELDS = ["id", "subject", "verdict", "checked_by", "checked_at", "evidence", "method", "scope_note"];
// Deliberately strict: id becomes a filename (badge/<id>.json, reports/<id>.md),
// so anything that is not a plain kebab-case token is rejected rather than
// risking a path escape or a silently-broken output filename.
const SAFE_ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Validates one registry entry. Throws with the field/filename, never returns a verdict. */
export function validateEntry(entry, filename) {
  for (const field of REQUIRED_FIELDS) {
    if (!(field in entry)) throw new Error(`${filename}: missing required field "${field}"`);
  }
  if (typeof entry.id !== "string" || !SAFE_ID.test(entry.id)) {
    throw new Error(`${filename}: id ${JSON.stringify(entry.id)} must be a plain kebab-case token matching ${SAFE_ID}`);
  }
  if (entry.checked_by !== "holistis") {
    throw new Error(`${filename}: checked_by must be "holistis", got ${JSON.stringify(entry.checked_by)}`);
  }
  if (!Array.isArray(entry.evidence) || entry.evidence.length === 0) {
    throw new Error(`${filename}: evidence must be a non-empty array`);
  }
  for (const e of entry.evidence) {
    if (typeof e.label !== "string" || !e.label.trim()) throw new Error(`${filename}: an evidence entry is missing its label`);
    if (typeof e.url !== "string" || !/^https:\/\//.test(e.url)) {
      throw new Error(`${filename}: an evidence entry needs a real https:// url, got ${JSON.stringify(e.url)}`);
    }
  }
}

/**
 * Rebuilds badgeDir from registryDir: every badge file traces to a current
 * registry entry, and a removed entry's old badge does not survive the
 * rebuild as an orphan. Output filenames are the entry's own id, not the
 * source registry filename, so a renamed source file can never silently
 * leave a stale badge behind under the old name.
 *
 * Write-atomicity: the new set of badges is built into a sibling temp
 * directory first; the existing badgeDir is only removed once every entry
 * has validated and every new badge file has been written. A bad entry
 * (or a crash mid-build) throws before badgeDir is touched at all, so a
 * failed build never leaves badgeDir half-old, half-new, or empty.
 */
export function buildBadges(registryDir, badgeDir) {
  const tmpDir = `${badgeDir}.tmp-${process.pid}-${Math.random().toString(36).slice(2)}`;
  if (existsSync(tmpDir)) rmSync(tmpDir, { recursive: true });
  mkdirSync(tmpDir, { recursive: true });

  const built = [];
  try {
    const files = readdirSync(registryDir).filter((f) => f.endsWith(".json")).sort();
    const seenIds = new Set();
    for (const filename of files) {
      const entry = JSON.parse(readFileSync(join(registryDir, filename), "utf8"));
      validateEntry(entry, filename);
      if (seenIds.has(entry.id)) throw new Error(`duplicate id ${JSON.stringify(entry.id)} (seen again in ${filename})`);
      seenIds.add(entry.id);

      const badge = badgeForVerdict(entry.verdict);
      writeFileSync(join(tmpDir, `${entry.id}.json`), JSON.stringify(badge, null, 2) + "\n");
      built.push(entry.id);
    }
  } catch (err) {
    rmSync(tmpDir, { recursive: true, force: true });
    throw err;
  }

  if (existsSync(badgeDir)) rmSync(badgeDir, { recursive: true });
  renameSync(tmpDir, badgeDir);
  return built;
}

const isMain = process.argv[1] && process.argv[1].endsWith("build-badges.mjs");
if (isMain) {
  const built = buildBadges(DEFAULT_REGISTRY_DIR, DEFAULT_BADGE_DIR);
  console.log(`built ${built.length} badge(s): ${built.join(", ")}`);
}
