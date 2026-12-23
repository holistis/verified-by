# jube-home-sanctions-source-fix

**Subject:** jube-home/aml-fraud-transaction-monitoring

**Claim:** The retired UK sanctions-list source (OFSI's ConList.csv, returning HTTP 409) was replaced with a working URL, and the fix was merged.

**Verdict:** `verified`  
**Checked by:** holistis  
**Checked at:** 2026-12-22

## Method

We reported the dead sanctions-list URL ourselves. We then independently confirmed the maintainer's replacement URL actually appears in the merged source file (Jube.Migrations/Branches/VueVapor/Helpers/SanctionData.cs) and that the merge commit is real.

## Evidence

- [Our report (issue #201)](https://github.com/jube-home/aml-fraud-transaction-monitoring/issues/201)
- [Merge commit f2a94c83](https://github.com/jube-home/aml-fraud-transaction-monitoring/commit/f2a94c83930abd15b18a1e2fa76d9bbe2dc9f13c)

## Scope

This confirms only that this one fix is real and merged. It says nothing about the rest of the project.
