import { css } from 'remix/component'
import type { Handle } from 'remix/component'
import { unsafeHTML } from 'remix/component'

import { getPostPage, prefixSitePaths, type Post } from '../posts.ts'
import { absoluteUrl, withBase } from '../site-base.ts'
import { Document } from './document.tsx'
import { PostMeta } from './post-meta.tsx'
import { Shell } from './shell.tsx'

const title = css({ marginBottom: '10px' })

const meta = css({
  fontSize: '0.9em',
  fontStyle: 'italic',
  marginBottom: 'var(--content-padding)',
})

const shareBlock = css({
  textAlign: 'right',
  marginBottom: 'var(--content-padding)',
})

const shareLead = css({ paddingBottom: 'calc(var(--content-padding) / 3)' })

const nav = css({ display: 'flex' })

const navPrevious = css({
  flexGrow: 1,
  paddingRight: '10px',
  textAlign: 'left',
})

const navNext = css({
  flexGrow: 1,
  paddingLeft: '10px',
  textAlign: 'right',
})

const navArrow = css({
  '&:hover': { textDecoration: 'none' },
})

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
        markdown
        head={
          codepen ? <script async src="https://cpwebassets.codepen.io/assets/embed/ei.js" /> : null
        }
      >
        <Shell>
          <article>
            <header>
              <h1 class="c-post__title" mix={title}>
                {post.title}
              </h1>
              <div mix={meta}>
                <PostMeta post={post} />
              </div>
            </header>
            <div
              class="c-post__content u-post-styles"
              innerHTML={unsafeHTML(prefixSitePaths(post.html))}
            />
            <footer>
              <div mix={shareBlock}>
                <p mix={shareLead}>Enjoy this post?</p>
                <a href={share} target="_blank" rel="noopener noreferrer">
                  Share on Twitter
                </a>
                {'\u00A0or\u00A0'}
                <a href={discuss} target="_blank" rel="noopener noreferrer">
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
      <div mix={nav}>
        {previous ? (
          <div class="c-post-nav__link--previous" mix={navPrevious}>
            <a mix={navArrow} href={withBase(previous.permalink)} title={previous.title}>
              ⏪
            </a>
            {'\u00A0'}
            <a href={withBase(previous.permalink)} title={previous.title}>
              {previous.title}
            </a>
          </div>
        ) : null}
        {next ? (
          <div class="c-post-nav__link--next" mix={navNext}>
            <a href={withBase(next.permalink)} title={next.title}>
              {next.title}
            </a>
            {'\u00A0'}
            <a mix={navArrow} href={withBase(next.permalink)} title={next.title}>
              ⏩
            </a>
          </div>
        ) : null}
      </div>
    )
  }
}
