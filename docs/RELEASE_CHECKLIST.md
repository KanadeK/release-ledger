# Release Checklist

1. Confirm GitHub identity:
   - `gh auth status`
   - `gh api user --jq '{login: .login, id: .id}'`
2. Configure local Git identity:
   - `git config --local user.name "KanadeK"`
   - `git config --local user.email "121669563+KanadeK@users.noreply.github.com"`
3. Run local gates:
   - `npm ci`
   - `npm run lint && npm run typecheck && npm run test:coverage && npm run test:e2e && npm run build`
   - `npm run package`
   - `make verify`
   - `make demo`
   - `make package`
   - `make release-check`
4. Check history:
   - `git log --all --format="%H | Author: %an <%ae> | Committer: %cn <%ce>%n%B%n---"`
5. Push `main` to `https://github.com/KanadeK/release-ledger.git`.
6. Confirm CI and Pages are green.
7. Create `v0.1.0` release from the latest `main` SHA.
8. Verify contributors API only lists `KanadeK`.
