// Pure mapping from a registry entry's verdict to a shields.io endpoint-badge
// payload (https://shields.io/badges/endpoint-badge). No file I/O here on
// purpose, so the mapping itself is directly unit-testable.

export const VERDICTS = ["verified", "verified-with-caveats", "could-not-verify"];

const LABEL = "holistis";

export function badgeForVerdict(verdict) {
  switch (verdict) {
    case "verified":
      return { schemaVersion: 1, label: LABEL, message: "verified", color: "brightgreen" };
    case "verified-with-caveats":
      return { schemaVersion: 1, label: LABEL, message: "verified, with caveats", color: "yellow" };
    case "could-not-verify":
      // isError: true is load-bearing, not decoration: shields.io refuses to let a
      // querystring override color/message once this is set, so a "could not verify"
      // badge can't be quietly dressed up as something else downstream.
      return { schemaVersion: 1, label: LABEL, message: "could not verify", color: "red", isError: true };
    default:
      throw new Error(`unknown verdict ${JSON.stringify(verdict)}`);
  }
}
