import { simpleGit } from "simple-git";
import type { RawCommit } from "../core/types.js";

const fieldSeparator = "\u001f";
const recordSeparator = "\u001e";

export interface GitLogOptions {
  repoPath: string;
  from?: string;
  to?: string;
}

export async function readGitLog(options: GitLogOptions): Promise<RawCommit[]> {
  const git = simpleGit({ baseDir: options.repoPath });
  const range = options.from && options.to ? [`${options.from}..${options.to}`] : [];
  const format = [`%H`, `%an`, `%ae`, `%aI`, `%s`, `%b`].join(fieldSeparator);
  const output = await git.raw(["log", ...range, `--format=${format}${recordSeparator}`]);
  return output
    .split(recordSeparator)
    .map((record: string) => record.trim())
    .filter(Boolean)
    .map((record: string) => {
      const [hash, authorName, authorEmail, date, subject, ...bodyParts] = record.split(fieldSeparator);
      return {
        hash,
        authorName,
        authorEmail,
        date,
        subject,
        body: bodyParts.join(fieldSeparator).trim()
      };
    })
    .reverse();
}
