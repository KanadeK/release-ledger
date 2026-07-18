# Release Ledger

Release Ledger 会把提交、PR、迁移说明、许可证变化和 CycloneDX SBOM 差异汇总成一份发布账本，让开发者、产品和合规审阅者分别看到自己关心的视角。

![Release Ledger 演示报告](docs/assets/demo-report.svg)

当前版本：`v0.1.0`

## 快速开始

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

真实输入来自 `examples/fixture-repo`。真实输出会生成到 `examples/output`。

## 功能

- 解析真实 Git log 与 Conventional Commits。
- 读取可选 PR JSON 数据并关联提交。
- 强制 breaking change 带有 `Migration:` 迁移说明。
- 对比 CycloneDX JSON SBOM，标记新增、删除和许可证变化。
- 导出 Markdown、JSON 和静态 HTML。

## 架构

- `src/core`：领域模型、提交解析、迁移校验、SBOM diff 和视图构建。
- `src/adapters`：Git、文件、PR JSON 和 SBOM 输入。
- `src/reporters`：Markdown、JSON、HTML 输出。
- `src/commands`：CLI 命令编排。

核心逻辑不依赖网络，便于离线测试。

## 验收命令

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

## 隐私与安全

Release Ledger 默认只读取本地 Git 历史、本地 PR JSON 和本地 SBOM 文件，不上传代码或报告。发布报告前仍应检查提交标题、作者邮箱和依赖名称是否包含敏感信息。

## 差异化

公开仓库抽样检索未发现同名且高度同构的活跃项目。相邻工具多聚焦 changelog、版本发布或 SBOM 清单；Release Ledger 把迁移风险、PR 语境和许可证变化放进同一份多视角发布账本。
