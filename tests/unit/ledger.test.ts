import { describe, expect, it } from "vitest";
import { buildReleaseLedger } from "../../src/core/ledger.js";
import type { RawCommit } from "../../src/core/types.js";

const commits: RawCommit[] = [
  {
    hash: "11111111",
    subject: "feat!: rename config (#1)",
    body: "BREAKING CHANGE: config renamed.\nMigration: Rename oldConfig to config.",
    authorName: "KanadeK",
    authorEmail: "121669563+KanadeK@users.noreply.github.com",
    date: "2026-07-18T00:00:00.000Z"
  },
  {
    hash: "22222222",
    subject: "fix: handle empty SBOM",
    body: "",
    authorName: "KanadeK",
    authorEmail: "121669563+KanadeK@users.noreply.github.com",
    date: "2026-07-18T00:01:00.000Z"
  }
];

describe("Release ledger", () => {
  it("builds distinct developer, product, and compliance views", () => {
    const ledger = buildReleaseLedger({
      project: "Release Ledger",
      version: "v0.1.0",
      generatedAt: "2026-07-18T00:00:00.000Z",
      commits,
      pullRequests: [{ number: 1, title: "Config rename", labels: ["breaking"] }],
      sbomDiff: {
        added: [{ name: "simple-git", version: "3.28.0", licenses: ["MIT"] }],
        removed: [],
        licenseChanged: []
      }
    });

    expect(ledger.breakingChanges).toHaveLength(1);
    expect(ledger.migrationSteps).toEqual(["Rename oldConfig to config."]);
    expect(ledger.views.developer.summary).toContain("2 commits");
    expect(ledger.views.product.summary).toContain("1 user-visible");
    expect(ledger.views.compliance.summary).toContain("1 SBOM additions");
  });
});
