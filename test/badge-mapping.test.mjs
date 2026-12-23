import { test } from "node:test";
import assert from "node:assert/strict";
import { badgeForVerdict, VERDICTS } from "../src/badge-mapping.mjs";

test("verified maps to a green, non-error badge", () => {
  const b = badgeForVerdict("verified");
  assert.equal(b.schemaVersion, 1);
  assert.equal(b.label, "holistis");
  assert.equal(b.message, "verified");
  assert.equal(b.color, "brightgreen");
  assert.equal(b.isError, undefined);
});

test("verified-with-caveats maps to yellow and a distinct message", () => {
  const b = badgeForVerdict("verified-with-caveats");
  assert.equal(b.message, "verified, with caveats");
  assert.equal(b.color, "yellow");
});

test("could-not-verify maps to a red, loud error badge", () => {
  const b = badgeForVerdict("could-not-verify");
  assert.equal(b.message, "could not verify");
  assert.equal(b.color, "red");
  assert.equal(b.isError, true);
});

test("an unknown verdict throws instead of defaulting to a clean badge", () => {
  assert.throws(() => badgeForVerdict("fine-i-guess"), /unknown verdict/);
  assert.throws(() => badgeForVerdict(undefined), /unknown verdict/);
});

test("every declared verdict has a mapping", () => {
  for (const v of VERDICTS) assert.doesNotThrow(() => badgeForVerdict(v));
});

// Mutation checks: these are the specific assertions that must fail if
// badgeForVerdict regresses toward a silent "all clean" default.
test("mutation: could-not-verify must never render green or drop isError", () => {
  const b = badgeForVerdict("could-not-verify");
  assert.notEqual(b.color, "brightgreen");
  assert.equal(b.isError, true); // strict: a dropped isError (undefined) must fail this, not just be falsy
});

test("mutation: verified-with-caveats must not read as a plain 'verified'", () => {
  const b = badgeForVerdict("verified-with-caveats");
  assert.notEqual(b.message, "verified");
  assert.notEqual(b.color, badgeForVerdict("verified").color);
});
