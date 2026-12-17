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
    assert.match(html, /href="\/posts"/)
    assert.match(html, /href="\/resume"/)
    assert.match(html, /built with <a href="https:\/\/remix\.run\/"[^>]*>remix 3<\/a>/)
    assert.match(html, /href="https:\/\/www\.github\.com\/brophdawg11"/)
    assert.match(html, /href="https:\/\/www\.twitter\.com\/brophdawg11"/)
    assert.equal(/instagram/i.test(html), false)
    assert.match(html, /GitHub Pages/)
    assert.match(html, /target="_blank" rel="noopener noreferrer"/)
    assert.match(html, /<script type="module"/)
    assert.match(html, /rel="stylesheet"/)
    assert.equal(html.includes('noindex'), false)
    assert.match(html, /rel="canonical" href="https:\/\/www\.brophy\.org\/"/)
    assert.match(html, /name="og:site_name" content="brophy\.org"/)
    assert.match(html, /name="twitter:card" content="summary"/)
    assert.match(html, /name="twitter:creator" content="@brophdawg11"/)
    assert.match(
      html,
      /name="image" content="https:\/\/www\.brophy\.org\/assets\/app\/images\/public\/logo\.png"/,
    )
    assert.match(
      html,
      /name="og:image" content="https:\/\/www\.brophy\.org\/assets\/app\/images\/public\/logo\.png"/,
    )
    assert.match(
      html,
      /name="twitter:image" content="https:\/\/www\.brophy\.org\/assets\/app\/images\/public\/logo\.png"/,
    )
    assert.match(html, /rel="icon" href="\/favicon\.svg" type="image\/svg\+xml"/)
    assert.match(html, /rel="icon" href="\/favicon\.ico"/)
    assert.match(html, /rel="apple-touch-icon" href="\/apple-touch-icon\.png"/)
    assert.match(html, /href="\/assets\/app\/styles\/public\/site\.css"/)
    assert.equal(html.includes('markdown.css'), false)
    assert.match(html, /src="https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=G-6VHREDE1NE"/)
    assert.match(html, /gtag\('config', 'G-6VHREDE1NE'\)/)
    assert.equal(html.includes('og:description'), false)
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

      let tag = await router.fetch(new URL(routes.tag.href({ tag: 'vuex' }), 'http://localhost'))
      let tagHtml = await tag.text()
      assert.match(tagHtml, /<meta name="robots" content="noindex, nofollow"\s*\/>/)
      assert.equal(tagHtml.includes('noindex, follow'), false)
    } finally {
      if (previous === undefined) delete process.env.NOINDEX
      else process.env.NOINDEX = previous
    }
  })

  it('GET /posts lists published posts and leaves drafts out', async () => {
    let response = await router.fetch(new URL(routes.posts.href(), 'http://localhost'))
    let html = await response.text()

    assert.equal(response.status, 200)
    assert.match(response.headers.get('Content-Type') ?? '', /text\/html/)
    assert.match(html, /<title>Matt Brophy \| Web Developer<\/title>/)
    assert.match(html, /Future Proofing Your Remix App \(Remix Blog\) ↗️/)
    assert.match(html, /href="https:\/\/remix\.run\/blog\/future-flags"/)
    assert.match(html, /target="_blank" rel="noopener noreferrer"/)
    assert.match(html, /href="\/post\/the-power-of-reduce"/)
    assert.match(html, /href="\/tag\/vue"/)
    assert.match(html, /Nov 15, 2017/)
    assert.match(html, /10 min read/)
    assert.equal(html.includes('Using ViewModels'), false)
    assert.equal(html.includes('Vue Microfrontends'), false)
    assert.equal(html.includes('This page is not written yet'), false)
  })

  it('published tag pages are noindex, follow and the indexable pages are not', async () => {
    let tag = await router.fetch(new URL(routes.tag.href({ tag: 'vuex' }), 'http://localhost'))
    let html = await tag.text()
    assert.equal(tag.status, 200)
    assert.match(html, /<meta name="robots" content="noindex, follow"\s*\/>/)

    let indexable = [
      routes.home.href(),
      routes.posts.href(),
      routes.post.href({ slug: 'instance-aware-vuex-modules-1' }),
      routes.resume.href(),
      '/blog',
    ]
    await Promise.all(
      indexable.map(async (href) => {
        let response = await router.fetch(new URL(href, 'http://localhost'))
        assert.equal((await response.text()).includes('name="robots"'), false)
      }),
    )
  })

  it('a published tag lists its posts, and unknown tags and drafts are 404', async () => {
    let post = await router.fetch(
      new URL(routes.post.href({ slug: 'the-power-of-reduce' }), 'http://localhost'),
    )
    let draft = await router.fetch(
      new URL(routes.post.href({ slug: 'vue-microfrontends' }), 'http://localhost'),
    )
    let tag = await router.fetch(new URL(routes.tag.href({ tag: 'vue' }), 'http://localhost'))
    let missing = await router.fetch(
      new URL(routes.tag.href({ tag: 'microfrontend' }), 'http://localhost'),
    )

    let article = await post.text()
    assert.equal(post.status, 200)
    assert.match(article, /<title>The Power of Reduce<\/title>/)
    assert.match(
      article,
      /name="og:url" content="https:\/\/www\.brophy\.org\/post\/the-power-of-reduce"/,
    )
    assert.match(
      article,
      /name="twitter:url" content="https:\/\/www\.brophy\.org\/post\/the-power-of-reduce"/,
    )
    assert.equal(article.includes('og:description'), false)
    assert.match(article, /<h1 class="c-post__title[^"]*">The Power of Reduce<\/h1>/)
    assert.match(article, /href="\/assets\/app\/styles\/public\/markdown\.css"/)
    assert.match(article, /class="language-js"/)
    assert.match(article, /class="token keyword"/)
    assert.match(article, /8 min read/)
    assert.match(article, /href="\/post\/async-loading-patterns-in-vue"/)
    assert.match(article, /href="\/post\/a-look-inside-vues-change-detection"/)
    assert.match(article, /twitter\.com\/share\?text=/)
    assert.equal(draft.status, 404)
    assert.match(await draft.text(), /<h1>Not found<\/h1>/)
    assert.equal(missing.status, 404)

    let absent = await router.fetch(
      new URL(routes.post.href({ slug: 'not-a-post' }), 'http://localhost'),
    )
    assert.equal(absent.status, 404)
    assert.match(await absent.text(), /<h1>Not found<\/h1>/)

    let vue = await tag.text()
    assert.equal(tag.status, 200)
    assert.match(
      vue,
      /<h1 class="tag__title[^"]*">Posts tagged with <span class="tag__tag[^"]*">vue<\/span><\/h1>/,
    )
    assert.match(
      vue,
      /Progressively Enhanced Form Validation[\s\S]*Instance-Aware Vuex Modules - Part 3[\s\S]*Instance-Aware Vuex Modules - Part 2[\s\S]*Instance-Aware Vuex Modules - Part 1[\s\S]*Component-Driven Performance Patterns in Vue[\s\S]*A Look Inside Vue/,
    )
    assert.equal(vue.includes('Future Proofing'), false)
    assert.equal(vue.includes('This page is not written yet'), false)

    let unknown = await router.fetch(
      new URL(routes.tag.href({ tag: 'not-a-tag' }), 'http://localhost'),
    )
    assert.equal(unknown.status, 404)
    assert.match(await unknown.text(), /<h1>Not found<\/h1>/)
  })

  it('a cross-post omits reading time and a CodePen post includes the embed script', async () => {
    let cross = await router.fetch(
      new URL(routes.post.href({ slug: 'future-flags' }), 'http://localhost'),
    )
    let crossBody = await cross.text()
    assert.equal(cross.status, 200)
    assert.equal(crossBody.includes('min read'), false)
    assert.match(crossBody, /Lazy Loading Routes in React Router 6\.4\+/)
    assert.equal(crossBody.includes('c-post-nav__link--next'), false)

    let pen = await router.fetch(
      new URL(
        routes.post.href({ slug: 'progressively-enhanced-form-validation' }),
        'http://localhost',
      ),
    )
    let penBody = await pen.text()
    assert.match(penBody, /class="codepen"/)
    assert.match(
      penBody,
      /<script async src="https:\/\/cpwebassets\.codepen\.io\/assets\/embed\/ei\.js"><\/script>/,
    )
    assert.match(
      penBody,
      /src="\/assets\/app\/images\/public\/post\/progressively-enhanced-form-validation\//,
    )
  })

  it('the resume renders work experience with a nested list', async () => {
    let resume = await router.fetch(new URL(routes.resume.href(), 'http://localhost'))
    let body = await resume.text()

    assert.equal(resume.status, 200)
    assert.match(resume.headers.get('Content-Type') ?? '', /text\/html/)
    assert.match(body, /<title>Matt Brophy's Resume<\/title>/)
    assert.match(body, /name="description" content="Matt Brophy&#39;s Resume"/)
    assert.match(body, /href="https:\/\/shopify\.engineering\/"/)
    assert.match(body, /href="https:\/\/reactrouter\.com\/how-to\/pre-rendering"/)
    assert.match(body, /<ul class="resume__job-details-nested[^"]*">/)
    assert.match(body, /src="\/assets\/app\/images\/public\/headshot\.jpg"/)
    assert.equal(body.includes('markdown.css'), false)
    assert.match(body, /href="mailto:matt@brophy\.org"/)
    assert.match(body, /href="\/"/)
    assert.match(body, /href="https:\/\/github\.com\/brophdawg11"/)
    assert.match(body, /rel="canonical" href="https:\/\/www\.brophy\.org\/resume"/)
  })

  it('unknown paths are an HTML 404 in the site shell', async () => {
    let response = await router.fetch(new URL('/missing', 'http://localhost'))
    let html = await response.text()

    assert.equal(response.status, 404)
    assert.match(response.headers.get('Content-Type') ?? '', /text\/html/)
    assert.match(html, /<div class="c-not-found[^"]*">\s*<h1>Not found<\/h1>/)
    assert.equal(html.includes('markdown.css'), false)
    assert.equal(html.includes('>Home</a>'), false)
    assert.match(html, /href="\/"/)
    assert.match(html, /<script type="module"/)
  })
})
