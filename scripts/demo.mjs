import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { createFixtureRepo } from "./lib/fixture.mjs";
import { generateCommand } from "../dist/commands/generate.js";

const fixtureRepo = await createFixtureRepo("tmp/fixture-repo");
const out = "examples/output";
await mkdir(out, { recursive: true });
await generateCommand({
  repo: fixtureRepo,
  from: "v0.0.0",
  to: "v0.1.0",
  baseSbom: "examples/fixture-repo/sbom-v0.0.0.json",
  headSbom: "examples/fixture-repo/sbom-v0.1.0.json",
  prs: "examples/fixture-repo/prs.json",
  out,
  formats: "markdown,json,html",
  project: "Release Ledger",
  version: "v0.1.0",
  generatedAt: "2026-07-18T00:00:00.000Z"
});

const html = await readFile(path.join(out, "release-ledger.html"), "utf8");
await mkdir("dist/site", { recursive: true });
await writeFile("dist/site/index.html", html, "utf8");

const json = JSON.parse(await readFile(path.join(out, "release-ledger.json"), "utf8"));
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="620" viewBox="0 0 1120 620" role="img" aria-label="Release Ledger demo output">
  <rect width="1120" height="620" fill="#f7f9fb"/>
  <rect x="48" y="42" width="1024" height="536" rx="8" fill="#ffffff" stroke="#d8dee6"/>
  <text x="88" y="104" font-family="Segoe UI, Arial, sans-serif" font-size="34" font-weight="700" fill="#1d2329">Release Ledger v0.1.0</text>
  <text x="88" y="144" font-family="Segoe UI, Arial, sans-serif" font-size="18" fill="#5d6975">${json.commits.length} commits • ${json.breakingChanges.length} breaking changes • ${json.sbomDiff.added.length} SBOM additions</text>
  <text x="88" y="210" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700" fill="#0f7b6c">Developer View</text>
  <text x="88" y="248" font-family="Segoe UI, Arial, sans-serif" font-size="18" fill="#1d2329">${escapeXml(json.views.developer.summary)}</text>
  <text x="88" y="304" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700" fill="#0f7b6c">Product View</text>
  <text x="88" y="342" font-family="Segoe UI, Arial, sans-serif" font-size="18" fill="#1d2329">${escapeXml(json.views.product.summary)}</text>
  <text x="88" y="398" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="700" fill="#0f7b6c">Compliance View</text>
  <text x="88" y="436" font-family="Segoe UI, Arial, sans-serif" font-size="18" fill="#1d2329">${escapeXml(json.views.compliance.summary)}</text>
  <text x="88" y="510" font-family="Segoe UI, Arial, sans-serif" font-size="18" fill="#a33d1d">Migration checks passed: ${json.migrationSteps.length} required steps found.</text>
</svg>`;
await mkdir("docs/assets", { recursive: true });
await writeFile("docs/assets/demo-report.svg", svg, "utf8");

function escapeXml(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
