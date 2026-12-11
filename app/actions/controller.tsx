import { createController } from 'remix/router'

import { assets } from '../assets.ts'
import { routes } from '../routes.ts'
import { withoutBase } from '../site-base.ts'
import { getPostPage, isPublishedTag } from '../posts.ts'
import { HomePage } from './home-page.tsx'
import { NotFoundPage } from './not-found-page.tsx'
import { PostPage } from './post-page.tsx'
import { PostsPage } from './posts-page.tsx'
import { ResumePage } from './resume-page.tsx'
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
    post(context) {
      let slug = context.params.slug
      if (!slug || !getPostPage(slug)) return renderNotFound(context)
      return context.render(<PostPage slug={slug} />)
    },
    tag(context) {
      let tag = context.params.tag
      if (!tag || !isPublishedTag(tag)) return renderNotFound(context)
      return context.render(<TagPage tag={tag} />)
    },
    resume(context) {
      return context.render(<ResumePage />)
    },
    notFound(context) {
      return renderNotFound(context)
    },
  },
})

function renderNotFound(context: {
  request: Request
  render: (node: JSX.Element, init?: { status?: number }) => Response
}): Response {
  let path = withoutBase(new URL(context.request.url).pathname)
  return context.render(<NotFoundPage path={path} />, { status: 404 })
}

function plainNotFound(): Response {
  return new Response('Not Found', {
    status: 404,
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  })
}
