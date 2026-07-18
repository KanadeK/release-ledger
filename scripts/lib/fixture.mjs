import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";

export async function createFixtureRepo(targetDir) {
  const root = path.resolve(targetDir);
  await rm(root, { recursive: true, force: true });
  await mkdir(root, { recursive: true });
  run("git", ["init", "-b", "main"], root);
  run("git", ["config", "user.name", "Fixture Maintainer"], root);
  run("git", ["config", "user.email", "fixture@example.invalid"], root);

  const commits = JSON.parse(await readFile(path.resolve("examples/fixture-repo/commits.json"), "utf8"));
  const dateBase = Date.UTC(2026, 0, 1, 12, 0, 0);
  for (const [index, commit] of commits.entries()) {
    const filePath = path.join(root, commit.file);
    await writeFile(filePath, commit.content, "utf8");
    run("git", ["add", commit.file], root);
    const date = new Date(dateBase + index * 86400000).toISOString();
    run(
      "git",
      ["commit", "-m", commit.subject, ...(commit.body ? ["-m", commit.body] : [])],
      root,
      {
        GIT_AUTHOR_DATE: date,
        GIT_COMMITTER_DATE: date
      }
    );
    if (index === 2) {
      run("git", ["tag", "v0.0.0"], root);
    }
  }
  run("git", ["tag", "v0.1.0"], root);
  return root;
}

function run(command, args, cwd, extraEnv = {}) {
  const result = spawnSync(command, args, {
    cwd,
    env: { ...process.env, ...extraEnv },
    encoding: "utf8"
  });
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed\n${result.stdout}\n${result.stderr}`);
  }
}
