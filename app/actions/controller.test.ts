import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { router } from '../router.ts'
import { routes } from '../routes.ts'

describe('root controller', () => {
  it('GET / returns the homepage in the site shell', async () => {
    let response = await router.fetch(new URL(routes.home.href(), 'http://localhost'))
    let html = await response.text()

    assert.equal(response.status, 200)
    assert.match(response.headers.get('Content-Type') ?? '', /text\/html/)
    assert.match(html, /<html lang="en"/)
    assert.match(html, /<title>Matt Brophy \| Web Developer<\/title>/)
    assert.match(html, /name="description" content="Matt Brophy(?:'|&#39;)s Personal Website"/)
    assert.match(html, /Matt Brophy Logo/)
    assert.match(html, /href="\/posts\/"/)
    assert.match(html, /href="\/resume\/"/)
    assert.match(html, /built with/)
    assert.match(html, /GitHub Pages/)
    assert.match(html, /target="_blank" rel="noopener noreferrer"/)
    assert.match(html, /<script type="module"/)
    assert.match(html, /rel="stylesheet"/)
    assert.equal(html.includes('noindex'), false)
    assert.equal(html.includes('G-6VHREDE1NE'), false)
  })

  it('NOINDEX=true adds a robots meta and no analytics snippet', async () => {
    let previous = process.env.NOINDEX
    process.env.NOINDEX = 'true'
    try {
      let response = await router.fetch(new URL(routes.home.href(), 'http://localhost'))
      let html = await response.text()
      assert.match(html, /<meta name="robots" content="noindex, nofollow"\s*\/>/)
      assert.equal(html.includes('googletagmanager'), false)
      assert.equal(html.includes('google-analytics'), false)
      assert.equal(html.includes('G-6VHREDE1NE'), false)
    } finally {
      if (previous === undefined) delete process.env.NOINDEX
      else process.env.NOINDEX = previous
    }
  })

  it('header destinations that are not built yet are HTML placeholders', async () => {
    let posts = await router.fetch(new URL(routes.posts.href(), 'http://localhost'))
    let resume = await router.fetch(new URL(routes.resume.href(), 'http://localhost'))
    let postsBody = await posts.text()
    let resumeBody = await resume.text()

    assert.equal(posts.status, 200)
    assert.equal(resume.status, 200)
    assert.match(posts.headers.get('Content-Type') ?? '', /text\/html/)
    assert.match(resume.headers.get('Content-Type') ?? '', /text\/html/)
    assert.match(postsBody, /<h1>Blog<\/h1>/)
    assert.match(resumeBody, /<h1>Resume<\/h1>/)
  })

  it('unknown paths are an HTML 404 in the site shell', async () => {
    let response = await router.fetch(new URL('/missing', 'http://localhost'))
    let html = await response.text()

    assert.equal(response.status, 404)
    assert.match(response.headers.get('Content-Type') ?? '', /text\/html/)
    assert.match(html, /<h1>Not found<\/h1>/)
    assert.match(html, /href="\/"/)
    assert.match(html, /<script type="module"/)
  })
})
