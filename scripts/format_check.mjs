import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";

const gitArgs = ["-c", `safe.directory=${process.cwd().replaceAll("\\", "/")}`];

const files = execFileSync("git", [...gitArgs, "ls-files"], { encoding: "utf8" })
  .split(/\r?\n/)
  .filter(Boolean)
  .filter((file) => !file.endsWith(".svg"));

const offenders = [];
for (const file of files) {
  const content = await readFile(file, "utf8");
  if (!content.endsWith("\n")) {
    offenders.push(`${file}: missing final newline`);
  }
  const lines = content.split(/\r?\n/);
  lines.forEach((line, index) => {
    if (/\s+$/.test(line)) {
      offenders.push(`${file}:${index + 1}: trailing whitespace`);
    }
  });
}

if (offenders.length > 0) {
  console.error(offenders.join("\n"));
  process.exit(1);
}
