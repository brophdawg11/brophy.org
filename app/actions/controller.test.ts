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
  })

  it('header destinations that are not built yet are a plain 404', async () => {
    let posts = await router.fetch(new URL(routes.posts.href(), 'http://localhost'))
    let resume = await router.fetch(new URL(routes.resume.href(), 'http://localhost'))
    let postsBody = await posts.text()
    let resumeBody = await resume.text()

    assert.equal(posts.status, 404)
    assert.equal(resume.status, 404)
    assert.match(posts.headers.get('Content-Type') ?? '', /text\/plain/)
    assert.match(resume.headers.get('Content-Type') ?? '', /text\/plain/)
    assert.equal(postsBody, 'Not Found')
    assert.equal(resumeBody, 'Not Found')
  })

  it('unknown paths are a plain 404', async () => {
    let response = await router.fetch(new URL('/missing', 'http://localhost'))
    assert.equal(response.status, 404)
    assert.match(response.headers.get('Content-Type') ?? '', /text\/plain/)
    assert.equal(await response.text(), 'Not Found: /missing')
  })
})
