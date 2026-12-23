import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { buildBadges } from "../scripts/build-badges.mjs";
import { copyRealRegistryToTmp } from "../scripts/registry-fixtures.mjs";

// Field set per https://shields.io/badges/endpoint-badge, fetched directly
// rather than assumed from memory.
const ALLOWED_FIELDS = new Set([
  "schemaVersion",
  "label",
  "message",
  "color",
  "labelColor",
  "isError",
  "namedLogo",
  "logoSvg",
  "logoColor",
  "logoSize",
  "style",
]);
const REQUIRED_FIELDS = ["schemaVersion", "label", "message"];

test("every generated badge matches shields.io's documented endpoint-badge schema, field by field", () => {
  const { registryDir, badgeDir } = copyRealRegistryToTmp();
  buildBadges(registryDir, badgeDir);
  const files = readdirSync(badgeDir).filter((f) => f.endsWith(".json"));
  assert.ok(files.length > 0, "expected at least one generated badge to check");

  for (const f of files) {
    const badge = JSON.parse(readFileSync(join(badgeDir, f), "utf8"));

    for (const field of REQUIRED_FIELDS) {
      assert.ok(field in badge, `${f}: missing required field "${field}"`);
    }
    assert.equal(badge.schemaVersion, 1, `${f}: schemaVersion must be 1`);
    assert.equal(typeof badge.label, "string", `${f}: label must be a string`);
    assert.ok(badge.label.length > 0, `${f}: label must not be empty`);
    assert.equal(typeof badge.message, "string", `${f}: message must be a string`);
    assert.ok(badge.message.length > 0, `${f}: message must not be empty (shields.io rejects an empty message)`);
    if ("color" in badge) assert.equal(typeof badge.color, "string", `${f}: color must be a string`);
    if ("isError" in badge) assert.equal(typeof badge.isError, "boolean", `${f}: isError must be a real boolean, not a truthy string`);

    for (const key of Object.keys(badge)) {
      assert.ok(ALLOWED_FIELDS.has(key), `${f}: field "${key}" is not in shields.io's documented endpoint-badge schema`);
    }
  }
});
