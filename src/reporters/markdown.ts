import type { Audience, LedgerView, ReleaseLedger, SbomComponent } from "../core/types.js";

const audiences: Audience[] = ["developer", "product", "compliance"];

export function renderMarkdown(ledger: ReleaseLedger): string {
  return [
    `# ${ledger.project} ${ledger.version} Release Ledger`,
    "",
    `Generated: ${ledger.generatedAt}`,
    ledger.from && ledger.to ? `Range: ${ledger.from}..${ledger.to}` : undefined,
    "",
    `Contributors: ${ledger.contributors.join(", ")}`,
    "",
    "## Migration Steps",
    ledger.migrationSteps.length ? ledger.migrationSteps.map((step) => `- ${step}`).join("\n") : "- None",
    "",
    "## SBOM Diff",
    renderComponentList("Added", ledger.sbomDiff.added),
    renderComponentList("Removed", ledger.sbomDiff.removed),
    renderLicenseChanges(ledger),
    "",
    ...audiences.flatMap((audience) => renderView(ledger.views[audience]))
  ]
    .filter((line) => line !== undefined)
    .join("\n");
}

function renderView(view: LedgerView): string[] {
  return [
    `## ${titleCase(view.audience)} View`,
    "",
    view.summary,
    "",
    "### Highlights",
    view.highlights.length ? view.highlights.map((item) => `- ${item}`).join("\n") : "- None",
    "",
    "### Entries",
    view.entries.length
      ? view.entries
          .map((entry) => `- ${entry.commit.hash.slice(0, 8)} ${entry.category}: ${entry.commit.description}`)
          .join("\n")
      : "- None",
    ""
  ];
}

function renderComponentList(title: string, components: SbomComponent[]): string {
  const body = components.length
    ? components.map((component) => `- ${component.name}@${component.version ?? "unknown"} (${component.licenses.join(", ") || "no license"})`).join("\n")
    : "- None";
  return `### ${title}\n${body}`;
}

function renderLicenseChanges(ledger: ReleaseLedger): string {
  const body = ledger.sbomDiff.licenseChanged.length
    ? ledger.sbomDiff.licenseChanged.map((change) => `- ${change.name}: ${change.before.join(", ")} -> ${change.after.join(", ")}`).join("\n")
    : "- None";
  return `### License Changes\n${body}`;
}

function titleCase(value: string): string {
  return `${value.slice(0, 1).toUpperCase()}${value.slice(1)}`;
}
