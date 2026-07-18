# Competitor Scan

Scan date: 2026-07-18. Account checked with `gh auth status`; logged-in user was `KanadeK`.

Exact-name and slug searches were run with GitHub CLI:

- `gh search repos "Release Ledger" --sort stars --limit 10`
- `gh search repos release-ledger --sort stars --limit 10`
- `gh search repos changelog --sort stars --limit 10`
- `gh search repos "sbom changelog" --sort stars --limit 10`

The exact-name and slug queries found adjacent uses of the words “release” and “ledger”, including `sigstore/rekor-server`, `camp-registry/camp-index`, `Vikram-D16/release-ledger-fe`, and `martinpawluszek/orion-release-ledger`. The repository `KanadeK/release-ledger` did not exist during preflight.

## Relevant Public Repositories

| Repository | Stars | Updated | Main function | Overlap | Difference |
| --- | ---: | --- | --- | --- | --- |
| semantic-release/semantic-release | 23890 | 2026-07-18 | Automated versioning and publishing | Release automation | Release Ledger reports release risk and SBOM/license movement rather than publishing packages. |
| tj/git-extras | 18072 | 2026-07-17 | Git utilities and statistics | Git history analysis | Release Ledger builds audience-specific release reports and migration checks. |
| changesets/changesets | 12139 | 2026-07-17 | Versioning and changelogs for monorepos | Changelog workflow | Release Ledger adds compliance/SBOM views and migration enforcement. |
| orhun/git-cliff | 12031 | 2026-07-18 | Conventional Commit changelog generation | Commit parsing | Release Ledger combines PR metadata, SBOM diffing, and multiple audiences. |
| release-it/release-it | 9002 | 2026-07-16 | Release automation | Release preparation | Release Ledger is an offline report generator, not a release executor. |
| conventional-changelog/conventional-changelog | 8484 | 2026-07-17 | Commit-based changelog generation | Conventional Commit parsing | Release Ledger enforces breaking migration steps and compares SBOM licenses. |
| conventional-changelog/standard-version | 7972 | 2026-07-17 | SemVer and changelog automation | Version/changelog generation | Release Ledger avoids version mutation and focuses on report evidence. |
| github-changelog-generator/github-changelog-generator | 7525 | 2026-07-17 | GitHub issue/PR changelog generation | PR-aware changelog | Release Ledger can run offline from local fixture data and includes SBOM diffing. |
| git-quick-stats/git-quick-stats | 6993 | 2026-07-18 | Git repository statistics | Contributor/history facts | Release Ledger turns history into release-specific audience views. |
| olivierlacan/keep-a-changelog | 6631 | 2026-07-17 | Changelog convention | Release documentation | Release Ledger generates concrete reports from Git/SBOM evidence. |

## Decision

The sampled public repositories did not show an active same-name project that is highly isomorphic to this MVP. The project keeps the `Release Ledger` name and the `release-ledger` slug.

Differentiation was tightened around an offline, evidence-based release account that combines breaking-change migration enforcement with CycloneDX SBOM license movement and three audience views.
