import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";

const gitArgs = ["-c", `safe.directory=${process.cwd().replaceAll("\\", "/")}`];

const files = execFileSync("git", [...gitArgs, "ls-files"], { encoding: "utf8" })
  .split(/\r?\n/)
  .filter(Boolean)
  .filter((file) => !file.endsWith("package-lock.json"));

const patterns = [
  /gh[pousr]_[A-Za-z0-9_]{20,}/,
  /AKIA[0-9A-Z]{16}/,
  /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,
  /password\s*=\s*["'][^"']+["']/i
];

const offenders = [];
for (const file of files) {
  const content = await readFile(file, "utf8");
  for (const pattern of patterns) {
    if (pattern.test(content)) {
      offenders.push(`${file}: matched secret pattern ${pattern}`);
    }
  }
}

if (offenders.length > 0) {
  console.error(offenders.join("\n"));
  process.exit(1);
}
