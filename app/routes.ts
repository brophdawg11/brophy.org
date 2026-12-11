import { get, route } from 'remix/routes'

import { siteBase, withBase } from './site-base.ts'

export const routes = route({
  assets: get(`${siteBase}/assets/*path`),
  home: withBase('/'),
  // Controllers for these return a plain 404 until the posts index and
  // resume issues replace them. Header links still use href().
  posts: get(withBase('/posts/')),
  // Any slug matches. The controller 404s drafts and unknown tags, and the
  // index only links the published ones, so the crawl does not fetch a 404.
  post: get(withBase('/post/:slug/')),
  tag: get(withBase('/tag/:tag/')),
  resume: get(withBase('/resume/')),
  // Less specific than the routes above. Unmatched URLs render the shell 404.
  notFound: get(`${siteBase}/*`),
})
