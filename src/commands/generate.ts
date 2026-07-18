import path from "node:path";
import { buildReleaseLedger } from "../core/ledger.js";
import { readPullRequests, readSbomDiff, writeOutput } from "../adapters/files.js";
import { readGitLog } from "../adapters/git.js";
import { renderHtml } from "../reporters/html.js";
import { renderJson } from "../reporters/json.js";
import { renderMarkdown } from "../reporters/markdown.js";

export interface GenerateOptions {
  repo: string;
  from?: string;
  to?: string;
  baseSbom?: string;
  headSbom?: string;
  prs?: string;
  out: string;
  formats: string;
  project: string;
  version: string;
  generatedAt?: string;
}

export async function generateCommand(options: GenerateOptions): Promise<void> {
  const repo = path.resolve(options.repo);
  const [commits, pullRequests, sbomDiff] = await Promise.all([
    readGitLog({ repoPath: repo, from: options.from, to: options.to }),
    readPullRequests(options.prs),
    readSbomDiff(options.baseSbom, options.headSbom)
  ]);

  const ledger = buildReleaseLedger({
    project: options.project,
    version: options.version,
    generatedAt: options.generatedAt ?? new Date().toISOString(),
    from: options.from,
    to: options.to,
    commits,
    pullRequests,
    sbomDiff
  });

  const formats = options.formats.split(",").map((format) => format.trim().toLowerCase());
  await Promise.all(
    formats.map(async (format) => {
      if (format === "json") {
        await writeOutput(path.join(options.out, "release-ledger.json"), renderJson(ledger));
        return;
      }
      if (format === "markdown" || format === "md") {
        await writeOutput(path.join(options.out, "release-ledger.md"), renderMarkdown(ledger));
        return;
      }
      if (format === "html") {
        await writeOutput(path.join(options.out, "release-ledger.html"), renderHtml(ledger));
        return;
      }
      throw new Error(`Unsupported output format: ${format}`);
    })
  );
}
