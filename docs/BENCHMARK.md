# Benchmark

Date: 2026-07-18

Machine: local Windows development environment, Node.js 22 target.

Dataset: deterministic fixture repository with 12 commits, two tags, three breaking changes, one added SBOM component, one removed SBOM component, and one license change.

Command:

```bash
npm run demo
```

Expected result: the fixture report generation completes in under 5 seconds on a typical developer laptop and writes Markdown, JSON, HTML, and the README demo asset.
