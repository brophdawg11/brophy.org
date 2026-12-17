import { execFile } from 'node:child_process'
import * as fs from 'node:fs/promises'
import * as os from 'node:os'
import * as path from 'node:path'
import { promisify } from 'node:util'
import * as assert from 'remix/assert'
import { createRouter } from 'remix/router'
import { get, route } from 'remix/routes'
import { describe, it } from 'remix/test'

import { getPublishedPosts } from '../app/posts.ts'
import { crawl } from './crawl.ts'
import { prerender } from './run.ts'

const execFileAsync = promisify(execFile)

function html(body: string, status = 200): Response {
  return new Response(body, {
    status,
    headers: { 'content-type': 'text/html; charset=utf-8' },
  })
}

describe('crawl', () => {
  it('writes the home page, a linked page, and an asset', async () => {
    let routes = route({
      home: '/',
      ok: get('/ok/'),
      css: get('/app.css'),
      script: get('/entry.tsx'),
    })
    let router = createRouter()
    router.get(routes.home, () =>
      html(
        '<html><head><script type="module" src="/entry.tsx"></script><link rel="stylesheet" href="/app.css"></head><body><a href="/ok/">ok</a></body></html>',
      ),
    )
    router.get(routes.ok, () => html('<html><h1>ok</h1></html>'))
    router.get(
      routes.css,
      () => new Response('body{color:black}', { headers: { 'content-type': 'text/css' } }),
    )
    router.get(
      routes.script,
      () =>
        new Response("import './other.tsx'\n", {
          headers: { 'content-type': 'text/javascript' },
        }),
    )

    let outputDir = await fs.mkdtemp(path.join(os.tmpdir(), 'brophy-crawl-'))
    await prerender(router, { outputDir, paths: ['/'] })

    let index = await fs.readFile(path.join(outputDir, 'index.html'), 'utf8')
    let script = await fs.readFile(path.join(outputDir, 'entry.js'), 'utf8')
    assert.match(index, /src="\/entry\.js"/)
    assert.match(
      await fs.readFile(path.join(outputDir, 'ok', 'index.html'), 'utf8'),
      /<h1>ok<\/h1>/,
    )
    assert.match(await fs.readFile(path.join(outputDir, 'app.css'), 'utf8'), /color:black/)
    assert.match(script, /other\.js/)
    assert.equal(script.includes('.tsx'), false)
  })

  it('writes a social image named by an absolute og:image URL', async () => {
    let routes = route({
      home: '/',
      logo: get('/assets/logo.png'),
    })
    let router = createRouter()
    router.get(routes.home, () =>
      html(
        '<html><head><meta name="og:image" content="https://www.brophy.org/assets/logo.png" /></head><body><h1>Home</h1></body></html>',
      ),
    )
    router.get(routes.logo, () => new Response('png', { headers: { 'content-type': 'image/png' } }))

    let outputDir = await fs.mkdtemp(path.join(os.tmpdir(), 'brophy-crawl-'))
    await prerender(router, { outputDir, paths: ['/'] })
    assert.equal(await fs.readFile(path.join(outputDir, 'assets/logo.png'), 'utf8'), 'png')
  })

  it('follows internal links on a page with a robots noindex, nofollow meta', async () => {
    let routes = route({ home: '/', posts: get('/posts/') })
    let router = createRouter()
    router.get(routes.home, () =>
      html(
        '<html><head><meta name="robots" content="noindex, nofollow"></head><body><a href="/posts/">Blog</a></body></html>',
      ),
    )
    router.get(routes.posts, () =>
      html(
        '<html><head><meta name="googlebot" content="noindex"></head><body><h1>Blog</h1></body></html>',
      ),
    )

    let pages: string[] = []
    for await (let result of crawl(router, { paths: ['/'] })) {
      pages.push(result.pathname)
    }

    assert.deepEqual(pages.toSorted(), ['/', '/posts/'])
  })

  it('fails the crawl when a linked page returns 500', async () => {
    let routes = route({ home: '/', boom: get('/boom') })
    let router = createRouter()
    router.get(routes.home, () => html('<html><a href="/boom">boom</a></html>'))
    router.get(routes.boom, () => new Response('nope', { status: 500 }))

    await assert.rejects(async () => {
      let pages = []
      for await (let result of crawl(router, { paths: ['/'] })) {
        pages.push(result.pathname)
      }
      return pages
    })
  })

  it('writes a 404 without failing the build', async () => {
    let routes = route({
      home: '/',
      ok: get('/ok'),
      missing: get('/missing'),
    })
    let router = createRouter()
    router.get(routes.home, () =>
      html('<html><body><a href="/ok">ok</a><!-- rmx:h:1 --></body></html>'),
    )
    router.get(routes.ok, () => html('<html><h1>ok</h1></html>'))
    router.get(routes.missing, () =>
      html('<html><h1>Not found</h1><a href="/">Home</a></html>', 404),
    )

    let outputDir = await fs.mkdtemp(path.join(os.tmpdir(), 'brophy-404-'))
    await prerender(router, {
      outputDir,
      paths: ['/'],
      notFoundPath: '/missing',
    })

    let index = await fs.readFile(path.join(outputDir, 'index.html'), 'utf8')
    assert.match(index, /href="\/ok"/)
    assert.match(index, /<!-- rmx:h:1 -->/)
    assert.match(await fs.readFile(path.join(outputDir, 'ok.html'), 'utf8'), /<h1>ok<\/h1>/)
    assert.match(await fs.readFile(path.join(outputDir, '404.html'), 'utf8'), /Not found/)
    assert.match(await fs.readFile(path.join(outputDir, '404.html'), 'utf8'), /href="\/"/)
  })
})

