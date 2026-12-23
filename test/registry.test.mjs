import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { validateEntry, buildBadges, DEFAULT_REGISTRY_DIR } from "../scripts/build-badges.mjs";
import { buildReports } from "../scripts/build-reports.mjs";
import { VERDICTS } from "../src/badge-mapping.mjs";
import { copyRealRegistryToTmp } from "../scripts/registry-fixtures.mjs";

test("the real registry has at least the two seeded entries, each individually valid", () => {
  const files = readdirSync(DEFAULT_REGISTRY_DIR).filter((f) => f.endsWith(".json"));
  assert.ok(files.length >= 2, "expected at least 2 seeded registry entries");
  for (const f of files) {
    const entry = JSON.parse(readFileSync(join(DEFAULT_REGISTRY_DIR, f), "utf8"));
    assert.doesNotThrow(() => validateEntry(entry, f));
    assert.ok(VERDICTS.includes(entry.verdict), `${f} has an unlisted verdict ${entry.verdict}`);
  }
});

test("the real registry's badges are in sync (no orphans, nothing missing) when built into a scratch copy", () => {
  const { registryDir, badgeDir } = copyRealRegistryToTmp();
  const built = buildBadges(registryDir, badgeDir);
  const registryIds = readdirSync(registryDir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => JSON.parse(readFileSync(join(registryDir, f), "utf8")).id);
  assert.deepEqual(built.sort(), registryIds.sort());
  assert.deepEqual(
    readdirSync(badgeDir).map((f) => f.replace(/\.json$/, "")).sort(),
    registryIds.sort()
  );
});

test("every seeded entry gets a matching report when built into a scratch copy", () => {
  const { registryDir, reportsDir } = copyRealRegistryToTmp();
  buildReports(registryDir, reportsDir);
  for (const f of readdirSync(registryDir).filter((name) => name.endsWith(".json"))) {
    const entry = JSON.parse(readFileSync(join(registryDir, f), "utf8"));
    assert.ok(existsSync(join(reportsDir, `${entry.id}.md`)), `missing report for ${entry.id}`);
  }
});

test("the jube-home entry is verified and cites the real merge commit", () => {
  const entry = JSON.parse(readFileSync(join(DEFAULT_REGISTRY_DIR, "jube-home-sanctions-source-fix.json"), "utf8"));
  assert.equal(entry.verdict, "verified");
  assert.ok(entry.evidence.some((e) => e.url.includes("f2a94c83930abd15b18a1e2fa76d9bbe2dc9f13c")));
});

test("the Cheliot entry is verified-with-caveats and points his second claim to its own entry", () => {
  const entry = JSON.parse(readFileSync(join(DEFAULT_REGISTRY_DIR, "homouniversalis-pqc-armor-core.json"), "utf8"));
  assert.equal(entry.verdict, "verified-with-caveats");
  assert.match(entry.scope_note, /viveka-web-cross-verifier-mapping/);
});

test("the Viveka_Web cross-verifier mapping is verified against the pinned commit", () => {
  const entry = JSON.parse(readFileSync(join(DEFAULT_REGISTRY_DIR, "viveka-web-cross-verifier-mapping.json"), "utf8"));
  assert.equal(entry.verdict, "verified");
  assert.ok(entry.evidence.some((e) => e.url.includes("7794e95e2bf7eae11d3e29ee336f66bb92e15e9e")));
});
