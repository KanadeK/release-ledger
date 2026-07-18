import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { execFileSync, spawnSync } from "node:child_process";

const checks = [];
const gitArgs = ["-c", `safe.directory=${process.cwd().replaceAll("\\", "/")}`];

checks.push(["git status clean", git("status", "--short").trim() === ""]);
checks.push(["version is 0.1.0", JSON.parse(await readFile("package.json", "utf8")).version === "0.1.0"]);
checks.push(["CHANGELOG has v0.1.0", (await readFile("CHANGELOG.md", "utf8")).includes("v0.1.0")]);
checks.push(["release zip exists", existsSync("dist-release/release-ledger-v0.1.0.zip")]);
checks.push(["checksums exist", existsSync("dist-release/SHA256SUMS.txt")]);

const authors = git("log", "--format=%an <%ae>").trim().split(/\r?\n/).filter(Boolean);
const uniqueAuthors = [...new Set(authors)];
const expectedEmail = `${process.env.GH_NUMERIC_ID ?? "121669563"}+KanadeK@users.noreply.github.com`;
checks.push(["commit authors are KanadeK", uniqueAuthors.length === 0 || uniqueAuthors.every((author) => author === `KanadeK <${expectedEmail}>`)]);
checks.push(["no secrets", run("node", ["scripts/secret_scan.mjs"]) === 0]);
checks.push(["no unfinished markers", run("node", ["scripts/lint.mjs"]) === 0]);

const failed = checks.filter(([, ok]) => !ok);
for (const [name, ok] of checks) {
  console.log(`${ok ? "ok" : "fail"} ${name}`);
}
if (failed.length > 0) {
  process.exit(1);
}

function git(...args) {
  try {
    return execFileSync("git", [...gitArgs, ...args], { encoding: "utf8" });
  } catch {
    return "";
  }
}

function run(command, args) {
  const result =
    process.platform === "win32"
      ? spawnSync("cmd.exe", ["/d", "/s", "/c", [command, ...args].join(" ")], { stdio: "inherit" })
      : spawnSync(command, args, { stdio: "inherit" });
  return result.status ?? 1;
}
