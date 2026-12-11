import { createController } from 'remix/router'

import { assets } from '../assets.ts'
import { routes } from '../routes.ts'
import { getPublishedPost, isPublishedTag } from '../posts.ts'
import { HomePage } from './home-page.tsx'
import { NotFoundPage } from './not-found-page.tsx'
import { PlaceholderPage } from './placeholder-page.tsx'
import { PostsPage } from './posts-page.tsx'

export default createController(routes, {
  actions: {
    async assets(context) {
      return (await assets.fetch(context.request)) ?? plainNotFound()
    },
    home(context) {
      return context.render(<HomePage />)
    },
    posts(context) {
      return context.render(<PostsPage />)
    },
    // Issues 08 and 09 replace these. The index links them, and a linked 404
    // fails the prerender, so published slugs and tags are real HTML until then.
    post(context) {
      let post = context.params.slug ? getPublishedPost(context.params.slug) : undefined
      if (!post) return context.render(<NotFoundPage />, { status: 404 })
      return context.render(<PlaceholderPage title={post.title} />)
    },
    tag(context) {
      let tag = context.params.tag
      if (!tag || !isPublishedTag(tag)) {
        return context.render(<NotFoundPage />, { status: 404 })
      }
      return context.render(<PlaceholderPage title={`Posts tagged with ${tag}`} />)
    },
    resume(context) {
      return context.render(<PlaceholderPage title="Resume" />)
    },
    notFound(context) {
      return context.render(<NotFoundPage />, { status: 404 })
    },
  },
})

function plainNotFound(): Response {
  return new Response('Not Found', {
    status: 404,
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  })
}
