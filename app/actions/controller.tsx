import { createController } from 'remix/router'

import { assets } from '../assets.ts'
import { routes } from '../routes.ts'
import { HomePage } from './home-page.tsx'
import { NotFoundPage } from './not-found-page.tsx'
import { PlaceholderPage } from './placeholder-page.tsx'

export default createController(routes, {
  actions: {
    async assets(context) {
      return (await assets.fetch(context.request)) ?? plainNotFound()
    },
    home(context) {
      return context.render(<HomePage />)
    },
    // Issues 07 and 10 replace these. They are real HTML so the crawl and
    // frame navigation have a second and third page to fetch.
    posts(context) {
      return context.render(<PlaceholderPage title="Blog" />)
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
