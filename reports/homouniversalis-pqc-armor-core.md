# homouniversalis-pqc-armor-core

**Subject:** homouniversalis (GitHub user Cheliot)

**Claim:** universal_pqc_armor_core.py and the live /api/sfumato/pqc-armor endpoint independently verify all three signature wings (ES256, ML-DSA, SLH-DSA), and catch 8 of 8 planted mutations.

**Verdict:** `verified-with-caveats`  
**Checked by:** holistis  
**Checked at:** 2026-12-22

## Method

We read universal_pqc_armor_core.py ourselves and called the live /api/sfumato/pqc-armor endpoint ourselves. All three signature wings verify independently, 8 of 8 planted mutations are caught, and the live response carries an honest 'not FIPS-accredited' disclaimer.

## Evidence

- [The claim (PR #2 comment)](https://github.com/aaif/wg-attestation-and-evidence/pull/2#issuecomment-7963817883)

## Scope

The technique holds; this verdict covers the code and the live response only. The project's own naming ("Homo Universalis", "Sfumato", "13 Living Folios") reads as AI-generated filler on first read, which is why this is 'with caveats' rather than a plain 'verified'. A later, more elaborate claim from the same author (a new repository, specific line-number mappings) is covered separately in viveka-web-cross-verifier-mapping, not here.
