# 10. Build the resume

## Context

`/resume/` matches `https://www.brophy.org/resume`. The data is `old/app/ts/resume.ts`: a typed object, with markdown in job titles, sub-details, and bullets. Nested bullets are arrays of strings.

PLAN.md, "Resume".

## Scope

- Route `/resume/`. Header link uses the route href.
- Render the same sections: header (headshot, name, title, location, mailto, website link to home, GitHub), Key Skills, Work Experience, Education.
- Render markdown in the job strings the way the live page does (inline, without a wrapping `<p>` around a single line). Nested arrays become nested lists.
- Copy `old/public/images/headshot.jpg` to `public/images/headshot.jpg`.
- Resume stylesheet from `old/app/styles/resume.css`, adjusted only if a selector has to change to match the new markup.
- Document title and description: `Matt Brophy's Resume`.
- Do not port the React components. A Remix component per section is fine when the section is real structure. Do not split a section into a component that is used once for its own sake.
- A test that the work-experience HTML contains a known link from the data (Shopify, or the pre-rendering link) and that nested bullets are nested lists. The test can render through the router or through the markdown helper the page uses.

## Out of scope

- Updating the resume content. Copy it.
- Posts, analytics, or the rest of the OG tags (issue 11).
- A print stylesheet the live site does not have.

## Dependencies

Issue 04 merged. Issue 05 merged so `/resume/` is part of the prerender rather than a crawl failure. Can proceed beside issues 07–09 if the branch is coordinated; default is after 09 so two agents are not editing the shell at once.

## Acceptance criteria

- `pnpm check` exits 0.
- `/resume/` side by side with the live resume: same sections, same text, headshot visible, website link goes home, job links work.
- Desktop screenshot of the top of the resume (header and skills at least), one caption. Do not commit the image.
- This PR targets `static`.

## Manual steps

None.
