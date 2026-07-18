import { readSbomDiff } from "../adapters/files.js";
import { renderJson } from "../reporters/json.js";
import type { ReleaseLedger } from "../core/types.js";

export async function sbomDiffCommand(baseSbom: string, headSbom: string): Promise<string> {
  const sbomDiff = await readSbomDiff(baseSbom, headSbom);
  const shellLedger: ReleaseLedger = {
    project: "SBOM Diff",
    version: "0.0.0",
    generatedAt: new Date(0).toISOString(),
    commits: [],
    contributors: [],
    breakingChanges: [],
    migrationSteps: [],
    sbomDiff,
    views: {
      developer: { audience: "developer", summary: "", highlights: [], entries: [] },
      product: { audience: "product", summary: "", highlights: [], entries: [] },
      compliance: { audience: "compliance", summary: "", highlights: [], entries: [] }
    }
  };
  return renderJson(shellLedger);
}
