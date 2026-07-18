import { describe, expect, it } from "vitest";
import { buildReleaseLedger } from "../../src/core/ledger.js";

describe("Migration enforcement", () => {
  it("throws when a breaking change lacks a migration footer", () => {
    expect(() =>
      buildReleaseLedger({
        project: "Release Ledger",
        version: "v0.1.0",
        generatedAt: "2026-07-18T00:00:00.000Z",
        commits: [
          {
            hash: "abc",
            subject: "feat!: remove legacy mode",
            body: "BREAKING CHANGE: legacy mode removed.",
            authorName: "KanadeK",
            authorEmail: "121669563+KanadeK@users.noreply.github.com",
            date: "2026-07-18T00:00:00.000Z"
          }
        ],
        sbomDiff: { added: [], removed: [], licenseChanged: [] }
      })
    ).toThrow(/missing migration/i);
  });
});
