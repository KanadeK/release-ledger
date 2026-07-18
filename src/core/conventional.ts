import type { ParsedCommit, RawCommit } from "./types.js";

const conventionalPattern = /^(?<type>[a-z]+)(?:\((?<scope>[^)]+)\))?(?<bang>!)?: (?<description>.+)$/i;
const prPattern = /\(#(?<number>\d+)\)$/;

export function parseConventionalCommit(commit: RawCommit): ParsedCommit {
  const subject = commit.subject.trim();
  const match = subject.match(conventionalPattern);
  const breakingFooter = /BREAKING CHANGE:\s*([\s\S]+)/i.test(commit.body);
  const migrationSteps = extractMigrationSteps(commit.body);
  const prMatch = subject.match(prPattern);

  if (!match?.groups) {
    return {
      ...commit,
      type: "other",
      description: subject,
      isBreaking: breakingFooter,
      migrationSteps,
      prNumber: prMatch?.groups?.number ? Number(prMatch.groups.number) : undefined
    };
  }

  return {
    ...commit,
    type: match.groups.type.toLowerCase(),
    scope: match.groups.scope,
    description: match.groups.description.replace(prPattern, "").trim(),
    isBreaking: Boolean(match.groups.bang) || breakingFooter,
    migrationSteps,
    prNumber: prMatch?.groups?.number ? Number(prMatch.groups.number) : undefined
  };
}

export function extractMigrationSteps(body: string): string[] {
  return body
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => /^Migration:/i.test(line))
    .map((line) => line.replace(/^Migration:\s*/i, "").trim())
    .filter(Boolean);
}

export function assertBreakingChangesHaveMigrations(commits: ParsedCommit[]): void {
  const missing = commits.filter((commit) => commit.isBreaking && commit.migrationSteps.length === 0);
  if (missing.length > 0) {
    const list = missing.map((commit) => `${commit.hash.slice(0, 8)} ${commit.subject}`).join("\n");
    throw new Error(`Breaking changes missing migration steps:\n${list}`);
  }
}
