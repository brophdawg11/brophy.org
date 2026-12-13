# 06. Deploy `static` to GitHub Pages

## Context

Preview the new site at `https://brophdawg11.github.io/brophy.org/` without touching `https://www.brophy.org`, which stays on Fly.

PLAN.md, "GitHub Pages preview". The artifact root is the site root. `SITE_BASE=/brophy.org` is what makes links work under the project path. Issue 05 builds that.

## Scope

- Add `.github/workflows/pages.yml`.
- Trigger: push to `static` only. Not pull requests, not `main`.
- Permissions `contents: read`, `pages: write`, `id-token: write`.
- Concurrency group `pages`, cancel in progress.
- Setup pnpm and Node 24, `pnpm install --frozen-lockfile`, then `pnpm build` with `SITE_BASE=/brophy.org`, `SITE_ORIGIN=https://brophdawg11.github.io`, `NOINDEX=true`. The production origin stays out of this workflow.
- The document component from issue 04 must emit `<meta name="robots" content="noindex, nofollow">` when `NOINDEX=true`. Issue 11 must not be required for this. No analytics snippet in this build.
- Upload `build/` (`actions/upload-pages-artifact`) and deploy (`actions/deploy-pages`). The `github-pages` environment URL is the job's page URL.
- Do not add a `CNAME` file. Actions deploys ignore it, and a custom domain now would point brophy.org at the unfinished preview.
- CI stays on `pnpm check` with an empty base. This workflow is the only place that sets the preview base.

## Out of scope

- Custom domain, DNS, Enforce HTTPS, or Fly.
- Deploying `main`.
- PR preview URLs. This repo has one Pages site.

## Dependencies

Issue 05 merged to `static`.

## Acceptance criteria

- `pnpm check` exits 0.
- The workflow file matches the scope above.
- After Matt enables Pages (manual step) and this merges, a push to `static` publishes the site. The PR description should say the expected URL: `https://brophdawg11.github.io/brophy.org/`.
- If this PR merges before Matt flips the setting, say so. The workflow can be correct before the first successful deploy.
- No new UI, so no screenshots, unless `NOINDEX` required a visible change (it should not).
- This PR targets `static`.

## Manual steps

Matt: repo Settings, Pages, Build and deployment, Source = GitHub Actions. GitHub Free serves Pages for this public repo. The first deploy waits on that setting.

Do not set a custom domain in this step.
