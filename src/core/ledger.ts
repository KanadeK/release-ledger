import { assertBreakingChangesHaveMigrations, parseConventionalCommit } from "./conventional.js";
import type { Audience, BuildLedgerInput, LedgerEntry, LedgerView, PullRequestRecord, ReleaseLedger } from "./types.js";

export function buildReleaseLedger(input: BuildLedgerInput): ReleaseLedger {
  const commits = input.commits.map(parseConventionalCommit);
  assertBreakingChangesHaveMigrations(commits);

  const pullRequestsByNumber = new Map((input.pullRequests ?? []).map((pr) => [pr.number, pr]));
  const contributors = [...new Set(commits.map((commit) => `${commit.authorName} <${commit.authorEmail}>`))].sort();
  const breakingChanges = commits.filter((commit) => commit.isBreaking);
  const migrationSteps = breakingChanges.flatMap((commit) => commit.migrationSteps);
  const entries = commits.map((commit) => ({
    commit,
    pr: commit.prNumber ? pullRequestsByNumber.get(commit.prNumber) : undefined,
    category: categorizeCommit(commit.type, commit.isBreaking)
  }));

  return {
    project: input.project,
    version: input.version,
    generatedAt: input.generatedAt,
    from: input.from,
    to: input.to,
    commits,
    contributors,
    breakingChanges,
    migrationSteps,
    sbomDiff: input.sbomDiff,
    views: {
      developer: buildDeveloperView(entries),
      product: buildProductView(entries),
      compliance: buildComplianceView(entries, input.sbomDiff)
    }
  };
}

function categorizeCommit(type: string, isBreaking: boolean): LedgerEntry["category"] {
  if (isBreaking) {
    return "breaking";
  }
  if (type === "feat") {
    return "feature";
  }
  if (type === "fix") {
    return "fix";
  }
  if (type === "docs") {
    return "docs";
  }
  if (["build", "ci", "chore", "refactor", "perf", "test"].includes(type)) {
    return "ops";
  }
  return "other";
}

function buildDeveloperView(entries: LedgerEntry[]): LedgerView {
  const breaking = entries.filter((entry) => entry.category === "breaking");
  const fixes = entries.filter((entry) => entry.category === "fix");
  return view("developer", `${entries.length} commits, ${breaking.length} breaking changes, ${fixes.length} fixes`, [
    ...breaking.map(labelEntry),
    ...fixes.slice(0, 3).map(labelEntry)
  ], entries);
}

function buildProductView(entries: LedgerEntry[]): LedgerView {
  const features = entries.filter((entry) => entry.category === "feature" || entry.category === "breaking");
  return view("product", `${features.length} user-visible changes`, features.slice(0, 5).map(labelEntry), features);
}

function buildComplianceView(entries: LedgerEntry[], sbomDiff: ReleaseLedger["sbomDiff"]): LedgerView {
  const complianceEntries = entries.filter((entry) => entry.category === "breaking" || entry.category === "ops");
  return view(
    "compliance",
    `${sbomDiff.added.length} SBOM additions, ${sbomDiff.removed.length} removals, ${sbomDiff.licenseChanged.length} license changes`,
    [
      ...sbomDiff.added.map((component) => `Added dependency ${component.name}`),
      ...sbomDiff.removed.map((component) => `Removed dependency ${component.name}`),
      ...sbomDiff.licenseChanged.map((component) => `License changed for ${component.name}`)
    ],
    complianceEntries
  );
}

function view(audience: Audience, summary: string, highlights: string[], entries: LedgerEntry[]): LedgerView {
  return {
    audience,
    summary,
    highlights,
    entries
  };
}

function labelEntry(entry: LedgerEntry): string {
  const pr = formatPr(entry.pr);
  return `${entry.commit.description}${pr}`;
}

function formatPr(pr?: PullRequestRecord): string {
  return pr ? ` (${pr.title})` : "";
}
