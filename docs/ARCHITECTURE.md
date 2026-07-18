# Architecture

Release Ledger uses a small ports-and-core layout.

## Core

`src/core` owns the data model and deterministic release calculations:

- Conventional Commit parsing.
- Breaking-change migration enforcement.
- CycloneDX JSON component extraction.
- SBOM added, removed, and license-change detection.
- Developer, product, and compliance view construction.

Core functions accept plain objects and return plain objects. They do not read files, call Git, or use the network.

## Adapters

`src/adapters/git.ts` reads real Git history with `simple-git`. `src/adapters/files.ts` reads PR metadata and SBOM JSON from disk with Zod validation.

## Reporters

Reporters transform one `ReleaseLedger` into Markdown, JSON, or static HTML. The HTML reporter uses Handlebars.

## CLI

`src/cli.ts` uses Commander. Commands validate their external inputs through adapters, build a ledger through the core, then write report files.

## Failure Model

Breaking changes without `Migration:` footers fail before any report is written. Unsupported formats, invalid PR JSON, and invalid SBOM JSON also fail with a non-zero exit code.
