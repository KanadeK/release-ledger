# Privacy And Security

Release Ledger is designed for offline release analysis.

## Data Read

- Git commit hashes, subjects, bodies, author names, author emails, and dates.
- Optional local PR JSON.
- Local CycloneDX JSON SBOM files.

## Data Written

- Markdown, JSON, and HTML reports in the selected output directory.
- Demo reports under `examples/output` when running `npm run demo`.
- Build and release artifacts under `dist` and `dist-release`.

## Network

The core report path does not make network requests. GitHub Actions and publishing workflows use the network only for dependency installation, CI, Pages, and releases.

## Sensitive Data

Generated reports can include commit messages and author emails. Review reports before publishing them for private repositories.

The release checks scan tracked files for common token and private-key patterns.
