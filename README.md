# Release Ledger

[![CI](https://github.com/KanadeK/release-ledger/actions/workflows/ci.yml/badge.svg)](https://github.com/KanadeK/release-ledger/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/KanadeK/release-ledger?include_prereleases=false)](https://github.com/KanadeK/release-ledger/releases/tag/v0.1.0)

Release Ledger turns commits, pull requests, migration notes, license movement, and CycloneDX SBOM changes into one release account that developers, product owners, and compliance reviewers can read from their own angle.

![Release Ledger demo report](docs/assets/demo-report.svg)

- Developer view: breaking changes, fixes, migrations, and contributor context from real Git history.
- Product view: user-visible release highlights without losing PR traceability.
- Compliance view: SBOM additions, removals, and license changes beside release risk.

Current status: `v0.1.0`.

## Quick Start

```bash
npm ci
npm run build
npm run demo
npx release-ledger generate \
  --repo tmp/fixture-repo \
  --from v0.0.0 \
  --to v0.1.0 \
  --base-sbom examples/fixture-repo/sbom-v0.0.0.json \
  --head-sbom examples/fixture-repo/sbom-v0.1.0.json \
  --prs examples/fixture-repo/prs.json \
  --out examples/output \
  --formats markdown,json,html
```

Real input: `examples/fixture-repo/commits.json`, `examples/fixture-repo/prs.json`, and the two CycloneDX SBOM snapshots.

Real output: `examples/output/release-ledger.md`, `examples/output/release-ledger.json`, and `examples/output/release-ledger.html`.

## Install

```bash
npm install -g release-ledger
release-ledger --help
```

For local development:

```bash
npm ci
npm run verify
```

## CLI

Generate all report formats:

```bash
release-ledger generate \
  --repo /path/to/repo \
  --from v1.2.0 \
  --to v1.3.0 \
  --base-sbom bom-v1.2.0.json \
  --head-sbom bom-v1.3.0.json \
  --prs prs.json \
  --out reports/v1.3.0 \
  --formats markdown,json,html
```

Compare only two SBOM files:

```bash
release-ledger sbom-diff --base-sbom old-bom.json --head-sbom new-bom.json
```

Breaking changes must include a `Migration:` footer. A missing migration step exits with code `1` and lists the offending commit.

## Output Views

Developer reports emphasize breaking changes, fixes, migration steps, PR context, and contributors.

Product reports emphasize user-visible feature and behavior changes.

Compliance reports emphasize dependency additions, removals, and license changes from CycloneDX JSON.

## Architecture

Release Ledger separates domain logic from adapters:

- `src/core`: Conventional Commit parsing, migration enforcement, SBOM diffing, and view construction.
- `src/adapters`: Git, filesystem, PR JSON, and SBOM inputs.
- `src/reporters`: Markdown, JSON, and static HTML output.
- `src/commands`: CLI command orchestration.

The core has no network dependency and is tested directly.

## Sample Data

`examples/fixture-repo` contains deterministic fixture definitions for a temporary Git repository with 12 commits, two release tags, three breaking changes, and two SBOM snapshots. The repository does not commit nested Git history.

## Testing

```bash
npm run lint
npm run format:check
npm run typecheck
npm run test:coverage
npm run test:e2e
npm run build
npm run package
make verify
make demo
make package
make release-check
```

Coverage is enforced for `src/core` at 80% lines/statements/functions and 75% branches.

## Privacy And Security

Release Ledger is offline-first. Core analysis reads local Git history, local PR metadata JSON, and local SBOM files. It does not upload repository contents. Users should review generated reports before publishing because commit subjects, author emails, and dependency names may be sensitive.

Secret scanning is included in `npm run release-check` and `security.yml`.

## Non-Goals

- It does not replace a full vulnerability scanner.
- It does not sign artifacts or provide provenance attestations.
- It does not require GitHub API access for deterministic local reports.

## Competitor Difference

Public repository sampling did not find an active same-name project with the same combined scope. Adjacent tools usually focus on changelog generation, versioning automation, release publishing, or SBOM inventory. Release Ledger focuses on an auditable, multi-audience release account that connects breaking-change migrations and SBOM license movement in one offline report.

See `docs/COMPETITOR_SCAN.md` for the scan.

## FAQ

**Does it need network access?**

No for the core path. Optional PR data is read from local JSON.

**Which SBOM format is supported?**

CycloneDX JSON with component names, versions, and license objects or expressions.

**What happens when a breaking commit has no migration?**

The command fails with a non-zero exit code.

## Roadmap

- GitHub PR adapter with deterministic cache export.
- SARIF and OpenVEX summaries.
- Larger monorepo release-range grouping.

## Contributing

See `CONTRIBUTING.md`.
