# Agent notes

## Standing rule

Use idiomatic Remix 3. This is the `remix` package, not React, React Router, or Remix 2.

Simpler is better. When choosing between approaches, prefer the one with less code, tooling, and config, and remove machinery that isn't pulling its weight.

Inline a one-off `css()` call at the element that uses it. Extract that mixin into a variable only when more than one element uses it.

Do not port JSX React components, hooks, loaders, actions, or route modules from `old/`. `old/` is a side-by-side reference for content and appearance. Rethink each page with the Remix 3 router (`app/routes.ts`, `app/router.ts`, controllers in `app/actions/`), Remix components, built-in modules, and web platform APIs.

Read `node_modules/remix/INDEX.md` before using an unfamiliar API. Do not import from `old/`.

The installed guides win when they disagree with [`.agents/skills/remix/SKILL.md`](.agents/skills/remix/SKILL.md).

## Frame navigation

The site uses Remix 3 client-side frame navigation against the prerendered HTML. `app/actions/public/entry.ts` calls `run()` when the browser can install multiple import maps. After that boots, a same-origin click fetches the destination's prerendered page and swaps the top frame in the current document. Browsers without that support never call `run()`, so links stay ordinary document navigations. Do not load the multiple-import-maps polyfill to cover them. There is no server at runtime. Navigation has to work under the `/brophy.org` base path on the GitHub Pages preview (`SITE_BASE=/brophy.org`). Clicking between pages on that preview must not do a full document reload in a browser that supports multiple import maps. Without JavaScript, the same links still load the static HTML as a normal document navigation.

Do not replace this with `remix/spa`. That router runs in the browser and does not fetch the prerendered pages.

## Dependencies

- Prefer Remix 3 (`remix` and its built-in modules) and platform or web-standard APIs before a third-party library. `node_modules/remix/INDEX.md` indexes the Remix guides and API READMEs.
- Do not add a production dependency on your own. Propose it in the PR under `## New dependencies`, with the reason and the alternatives considered, and wait for Matt's approval.
- Dev-only tooling dependencies are allowed when they stay out of production, and they still need to be called out in the PR description.

## Release age

`minimumReleaseAge` is 4320 minutes (3 days). Do not add a manual bypass without Matt's explicit confirmation. That includes `minimumReleaseAgeExclude`, lowering or overriding `minimumReleaseAge`, `minimumReleaseAgeIgnoreMissingTime`, `--config.minimum-release-age=0`, environment overrides, and anything similar. If the 3-day minimum blocks an install or update, stop and report the blocked packages, versions, and ages. Do not work around it. Do not merge a workaround.

## Decisions

Read [`decisions/`](decisions/README.md) only when changing a decision.

A real design choice gets a new record. Copy [`decisions/0000-template.md`](decisions/0000-template.md). Records are append-only (`NNNN-title.md` with Status, Context, Decision, Alternatives, Consequences, and Superseded by). When a decision is replaced, add a new record and set **Superseded by** on the old one. Do not rewrite the old decision. The PR template has a checkbox for decision record added / N/A.

## Tests

Every change that adds or changes behavior ships with tests. A bug fix starts from a failing test that shows the bug, then the fix that makes it pass.

A function at complexity 5 or below, with no regular expression, does not get a test whose only purpose is to exist. TypeScript complexity is measured with [cccc](https://github.com/moznion/cccc).

Do not edit lint config, test config, or tsconfig to make a check pass. Fix the code or the test. No blanket suppressions: an `oxlint-disable` names the specific rule. A file-wide disable is not allowed.

`old/` is reference only. It is excluded from typecheck, lint, knip, and formatting. Do not import it.

## Pull requests

Prove the change works in the PR description: the command that was run and the result, or a screenshot of the behavior. A green typecheck is not that evidence. This is the Prove It Works practice: check the real artifact.

A PR that builds new UI includes a `## Screenshots` section with 1–2 relevant desktop screenshots, each with a one-line caption. Use a GitHub-hosted image or a cursor.com artifact URL. No phone-width screenshots. No screenshots when the PR builds no new UI. Do not commit image files.

`pnpm check` is the gate: format, lint, typecheck, test, and build. It has to be green.

## Gates

CI is the required merge gate. [`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs `pnpm check` in the job named `check`. The GitHub status check name is `CI / check`.

Local git hooks live in [`.githooks/`](.githooks). `prepare` sets `core.hooksPath` to `.githooks` only when that value is unset and the directory is a git work tree. A checkout that already has `core.hooksPath` set, including a cloud agent, keeps its path. `pre-commit` runs `oxfmt --check` and `oxlint` on staged files (added, copied, modified, renamed) and does nothing when none of those files match. It does not auto-fix or re-stage. `pre-push` runs `pnpm check`.

Cursor hooks in [`.cursor/hooks.json`](.cursor/hooks.json) are for agents. After a file edit, oxfmt formats that file. When the agent stops, `pnpm check` runs, and a failure comes back as a follow-up message so the agent fixes it. Bugbot stays in [`.cursor/config/bugbot.yaml`](.cursor/config/bugbot.yaml).

Keep a PR small and focused, and say what changed and why. Bugbot is configured in [`.cursor/config/bugbot.yaml`](.cursor/config/bugbot.yaml). It reviews pushes and does not autofix. It reads that file from the pull request's base branch, so a change to it applies after the change merges.

## Review feedback

When you fix a review comment from Bugbot or Matt, push the fix, then reply on that comment's thread. For a top-level PR comment, post a PR comment that links it. The reply is `Fixed in` plus a link to the full commit SHA that fixed it. If you disagree with a Bugbot item, reply in its thread explaining why, and leave the code unchanged.
