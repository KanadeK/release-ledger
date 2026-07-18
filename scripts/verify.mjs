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
  const result = spawnSync(resolveCommand(command), args, { stdio: "inherit" });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

function resolveCommand(command) {
  return process.platform === "win32" && command === "npm" ? "npm.cmd" : command;
}