describe('app prerender', () => {
  it('writes the production site with the frame runtime intact', async () => {
    let outputDir = await fs.mkdtemp(path.join(os.tmpdir(), 'brophy-app-'))
    let env: NodeJS.ProcessEnv = {
      ...process.env,
      NODE_ENV: 'production',
      SITE_ORIGIN: 'https://www.brophy.org',
      OUTPUT_DIR: outputDir,
    }
    delete env.SITE_BASE
    delete env.NOINDEX
    await execFileAsync(process.execPath, ['--import', 'remix/node-tsx', 'prerender/build.ts'], {
      cwd: process.cwd(),
      env,
    })

    let index = await fs.readFile(path.join(outputDir, 'index.html'), 'utf8')
    let notFound = await fs.readFile(path.join(outputDir, '404.html'), 'utf8')
    assert.equal(index.includes('noindex'), false)
    assert.match(index, /G-6VHREDE1NE/)
    assert.match(index, /rel="canonical" href="https:\/\/www\.brophy\.org\/"/)
    assert.match(
      index,
      /name="og:image" content="https:\/\/www\.brophy\.org\/assets\/app\/images\/public\/logo\.@[^"]+\.png"/,
    )
    assert.equal(index.includes('multiple-import-maps-polyfill'), false)
    assert.match(index, /src="\/assets\/[^"]+\.js"/)
    assert.match(index, /href="\/posts"/)
    assert.match(index, /href="\/resume"/)
    assert.match(index, /<!-- rmx:/)
    assert.match(notFound, /<h1>Not found<\/h1>/)
    assert.match(notFound, /href="\/"/)
    await fs.stat(path.join(outputDir, '.nojekyll'))
    await fs.stat(path.join(outputDir, 'favicon.ico'))
    await fs.stat(path.join(outputDir, 'favicon.svg'))
    await fs.stat(path.join(outputDir, 'apple-touch-icon.png'))
    let logo = /(\/assets\/app\/images\/public\/logo\.@[^"]+\.png)/.exec(index)
    assert.ok(logo?.[1])
    await fs.stat(path.join(outputDir, logo[1].slice(1)))
    let siteCss = /(\/assets\/app\/styles\/public\/site\.@[^"]+\.css)/.exec(index)
    assert.ok(siteCss?.[1])
    await fs.stat(path.join(outputDir, siteCss[1].slice(1)))
    let postsHtml = await fs.readFile(path.join(outputDir, 'posts.html'), 'utf8')
    assert.equal(await fs.readFile(path.join(outputDir, 'posts', 'index.html'), 'utf8'), postsHtml)
    let resumeHtml = await fs.readFile(path.join(outputDir, 'resume.html'), 'utf8')
    assert.equal(
      await fs.readFile(path.join(outputDir, 'resume', 'index.html'), 'utf8'),
      resumeHtml,
    )
    await Promise.all(
      getPublishedPosts().map(async (post) => {
        let page = await fs.readFile(path.join(outputDir, 'post', `${post.slug}.html`), 'utf8')
        assert.equal(
          await fs.readFile(path.join(outputDir, 'post', post.slug, 'index.html'), 'utf8'),
          page,
        )
      }),
    )
    let imagePost = await fs.readFile(
      path.join(outputDir, 'post', 'beware-hidden-inputs-in-angular-filters.html'),
      'utf8',
    )
    assert.match(imagePost, /src="\/assets\/app\/images\/public\/post\//)
    assert.equal(/markdown\./.test(index), false)
    assert.match(imagePost, /\/assets\/app\/styles\/public\/markdown\.@[^"]+\.css/)
    assert.match(
      imagePost,
      /name="og:url" content="https:\/\/www\.brophy\.org\/post\/beware-hidden-inputs-in-angular-filters"/,
    )
    assert.equal(postsHtml.includes('name="robots"'), false)
    assert.equal(resumeHtml.includes('name="robots"'), false)
    assert.equal(imagePost.includes('name="robots"'), false)
    let tags = [...new Set(getPublishedPosts().flatMap((post) => post.tags))]
    await Promise.all(
      tags.map(async (tag) => {
        let page = await fs.readFile(path.join(outputDir, 'tag', `${tag}.html`), 'utf8')
        assert.match(page, /<meta name="robots" content="noindex, follow"\s*\/>/)
        assert.equal(
          await fs.readFile(path.join(outputDir, 'tag', tag, 'index.html'), 'utf8'),
          page,
        )
      }),
    )
    let codepen = await fs.readFile(
      path.join(outputDir, 'post', 'progressively-enhanced-form-validation.html'),
      'utf8',
    )
    assert.match(codepen, /cpwebassets\.codepen\.io\/assets\/embed\/ei\.js/)
    await assert.rejects(fs.stat(path.join(outputDir, 'post', 'vue-microfrontends.html')))
    await assert.rejects(fs.stat(path.join(outputDir, 'post', 'view-model-props.html')))
    await assert.rejects(fs.stat(path.join(outputDir, '404', 'index.html')))
  })
})
