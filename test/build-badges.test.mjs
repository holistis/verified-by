import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { buildBadges } from "../scripts/build-badges.mjs";

function makeFixtureDirs() {
  const dir = mkdtempSync(join(tmpdir(), "verified-by-test-"));
  const registryDir = join(dir, "registry");
  const badgeDir = join(dir, "badge");
  mkdirSync(registryDir, { recursive: true });
  return { registryDir, badgeDir };
}

function validEntry(id, verdict = "verified") {
  return {
    id,
    subject: { repo: "example/example", claim: "a test claim" },
    verdict,
    checked_by: "holistis",
    checked_at: "2026-12-23",
    evidence: [{ label: "example evidence", url: "https://example.com/evidence" }],
    method: "test method",
    scope_note: "test scope note",
  };
}

test("builds one badge per registry entry, matching ids", () => {
  const { registryDir, badgeDir } = makeFixtureDirs();
  writeFileSync(join(registryDir, "a.json"), JSON.stringify(validEntry("a")));
  writeFileSync(join(registryDir, "b.json"), JSON.stringify(validEntry("b", "could-not-verify")));

  const built = buildBadges(registryDir, badgeDir);

  assert.deepEqual(built.sort(), ["a", "b"]);
  assert.deepEqual(readdirSync(badgeDir).sort(), ["a.json", "b.json"]);
  const badgeA = JSON.parse(readFileSync(join(badgeDir, "a.json"), "utf8"));
  assert.equal(badgeA.message, "verified");
  const badgeB = JSON.parse(readFileSync(join(badgeDir, "b.json"), "utf8"));
  assert.equal(badgeB.isError, true);
});

// Mutation matrix: wijzigen (verkeerd verdict), weghalen (ontbrekend veld),
// toevoegen (dubbele id), omwisselen (id vs bestandsnaam), leegmaken (lege evidence).

test("mutation (weghalen): a registry entry missing evidence is rejected, not silently badged", () => {
  const { registryDir, badgeDir } = makeFixtureDirs();
  const broken = validEntry("a");
  delete broken.evidence;
  writeFileSync(join(registryDir, "a.json"), JSON.stringify(broken));
  assert.throws(() => buildBadges(registryDir, badgeDir), /evidence/);
});

test("mutation (leegmaken): an empty evidence array is rejected", () => {
  const { registryDir, badgeDir } = makeFixtureDirs();
  writeFileSync(join(registryDir, "a.json"), JSON.stringify({ ...validEntry("a"), evidence: [] }));
  assert.throws(() => buildBadges(registryDir, badgeDir), /evidence/);
});

test("mutation (omwisselen): an id with unsafe characters (path traversal shape) is rejected", () => {
  const { registryDir, badgeDir } = makeFixtureDirs();
  writeFileSync(join(registryDir, "a.json"), JSON.stringify(validEntry("../etc/passwd")));
  assert.throws(() => buildBadges(registryDir, badgeDir), /kebab-case/);
});

test("mutation (toevoegen): a duplicate id across two different files is rejected, not silently overwritten", () => {
  const { registryDir, badgeDir } = makeFixtureDirs();
  // Two distinct source files legitimately claiming the same id (e.g. a copy-pasted
  // entry whose id field was never updated) -- the filename no longer decides the
  // id, so this is the only thing standing between "two entries" and "one, silently".
  writeFileSync(join(registryDir, "first.json"), JSON.stringify(validEntry("a")));
  writeFileSync(join(registryDir, "second.json"), JSON.stringify(validEntry("a", "could-not-verify")));
  assert.throws(() => buildBadges(registryDir, badgeDir), /duplicate id/);
});

test("mutation (wijzigen): an invalid verdict value is rejected rather than defaulting to a badge", () => {
  const { registryDir, badgeDir } = makeFixtureDirs();
  writeFileSync(join(registryDir, "a.json"), JSON.stringify(validEntry("a", "mostly-fine")));
  assert.throws(() => buildBadges(registryDir, badgeDir), /unknown verdict/);
});

test("mutation (weghalen): an evidence entry without a real https url is rejected", () => {
  const { registryDir, badgeDir } = makeFixtureDirs();
  const broken = validEntry("a");
  broken.evidence = [{ label: "example", url: "not-a-url" }];
  writeFileSync(join(registryDir, "a.json"), JSON.stringify(broken));
  assert.throws(() => buildBadges(registryDir, badgeDir), /real https/);
});

test("an orphan badge file from a removed registry entry does not survive a rebuild", () => {
  const { registryDir, badgeDir } = makeFixtureDirs();
  writeFileSync(join(registryDir, "a.json"), JSON.stringify(validEntry("a")));
  buildBadges(registryDir, badgeDir);
  assert.deepEqual(readdirSync(badgeDir), ["a.json"]);

  rmSync(join(registryDir, "a.json"));
  writeFileSync(join(registryDir, "b.json"), JSON.stringify(validEntry("b")));
  buildBadges(registryDir, badgeDir);

  assert.deepEqual(readdirSync(badgeDir), ["b.json"]);
});
