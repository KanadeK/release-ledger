import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import path from "node:path";
import JSZip from "jszip";

await rm("dist-release", { recursive: true, force: true });
await mkdir("dist-release", { recursive: true });
run("npm", ["run", "build"]);
run("npm", ["run", "demo"]);
run("npm", ["pack", "--pack-destination", "dist-release"]);

const zip = new JSZip();
for (const file of ["README.md", "README.zh-CN.md", "LICENSE", "CHANGELOG.md", "package.json"]) {
  zip.file(file, await readFile(file));
}
for (const file of await listRecursive("dist")) {
  zip.file(file, await readFile(file));
}
for (const file of await listRecursive("examples/fixture-repo")) {
  zip.file(file, await readFile(file));
}
const zipFile = "dist-release/release-ledger-v0.1.0.zip";
await writeFile(zipFile, await zip.generateAsync({ type: "nodebuffer" }));

const assets = await listRecursive("dist-release");
const sums = [];
for (const asset of assets) {
  const bytes = await readFile(asset);
  sums.push(`${createHash("sha256").update(bytes).digest("hex")}  ${path.basename(asset)}`);
}
await writeFile("dist-release/SHA256SUMS.txt", `${sums.sort().join("\n")}\n`);

await verifyZip(zipFile);

async function listRecursive(root) {
  const entries = await readdir(root, { withFileTypes: true });
  const files = await Promise.all(
    entries.map(async (entry) => {
      const current = path.join(root, entry.name).replaceAll("\\", "/");
      return entry.isDirectory() ? listRecursive(current) : [current];
    })
  );
  return files.flat();
}

async function verifyZip(file) {
  const loaded = await JSZip.loadAsync(await readFile(file));
  for (const required of ["README.md", "LICENSE", "package.json"]) {
    if (!loaded.file(required)) {
      throw new Error(`Release zip missing ${required}`);
    }
  }
}

function run(command, args) {
  const result =
    process.platform === "win32"
      ? spawnSync("cmd.exe", ["/d", "/s", "/c", [command, ...args].join(" ")], { stdio: "inherit" })
      : spawnSync(command, args, { stdio: "inherit" });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}
