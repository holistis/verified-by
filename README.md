# verified-by

A small, static registry of specific technical claims we (holistis) have
independently checked, and an embeddable badge for each one.

No dependencies beyond Node's standard library.

## What this is not

- **Not a score of a whole project.** [HVTracker](https://hvtracker.net/) and
  similar tools already rate a repository's overall supply-chain hygiene from
  automated signals (OSSF Scorecard, signed commits, provenance). This does
  something narrower: one badge for one named claim, checked by reading the
  actual code or evidence ourselves, on one date.
- **Not a certification.** A `verified` badge means we read the specific
  thing named in that entry's `subject.claim` and the evidence held up on
  `checked_at`. It is not affiliated with, or endorsed by, any standards
  body, registry, or the project the claim is about. It says nothing about
  the rest of that project, and nothing about whether the claim still holds
  true later.
- **Not automated.** Every entry here was read and judged by us, not
  computed from a scanner. `could-not-verify` exists so that a claim we
  looked at and couldn't confirm gets a loud red badge instead of silence,
  the same fail-closed principle
  [agent-receipt-verify](https://github.com/holistis/agent-receipt-verify)
  and [ap2-mandate-verify](https://github.com/holistis/ap2-mandate-verify)
  use for their own verdicts.

## Verdicts

Exactly three, never a silent default:

| Verdict | Badge | Meaning |
|---|---|---|
| `verified` | green | We checked the claim against real evidence (code, a live response, a commit) ourselves, and it held. |
| `verified-with-caveats` | yellow | The claim held, but something adjacent to it (naming, framing, a separate and unverified claim from the same source) is called out in that entry's `scope_note`. |
| `could-not-verify` | red, `isError: true` | We looked and could not confirm it. This is a finding, not an omission. |

## Embedding a badge

```md
[![holistis](https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/holistis/verified-by/main/badge/<id>.json)](https://github.com/holistis/verified-by/blob/main/reports/<id>.md)
```

For example, the jube-home entry below:

```md
[![holistis](https://img.shields.io/endpoint?url=https://raw.githubusercontent.com/holistis/verified-by/main/badge/jube-home-sanctions-source-fix.json)](https://github.com/holistis/verified-by/blob/main/reports/jube-home-sanctions-source-fix.md)
```

The badge links to its report under `reports/<id>.md`, which carries the
full claim, method and evidence.

## How this is built

`registry/*.json` is the only source of truth. `npm run build` regenerates
`badge/*.json` (shields.io's
[endpoint-badge](https://shields.io/badges/endpoint-badge) format) and
`reports/*.md` from it. Nothing is written to either directory by hand; a
hand-edited badge or report is overwritten on the next build.

`npm test` validates every registry entry (required fields, a real
`https://` evidence URL, an id that matches its filename, no duplicate
ids), checks that `badge/` and `reports/` stay exactly in sync with
`registry/` (no orphan left behind when an entry is removed), and checks
every generated badge against shields.io's documented schema field by
field.

## Registry format

```json
{
  "id": "matches-the-filename",
  "subject": { "repo": "owner/repo", "claim": "the exact, narrow thing checked" },
  "verdict": "verified | verified-with-caveats | could-not-verify",
  "checked_by": "holistis",
  "checked_at": "YYYY-MM-DD",
  "evidence": [{ "label": "...", "url": "https://..." }],
  "method": "what we actually did to check it",
  "scope_note": "what this does and does not claim"
}
```

## Disputing or correcting an entry

Open an issue naming the entry's `id`. The same applies to every claim we
check elsewhere: we would rather correct a wrong verdict in public than
leave it standing.
