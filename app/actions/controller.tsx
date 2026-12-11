import { createController } from 'remix/router'

import { assets } from '../assets.ts'
import { routes } from '../routes.ts'
import { getPublishedPost, isPublishedTag } from '../posts.ts'
import { HomePage } from './home-page.tsx'
import { NotFoundPage } from './not-found-page.tsx'
import { PlaceholderPage } from './placeholder-page.tsx'
import { PostsPage } from './posts-page.tsx'
import { TagPage } from './tag-page.tsx'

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
    // Issue 09 replaces this. The index links published slugs, and a linked 404
    // fails the prerender, so those URLs stay real HTML until the post page lands.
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
      return context.render(<TagPage tag={tag} />)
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
