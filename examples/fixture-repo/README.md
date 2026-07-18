# Fixture Repository

This directory contains deterministic release input data. Tests and demo scripts generate a temporary Git repository from `commits.json`; the repository intentionally does not commit a nested `.git` directory.

- 12 commits
- 2 releases: `v0.0.0` and `v0.1.0`
- 3 breaking changes, each with a migration step
- 2 CycloneDX SBOM snapshots
