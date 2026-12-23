# viveka-web-cross-verifier-mapping

**Subject:** David-Porto-Baraldes/Viveka_Web (GitHub user Cheliot)

**Claim:** At pinned commit 7794e95, universal_pqc_armor_core.py (lines 490-545) independently rejects classical-wing and PQ-wing tampering via mutants M1, M2, M4 and M5, and a2a_dispute_resolution_escrow_arbiter.py (lines 375-403) detects a tampered escrow_amount (mutant M03) and a wrong pii_salt commitment (mutant M08).

**Verdict:** `verified`  
**Checked by:** holistis  
**Checked at:** 2026-12-23

## Method

We fetched the three named files ourselves at the pinned commit, recomputed their SHA-256 digests (all three matched the digests Cheliot published), and read universal_pqc_armor_core.py lines 490-545 and a2a_dispute_resolution_escrow_arbiter.py lines 375-403 directly. The mutant names and what each one tampers (classical signature, lattice z-coefficient, SLH/FORS secret, a rogue classical re-sign, escrow_amount, pii_salt) match his description.

## Evidence

- [The claim (PR #2 comment)](https://github.com/aaif/wg-attestation-and-evidence/pull/2#issuecomment-7987217860)
- [Pinned commit 7794e95](https://github.com/David-Porto-Baraldes/Viveka_Web/tree/7794e95e2bf7eae11d3e29ee336f66bb92e15e9e)

## Scope

This covers only the specific files, line ranges and mutant names named in the claim, at this one commit. It is not a review of the rest of the Viveka_Web project, and it is not affiliated with Cheliot or Viveka_Web.
