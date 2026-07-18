import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";

const gitArgs = ["-c", `safe.directory=${process.cwd().replaceAll("\\", "/")}`];

const files = execFileSync("git", [...gitArgs, "ls-files"], { encoding: "utf8" })
  .split(/\r?\n/)
  .filter(Boolean)
  .filter((file) => /\.(ts|js|mjs|json|md|yml|yaml)$/.test(file));

const forbiddenWords = ["TO" + "DO", "FIX" + "ME", "Not" + "Implemented", "lorem" + " ipsum", "coming" + " soon"];
const forbidden = new RegExp(`\\b(${forbiddenWords.join("|")})\\b`, "i");
const offenders = [];
for (const file of files) {
  if (file === "docs/ROADMAP.md") {
    continue;
  }
  const content = await readFile(file, "utf8");
  if (forbidden.test(content)) {
    offenders.push(`${file}: contains forbidden unfinished marker`);
  }
  if (file.endsWith(".ts") && content.includes("expect(true).toBe(true)")) {
    offenders.push(`${file}: contains empty test assertion`);
  }
}

if (offenders.length > 0) {
  console.error(offenders.join("\n"));
  process.exit(1);
}
