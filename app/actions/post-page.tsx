import type { Handle } from 'remix/component'
import { unsafeHTML } from 'remix/component'

import { getPostPage, prefixSitePaths, type Post } from '../posts.ts'
import { absoluteUrl, withBase } from '../site-base.ts'
import { Document } from './document.tsx'
import { PostMeta } from './post-meta.tsx'
import { Shell } from './shell.tsx'

export function PostPage(handle: Handle<{ slug: string }>) {
  return () => {
    let page = getPostPage(handle.props.slug)
    if (!page) return null
    let { post, previous, next } = page
    let pageUrl = absoluteUrl(post.permalink)
    let share = `https://twitter.com/share?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(pageUrl)}`
    let discuss = `https://twitter.com/search?q=${encodeURIComponent(pageUrl)}`
    let codepen = post.html.includes('class="codepen"')

    return (
      <Document
        title={post.title}
        canonicalPath={post.permalink}
        socialTitle={post.title}
        head={codepen ? <script async src="https://static.codepen.io/assets/embed/ei.js" /> : null}
      >
        <Shell>
          <article>
            <header>
              <h1 class="c-post__title">{post.title}</h1>
              <div class="c-post__meta">
                <PostMeta post={post} />
              </div>
            </header>
            <div
              class="c-post__content u-post-styles"
              innerHTML={unsafeHTML(prefixSitePaths(post.html))}
            />
            <footer>
              <div class="c-post__share">
                <p class="c-post__share-lead-in">Enjoy this post?</p>
                <a
                  class="c-post__share-medium"
                  href={share}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Share on Twitter
                </a>
                {'\u00A0or\u00A0'}
                <a
                  class="c-post__share-medium"
                  href={discuss}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Discuss on Twitter
                </a>
              </div>
              <PostNav previous={previous} next={next} />
            </footer>
          </article>
        </Shell>
      </Document>
    )
  }
}

function PostNav(handle: Handle<{ previous?: Post; next?: Post }>) {
  return () => {
    let { previous, next } = handle.props
    if (!previous && !next) return null

    return (
      <div class="c-post-nav">
        {previous ? (
          <div class="c-post-nav__link c-post-nav__link--previous">
            <a
              class="c-post-nav__link-arrow"
              href={withBase(previous.permalink)}
              title={previous.title}
            >
              ⏪
            </a>
            {'\u00A0'}
            <a href={withBase(previous.permalink)} title={previous.title}>
              {previous.title}
            </a>
          </div>
        ) : null}
        {next ? (
          <div class="c-post-nav__link c-post-nav__link--next">
            <a href={withBase(next.permalink)} title={next.title}>
              {next.title}
            </a>
            {'\u00A0'}
            <a class="c-post-nav__link-arrow" href={withBase(next.permalink)} title={next.title}>
              ⏩
            </a>
          </div>
        ) : null}
      </div>
    )
  }
}
