import { mkdir, readFile, writeFile } from "node:fs/promises";

await mkdir("dist/site", { recursive: true });
let body = "<p>Run <code>npm run demo</code> to generate fixture-backed output.</p>";
try {
  body = await readFile("examples/output/release-ledger.html", "utf8");
} catch {
  body = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Release Ledger</title></head><body>${body}</body></html>`;
}
await writeFile("dist/site/index.html", body, "utf8");
