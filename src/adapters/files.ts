import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { diffSboms, parseCycloneDxJson } from "../core/sbom.js";
import type { PullRequestRecord, SbomDiff } from "../core/types.js";

const prSchema = z.array(
  z.object({
    number: z.number(),
    title: z.string(),
    url: z.string().optional(),
    author: z.string().optional(),
    labels: z.array(z.string()).default([])
  })
);

export async function readPullRequests(file?: string): Promise<PullRequestRecord[]> {
  if (!file) {
    return [];
  }
  const raw = JSON.parse(await readFile(file, "utf8"));
  return prSchema.parse(raw);
}

export async function readSbomDiff(beforeFile?: string, afterFile?: string): Promise<SbomDiff> {
  if (!beforeFile || !afterFile) {
    return { added: [], removed: [], licenseChanged: [] };
  }
  const before = parseCycloneDxJson(JSON.parse(await readFile(beforeFile, "utf8")));
  const after = parseCycloneDxJson(JSON.parse(await readFile(afterFile, "utf8")));
  return diffSboms(before, after);
}

export async function writeOutput(file: string, content: string): Promise<void> {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, content, "utf8");
}
