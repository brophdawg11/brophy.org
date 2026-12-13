# 12. Switch the Pages workflow to the production build

## Context

Last code change before brophy.org moves off Fly. PLAN.md, "Switchover", is the runbook. This issue is only the workflow change. Matt does GitHub settings, DNS, HTTPS, the merge to `main`, and the Fly teardown.

Do not start this issue until Matt says the preview matches and he wants the cutover PR. Merging it to `static` stops preview deploys, because the workflow stops listening to `static`.

## Scope

- Change `.github/workflows/pages.yml` to run on push to `main` only.
- Production env: `SITE_BASE` empty, `NOINDEX` unset, `SITE_ORIGIN=https://www.brophy.org`. That build has root-absolute links, a self canonical on www, no `noindex`, and the analytics snippet.
- Do not add a `CNAME` file. GitHub ignores it for an Actions source. The custom domain is a Pages setting Matt sets.
- Do not delete `old/`, Fly config inside `old/`, or the preview notes in `PLAN.md`.
- PR description includes the manual runbook from PLAN.md, shortened to the ordered steps, so it sits next to the diff.

## Out of scope

- Editing DNS, Pages custom-domain settings, Enforce HTTPS, or Fly.
- Merging `static` to `main`. Matt does that after this PR is on `static`.
- A second Pages site or a project-path production build. The production artifact is wrong on `github.io/brophy.org` on purpose; the custom domain is the host.

## Dependencies

Issues 01 through 11 merged to `static`. Matt's explicit go-ahead.

## Acceptance criteria

- `pnpm check` exits 0. The default build remains the production-shaped one (empty base, no noindex).
- The workflow triggers on `main` only, with the env in the scope.
- The PR description lists Matt's manual steps and says not to merge this into `static` until he is ready to merge `static` into `main` immediately after.
- No screenshots.
- This PR targets `static`. It does not target `main`.

## Manual steps

Matt, after this PR is merged to `static` and he merges `static` into `main`:

1. The `main` push deploys the production artifact and replaces the preview. `https://brophdawg11.github.io/brophy.org/` will look broken until the custom domain is in place. Do the rest in the same session.
2. Confirm `brophy.org` is verified for GitHub Pages.
3. Pages setting: custom domain `www.brophy.org`. Save it before changing DNS.
4. DNS: apex A and AAAA records, and `www` CNAME to `brophdawg11.github.io`, exactly as in PLAN.md. No wildcard. Leave Fly running.
5. When the certificate is ready, Enforce HTTPS.
6. Check `https://www.brophy.org/`, a post, a tag, the resume, a 404, and that the apex redirects to www.
7. Destroy Fly app `brophy-org`. Remove the `FLY_API_TOKEN` secret.

Full record values and the reason for this order are in PLAN.md, "Switchover".
