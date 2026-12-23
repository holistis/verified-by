// Shared test helper: copies the real registry into a fresh tmp dir so
// tests build badges/reports there, never into the repo's own live
// badge/reports directories. Without this, two test files that both call
// buildBadges(DEFAULT_REGISTRY_DIR, DEFAULT_BADGE_DIR) race on the same
// real directory (node:test runs separate test files concurrently).
import { mkdtempSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DEFAULT_REGISTRY_DIR } from "./build-badges.mjs";

export function copyRealRegistryToTmp() {
  const dir = mkdtempSync(join(tmpdir(), "verified-by-real-"));
  const registryDir = join(dir, "registry");
  mkdirSync(registryDir, { recursive: true });
  for (const f of readdirSync(DEFAULT_REGISTRY_DIR).filter((name) => name.endsWith(".json"))) {
    writeFileSync(join(registryDir, f), readFileSync(join(DEFAULT_REGISTRY_DIR, f)));
  }
  return { registryDir, badgeDir: join(dir, "badge"), reportsDir: join(dir, "reports") };
}
