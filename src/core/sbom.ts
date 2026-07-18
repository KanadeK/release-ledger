import { z } from "zod";
import type { SbomComponent, SbomDiff } from "./types.js";

const licenseChoiceSchema = z.union([
  z.object({ license: z.object({ id: z.string().optional(), name: z.string().optional() }) }),
  z.object({ expression: z.string() })
]);

const componentSchema = z.object({
  name: z.string(),
  version: z.string().optional(),
  licenses: z.array(licenseChoiceSchema).optional()
});

const cyclonedxSchema = z.object({
  bomFormat: z.string().optional(),
  specVersion: z.string().optional(),
  components: z.array(componentSchema).default([])
});

export function parseCycloneDxJson(raw: unknown): SbomComponent[] {
  const parsed = cyclonedxSchema.parse(raw);
  return parsed.components.map((component) => ({
    name: component.name,
    version: component.version,
    licenses: (component.licenses ?? []).flatMap((choice) => {
      if ("expression" in choice) {
        return [choice.expression];
      }
      return [choice.license.id ?? choice.license.name ?? "UNKNOWN"];
    })
  }));
}

export function diffSboms(before: SbomComponent[], after: SbomComponent[]): SbomDiff {
  const beforeByName = new Map(before.map((component) => [component.name, component]));
  const afterByName = new Map(after.map((component) => [component.name, component]));

  const added = after.filter((component) => !beforeByName.has(component.name));
  const removed = before.filter((component) => !afterByName.has(component.name));
  const licenseChanged = after
    .filter((component) => beforeByName.has(component.name))
    .map((component) => ({
      name: component.name,
      before: normalizeLicenses(beforeByName.get(component.name)?.licenses ?? []),
      after: normalizeLicenses(component.licenses)
    }))
    .filter((change) => change.before.join("|") !== change.after.join("|"));

  return { added, removed, licenseChanged };
}

function normalizeLicenses(licenses: string[]): string[] {
  return [...licenses].sort((a, b) => a.localeCompare(b));
}
