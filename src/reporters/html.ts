import Handlebars from "handlebars";
import type { ReleaseLedger } from "../core/types.js";

const template = Handlebars.compile(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{{project}} {{version}} Release Ledger</title>
  <style>
    :root { color-scheme: light; --ink: #1d2329; --muted: #5d6975; --line: #d8dee6; --accent: #0f7b6c; --warn: #a33d1d; --bg: #f7f9fb; }
    body { margin: 0; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: var(--ink); background: var(--bg); }
    main { max-width: 1080px; margin: 0 auto; padding: 32px 20px 56px; }
    header { border-bottom: 1px solid var(--line); margin-bottom: 24px; padding-bottom: 18px; }
    h1 { font-size: 34px; line-height: 1.12; margin: 0 0 8px; }
    h2 { margin-top: 30px; font-size: 22px; }
    h3 { margin: 18px 0 8px; font-size: 16px; color: var(--muted); }
    .meta, .summary { color: var(--muted); }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 16px; }
    .card { background: white; border: 1px solid var(--line); border-radius: 8px; padding: 16px; }
    .badge { display: inline-block; border: 1px solid var(--line); border-radius: 999px; padding: 2px 8px; font-size: 12px; margin-right: 6px; }
    .breaking { color: var(--warn); font-weight: 700; }
    li { margin-bottom: 6px; }
    code { background: #edf2f7; padding: 2px 5px; border-radius: 4px; }
  </style>
</head>
<body>
  <main>
    <header>
      <h1>{{project}} {{version}} Release Ledger</h1>
      <div class="meta">Generated {{generatedAt}}{{#if from}} from <code>{{from}}</code> to <code>{{to}}</code>{{/if}}</div>
    </header>

    <section class="grid" aria-label="Audience views">
      {{#each viewList}}
      <article class="card">
        <h2>{{title}} View</h2>
        <p class="summary">{{summary}}</p>
        <h3>Highlights</h3>
        <ul>
          {{#each highlights}}<li>{{this}}</li>{{else}}<li>None</li>{{/each}}
        </ul>
      </article>
      {{/each}}
    </section>

    <section>
      <h2>Migration Steps</h2>
      <ul>{{#each migrationSteps}}<li class="breaking">{{this}}</li>{{else}}<li>None</li>{{/each}}</ul>
    </section>

    <section>
      <h2>SBOM Diff</h2>
      <div class="grid">
        <article class="card"><h3>Added</h3><ul>{{#each sbomDiff.added}}<li>{{name}}@{{version}} <span class="badge">{{licenses}}</span></li>{{else}}<li>None</li>{{/each}}</ul></article>
        <article class="card"><h3>Removed</h3><ul>{{#each sbomDiff.removed}}<li>{{name}}@{{version}} <span class="badge">{{licenses}}</span></li>{{else}}<li>None</li>{{/each}}</ul></article>
        <article class="card"><h3>License Changes</h3><ul>{{#each sbomDiff.licenseChanged}}<li>{{name}}: {{before}} -> {{after}}</li>{{else}}<li>None</li>{{/each}}</ul></article>
      </div>
    </section>

    <section>
      <h2>Commits</h2>
      <ul>
        {{#each commits}}
        <li><code>{{shortHash}}</code> {{#if isBreaking}}<span class="breaking">breaking</span>{{else}}{{type}}{{/if}}: {{description}}</li>
        {{/each}}
      </ul>
    </section>
  </main>
</body>
</html>`);

export function renderHtml(ledger: ReleaseLedger): string {
  return template({
    ...ledger,
    viewList: Object.values(ledger.views).map((view) => ({
      ...view,
      title: `${view.audience.slice(0, 1).toUpperCase()}${view.audience.slice(1)}`
    })),
    commits: ledger.commits.map((commit) => ({
      ...commit,
      shortHash: commit.hash.slice(0, 8)
    }))
  });
}
