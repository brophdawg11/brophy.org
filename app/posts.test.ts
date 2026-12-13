import * as assert from 'remix/assert'
import { describe, it } from 'remix/test'

import { imageHref } from './images.ts'
import { getPostPage, getPublishedPosts, renderPostMarkdown, rewriteMarkdownUrls } from './posts.ts'

const publishedSlugs = [
  'future-flags',
  'lazy-loading-routes',
  'react-routering-remix',
  'progressively-enhanced-form-validation',
  'instance-aware-vuex-modules-3',
  'instance-aware-vuex-modules-2',
  'instance-aware-vuex-modules-1',
  'async-loading-patterns-in-vue',
  'the-power-of-reduce',
  'a-look-inside-vues-change-detection',
  'building-a-blog-with-metalsmith',
  'nested-reactive-forms-in-angular2-continued',
  'nested-reactive-forms-in-angular2',
  'beware-hidden-inputs-in-angular-filters',
  'my-journey-to-metalsmith',
]

const publishedTags = [
  'angular',
  'angularjs',
  'blog',
  'forms',
  'frp',
  'functional',
  'javascript',
  'metalsmith',
  'performance',
  'react',
  'react-router',
  'reactive',
  'remix',
  'spa',
  'ssg',
  'vue',
  'vuex',
]

describe('published posts', () => {
  it('lists the 15 published slugs, newest first, and drops drafts', () => {
    let posts = getPublishedPosts()
    assert.deepEqual(
      posts.map((post) => post.slug),
      publishedSlugs,
    )
    assert.equal(
      posts.some((post) => post.slug === 'view-model-props' || post.slug === 'vue-microfrontends'),
      false,
    )
  })

  it('keeps a cross-post URL, an excerpt, and the UTC display date', () => {
    let posts = getPublishedPosts()
    let future = posts.find((post) => post.slug === 'future-flags')
    let vue = posts.find((post) => post.slug === 'a-look-inside-vues-change-detection')
    let remix = posts.find((post) => post.slug === 'react-routering-remix')

    assert.equal(future?.crossPostUrl, 'https://remix.run/blog/future-flags')
    assert.equal(
      future?.excerpt,
      'At Remix, we know first-hand just how painful it can be to go through a major version upgrade. Especially for something as foundational to your application as the framework or router it\'s built on. We want to do our very best to provide you a best-in-class upgrade experience -- let\'s talk about <strong>"Future Flags"</strong>.',
    )
    assert.equal(vue?.displayDate, 'Nov 15, 2017')
    assert.equal(remix?.displayDate, 'Nov 2, 2022')
    assert.equal(vue?.readingTime, '10 min read')
    assert.equal(vue?.permalink, '/post/a-look-inside-vues-change-detection')
  })

  it('lists every tag on a published post and leaves the draft-only tag out', () => {
    let tags = [...new Set(getPublishedPosts().flatMap((post) => post.tags))].toSorted()
    assert.deepEqual(tags, publishedTags)
    assert.equal(tags.includes('microfrontend'), false)
  })

  it('links a middle post to the next newer and next older posts', () => {
    let page = getPostPage('the-power-of-reduce')
    assert.equal(page?.next?.slug, 'async-loading-patterns-in-vue')
    assert.equal(page?.previous?.slug, 'a-look-inside-vues-change-detection')
    assert.equal(getPostPage('future-flags')?.next, undefined)
    assert.equal(getPostPage('my-journey-to-metalsmith')?.previous, undefined)
    assert.equal(getPostPage('vue-microfrontends'), undefined)
  })

  it('highlights a known fence and leaves an unknown language as plain code', () => {
    let known = renderPostMarkdown('```js\nconst value = 1\n```')
    assert.match(known, /class="language-js"/)
    assert.match(known, /class="token keyword"/)
    assert.match(known, /const/)

    let unknown = renderPostMarkdown('```not-a-language\nconst value = 1 < 2\n```')
    assert.match(unknown, /const value = 1 &lt; 2/)
    assert.equal(unknown.includes('token'), false)
  })

  it('keeps root-absolute post links slashless and rewrites image URLs', () => {
    assert.equal(
      rewriteMarkdownUrls('<a href="/post/instance-aware-vuex-modules-2">part 2</a>'),
      '<a href="/post/instance-aware-vuex-modules-2">part 2</a>',
    )
    assert.equal(
      rewriteMarkdownUrls('<a href="/post/instance-aware-vuex-modules-2/">part 2</a>'),
      '<a href="/post/instance-aware-vuex-modules-2">part 2</a>',
    )
    assert.equal(
      rewriteMarkdownUrls(
        '<a href="/post/async-loading-patterns-in-vue#dynamic-vuex-modules">x</a>',
      ),
      '<a href="/post/async-loading-patterns-in-vue#dynamic-vuex-modules">x</a>',
    )
    assert.equal(
      rewriteMarkdownUrls('<img src="/images/logo.png">'),
      `<img src="${imageHref('/images/logo.png')}">`,
    )
  })
})
