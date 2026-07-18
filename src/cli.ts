#!/usr/bin/env node
import { Command } from "commander";
import { generateCommand } from "./commands/generate.js";
import { sbomDiffCommand } from "./commands/sbomDiff.js";

const program = new Command();

program
  .name("release-ledger")
  .description("Generate multi-audience release ledgers from Git history, PR data, migrations, and CycloneDX SBOM diffs.")
  .version("0.1.0");

program
  .command("generate")
  .requiredOption("--repo <path>", "Git repository to analyze")
  .option("--from <ref>", "Starting Git ref")
  .option("--to <ref>", "Ending Git ref")
  .option("--base-sbom <file>", "CycloneDX JSON SBOM for the starting release")
  .option("--head-sbom <file>", "CycloneDX JSON SBOM for the ending release")
  .option("--prs <file>", "Optional PR metadata JSON")
  .requiredOption("--out <dir>", "Output directory")
  .option("--formats <list>", "Comma-separated output formats", "markdown,json,html")
  .option("--project <name>", "Project name", "Release Ledger")
  .option("--version <version>", "Release version", "v0.1.0")
  .action(async (options) => {
    await runSafely(() => generateCommand(options));
  });

program
  .command("sbom-diff")
  .requiredOption("--base-sbom <file>", "Base CycloneDX JSON SBOM")
  .requiredOption("--head-sbom <file>", "Head CycloneDX JSON SBOM")
  .action(async (options) => {
    await runSafely(async () => {
      process.stdout.write(await sbomDiffCommand(options.baseSbom, options.headSbom));
    });
  });

async function runSafely(work: () => Promise<void>): Promise<void> {
  try {
    await work();
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`${message}\n`);
    process.exitCode = 1;
  }
}

await program.parseAsync(process.argv);
