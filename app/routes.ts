import { get, route } from 'remix/routes'

export const routes = route({
  assets: get('/assets/*path'),
  home: '/',
  // Header links use href(). The post controller 404s drafts.
  posts: get('/posts'),
  // Any slug matches. The controller 404s drafts and unknown tags, and the
  // index only links the published ones, so the crawl does not fetch a 404.
  post: get('/post/:slug'),
  tag: get('/tag/:tag'),
  resume: get('/resume'),
  // Less specific than the routes above. Unmatched URLs render the shell 404.
  notFound: get('/*'),
})
