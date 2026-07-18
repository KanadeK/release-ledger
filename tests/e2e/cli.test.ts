import { mkdtemp, readFile, rm } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createFixtureRepo } from "../helpers/fixture.js";

let tmp = "";

afterEach(async () => {
  if (tmp) {
    await rm(tmp, { recursive: true, force: true });
  }
});

describe("CLI E2E", () => {
  it("exports Markdown, JSON, and HTML from the fixture release range", async () => {
    tmp = await mkdtemp(path.join(os.tmpdir(), "release-ledger-e2e-"));
    const repo = await createFixtureRepo(path.join(tmp, "repo"));
    const out = path.join(tmp, "out");

    const result = spawnSync(
      npxCommand(),
      [
        "tsx",
        "src/cli.ts",
        "generate",
        "--repo",
        repo,
        "--from",
        "v0.0.0",
        "--to",
        "v0.1.0",
        "--base-sbom",
        "examples/fixture-repo/sbom-v0.0.0.json",
        "--head-sbom",
        "examples/fixture-repo/sbom-v0.1.0.json",
        "--prs",
        "examples/fixture-repo/prs.json",
        "--out",
        out,
        "--formats",
        "markdown,json,html"
      ],
      { encoding: "utf8", shell: process.platform === "win32" }
    );

    expect(result.status).toBe(0);
    const json = JSON.parse(await readFile(path.join(out, "release-ledger.json"), "utf8"));
    const markdown = await readFile(path.join(out, "release-ledger.md"), "utf8");
    const html = await readFile(path.join(out, "release-ledger.html"), "utf8");
    expect(json.views.developer.summary).toContain("breaking changes");
    expect(markdown).toContain("## Compliance View");
    expect(html).toContain("Release Ledger v0.1.0");
  });

  it("returns a non-zero exit code when a breaking change lacks a migration", async () => {
    tmp = await mkdtemp(path.join(os.tmpdir(), "release-ledger-fail-"));
    const repo = path.join(tmp, "repo");
    await import("node:fs/promises").then((fs) => fs.mkdir(repo, { recursive: true }));
    const init = spawnSync("git", ["init", "-b", "main"], { cwd: repo, encoding: "utf8" });
    expect(init.status).toBe(0);
    spawnSync("git", ["config", "user.name", "Fixture Maintainer"], { cwd: repo, encoding: "utf8" });
    spawnSync("git", ["config", "user.email", "fixture@example.invalid"], { cwd: repo, encoding: "utf8" });
    spawnSync("node", ["-e", "require('fs').writeFileSync('a.txt','a')"], { cwd: repo, encoding: "utf8" });
    spawnSync("git", ["add", "a.txt"], { cwd: repo, encoding: "utf8" });
    spawnSync("git", ["commit", "-m", "feat!: remove legacy mode", "-m", "BREAKING CHANGE: removed."], { cwd: repo, encoding: "utf8" });

    const result = spawnSync(npxCommand(), ["tsx", "src/cli.ts", "generate", "--repo", repo, "--out", path.join(tmp, "out")], {
      encoding: "utf8",
      shell: process.platform === "win32"
    });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("missing migration steps");
  });

  it("prints deterministic SBOM diff JSON", () => {
    const result = spawnSync(
      npxCommand(),
      [
        "tsx",
        "src/cli.ts",
        "sbom-diff",
        "--base-sbom",
        "examples/fixture-repo/sbom-v0.0.0.json",
        "--head-sbom",
        "examples/fixture-repo/sbom-v0.1.0.json"
      ],
      { encoding: "utf8", shell: process.platform === "win32" }
    );

    expect(result.status).toBe(0);
    const parsed = JSON.parse(result.stdout);
    expect(parsed.sbomDiff.added).toHaveLength(1);
    expect(parsed.sbomDiff.removed).toHaveLength(1);
    expect(parsed.sbomDiff.licenseChanged).toHaveLength(1);
  });
});

function npxCommand(): string {
  return process.platform === "win32" ? "npx.cmd" : "npx";
}
