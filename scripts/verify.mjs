import { spawnSync } from "node:child_process";

const commands = [
  ["npm", ["run", "lint"]],
  ["npm", ["run", "format:check"]],
  ["npm", ["run", "typecheck"]],
  ["npm", ["run", "test:coverage"]],
  ["npm", ["run", "test:e2e"]],
  ["npm", ["run", "build"]]
];

for (const [command, args] of commands) {
  const result = run(command, args);
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function run(command, args) {
  if (process.platform === "win32") {
    return spawnSync("cmd.exe", ["/d", "/s", "/c", [command, ...args].join(" ")], { stdio: "inherit" });
  }
  return spawnSync(command, args, { stdio: "inherit" });
}
