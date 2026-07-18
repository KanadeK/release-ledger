import { describe, expect, it } from "vitest";
import { assertBreakingChangesHaveMigrations, parseConventionalCommit } from "../../src/core/conventional.js";
import type { RawCommit } from "../../src/core/types.js";

const baseCommit: RawCommit = {
  hash: "abcdef123456",
  subject: "feat(api)!: change import schema (#42)",
  body: "BREAKING CHANGE: schema moved.\nMigration: Rename payload.items to payload.entries.",
  authorName: "KanadeK",
  authorEmail: "121669563+KanadeK@users.noreply.github.com",
  date: "2026-07-18T00:00:00.000Z"
};

describe("Conventional Commit parsing", () => {
  it("extracts type, scope, PR number, breaking flag, and migration steps", () => {
    const parsed = parseConventionalCommit(baseCommit);

    expect(parsed.type).toBe("feat");
    expect(parsed.scope).toBe("api");
    expect(parsed.prNumber).toBe(42);
    expect(parsed.isBreaking).toBe(true);
    expect(parsed.migrationSteps).toEqual(["Rename payload.items to payload.entries."]);
  });

  it("fails breaking changes that do not include a migration step", () => {
    const parsed = parseConventionalCommit({ ...baseCommit, body: "BREAKING CHANGE: removed old config." });

    expect(() => assertBreakingChangesHaveMigrations([parsed])).toThrow(/missing migration steps/i);
  });

  it("keeps non-conventional subjects readable while preserving breaking footer detection", () => {
    const parsed = parseConventionalCommit({
      ...baseCommit,
      subject: "Document manual release process",
      body: "BREAKING CHANGE: manual sign-off changed.\nMigration: Record sign-off in release notes."
    });

    expect(parsed.type).toBe("other");
    expect(parsed.description).toBe("Document manual release process");
    expect(parsed.isBreaking).toBe(true);
    expect(parsed.migrationSteps).toEqual(["Record sign-off in release notes."]);
  });
});
