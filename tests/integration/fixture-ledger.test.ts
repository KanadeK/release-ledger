import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createFixtureRepo } from "../helpers/fixture.js";
import { readGitLog } from "../../src/adapters/git.js";
import { readSbomDiff } from "../../src/adapters/files.js";
import { buildReleaseLedger } from "../../src/core/ledger.js";

let tmp = "";

afterEach(async () => {
  if (tmp) {
    await rm(tmp, { recursive: true, force: true });
  }
});

describe("Fixture-backed ledger", () => {
  it("generates expected release facts from a real temporary Git repository", async () => {
    tmp = await mkdtemp(path.join(os.tmpdir(), "release-ledger-"));
    const repo = await createFixtureRepo(path.join(tmp, "repo"));
    const commits = await readGitLog({ repoPath: repo, from: "v0.0.0", to: "v0.1.0" });
    const sbomDiff = await readSbomDiff("examples/fixture-repo/sbom-v0.0.0.json", "examples/fixture-repo/sbom-v0.1.0.json");
    const prs = JSON.parse(await readFile("examples/fixture-repo/prs.json", "utf8"));

    const ledger = buildReleaseLedger({
      project: "Release Ledger",
      version: "v0.1.0",
      generatedAt: "2026-07-18T00:00:00.000Z",
      from: "v0.0.0",
      to: "v0.1.0",
      commits,
      pullRequests: prs,
      sbomDiff
    });

    expect(commits).toHaveLength(9);
    expect(ledger.breakingChanges).toHaveLength(3);
    expect(ledger.migrationSteps).toHaveLength(3);
    expect(ledger.sbomDiff.added).toHaveLength(1);
    expect(ledger.sbomDiff.removed).toHaveLength(1);
    expect(ledger.sbomDiff.licenseChanged).toHaveLength(1);
  });
});
