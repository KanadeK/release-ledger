export type Audience = "developer" | "product" | "compliance";

export interface RawCommit {
  hash: string;
  subject: string;
  body: string;
  authorName: string;
  authorEmail: string;
  date: string;
}

export interface ParsedCommit extends RawCommit {
  type: string;
  scope?: string;
  description: string;
  isBreaking: boolean;
  migrationSteps: string[];
  prNumber?: number;
}

export interface PullRequestRecord {
  number: number;
  title: string;
  url?: string;
  author?: string;
  labels: string[];
}

export interface SbomComponent {
  name: string;
  version?: string;
  licenses: string[];
}

export interface SbomDiff {
  added: SbomComponent[];
  removed: SbomComponent[];
  licenseChanged: Array<{
    name: string;
    before: string[];
    after: string[];
  }>;
}

export interface LedgerEntry {
  commit: ParsedCommit;
  pr?: PullRequestRecord;
  category: "feature" | "fix" | "docs" | "ops" | "breaking" | "other";
}

export interface LedgerView {
  audience: Audience;
  summary: string;
  highlights: string[];
  entries: LedgerEntry[];
}

export interface ReleaseLedger {
  project: string;
  version: string;
  generatedAt: string;
  from?: string;
  to?: string;
  commits: ParsedCommit[];
  contributors: string[];
  breakingChanges: ParsedCommit[];
  migrationSteps: string[];
  sbomDiff: SbomDiff;
  views: Record<Audience, LedgerView>;
}

export interface BuildLedgerInput {
  project: string;
  version: string;
  generatedAt: string;
  from?: string;
  to?: string;
  commits: RawCommit[];
  pullRequests?: PullRequestRecord[];
  sbomDiff: SbomDiff;
}
