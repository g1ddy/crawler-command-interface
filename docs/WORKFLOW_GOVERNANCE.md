# Workflow Governance & Read-Only Artifact Verification

This document defines the repository's GitHub Actions trust boundaries, generated artifact ownership, local/CI workflow validation tooling, and the historical reproduction of the Issue #163 bot-writeback loop.

## Historical Reproduction of the Bot-Writeback Loop (Issue #163)

Before Issue #163 was resolved, `.github/workflows/publish-artifacts.yml` contained a `publish` (`Promote Generated Artifacts`) job gated by the `artifact-finalization` environment that committed and pushed regenerated screenshots and Maritime files directly back to the active PR head branch as `github-actions[bot]`.

Observed reproduction on PR #331 (`feat/modernize-hud-and-retire-concepts`):
1. Source commit `5264bcf` triggered `CI` (run `50677795471`) and `Publish Generated Artifacts` (run `50677795459`).
2. `Publish Generated Artifacts` pushed `9c85134` (`chore: publish generated artifacts`) to the PR head branch as `github-actions[bot]`.
3. That push emitted a new `pull_request.synchronize` event, triggering a second wave on `9c85134`: `CI` (run `50678286801`) and `Publish Generated Artifacts` (run `50678286795`), and subsequently caused a non-fast-forward push rejection on the developer's next push.

## Read-Only CI Model (Current Architecture)

All workflows under `.github/workflows/` are **read-only on repository contents** (`permissions: contents: read`):
- **No bot writer:** No workflow requests `contents: write` or runs `git commit` / `git push`. This eliminates the `pull_request.synchronize` loop, avoids repeated approval prompts, requires zero custom PATs or GitHub App tokens, and respects `main`'s PR-only ruleset (`id: 21145148`).
- **PR artifact previews:** `.github/workflows/publish-artifacts.yml` runs `verify-screenshots` and `verify-maritime` on `pull_request` (and `workflow_dispatch`) and uploads downloadable workflow artifacts (`crawler-documentation-screenshots-<sha>` and `maritime-analysis-<sha>`) for reviewers.
- **Deploy isolation:** Only `.github/workflows/deploy-pages.yml` holds write permissions (`pages: write`, `id-token: write`), scoped strictly to post-merge `push` runs on `main` from the canonical repository after SHA provenance verification against `dist-pages/build-provenance.json`.

## Generated Artifact Paths & Ownership

| Artifact Path | Generator Command | Ownership & Update Flow |
| --- | --- | --- |
| `docs/images/screenshot-*.png` | `npm run test:screenshots` | Regenerated locally in feature PRs when UI or timeline sequences change; verified and uploaded read-only by `verify-screenshots`. |
| `.maritime/` | `npm run analyze:architecture` | Regenerated locally in feature PRs when `app/` or `src/` dependency structure changes; verified via `npm run verify:maritime` and uploaded read-only by `verify-maritime`. |
| `docs/images/dependency-graph.svg` | `npm run generate:graph` | Regenerated alongside `.maritime/`; verified and uploaded read-only by `verify-maritime`. |
| `dist-pages/` | `npm run build:pages` | Ephemeral CI artifact (gitignored); verified for provenance by `playwright.yml` and deployed to GitHub Pages on `main` pushes by `deploy-pages.yml`. |

## Approval Controls (Separate Trust Boundaries)

1. **GitHub workflow-run approval:** Controlled by GitHub repository/organization policy for untrusted or fork PRs (and PRs that modify `.github/workflows/`). Keeping all PR workflows read-only with `persist-credentials: false` ensures fork PRs never receive write credentials.
2. **GitHub environment approval:** Used only on protected deployment environments (such as `github-pages`). The retired `artifact-finalization` writer environment is no longer referenced by any workflow.

## Workflow Validation & Security Tooling

Installed idempotently via `bash scripts/install-workflow-tools.sh` (also invoked by `scripts/maintenance.sh` and CI's `workflow-governance` job):

| Command | Tooling | Purpose |
| --- | --- | --- |
| `npm run lint:workflows` | `actionlint` `1.7.12` + `shellcheck` | Validates workflow YAML structure, expressions, runner labels, reusable workflow contracts, and `run:` shell blocks. |
| `npm run audit:workflows` | `zizmor` `1.33.1` (`--offline`) | Audits SHA pinning, permissions hygiene, trigger safety, and injection vectors without requiring GitHub credentials. |
| `npm run test:workflow-policy` | Node test + `js-yaml` | Parses every `.github/workflows/*.{yml,yaml}` file and enforces repo policy (read-only contents, SHA-pinned external actions, no bot writeback, provenance ordering). |
| `npm run test:workflow-smoke` | `scripts/smoke-workflow-artifacts.mjs` | Deterministic local smoke test exercising workflow YAML parsing, canonical screenshot verification, Maritime integrity validation, and drift-comparator exit codes without GitHub credentials. |

### Note on `act`
[`nektos/act`](https://github.com/nektos/act) was evaluated for local Docker-based workflow execution. Because `act` does not provide parity for GitHub-hosted environment approvals, `workflow_run` triggers, or `actions/upload-artifact` v4, this repository relies on `actionlint` + `shellcheck`, `zizmor`, YAML-parsed policy tests, and `npm run test:workflow-smoke` for deterministic local and CI checks rather than requiring Docker/`act` in CI.
