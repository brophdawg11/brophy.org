import { css } from 'remix/component'
import type { Handle } from 'remix/component'
import { unsafeHTML } from 'remix/component'

import { prefixSitePaths, type Post } from '../posts.ts'
import { withBase } from '../site-base.ts'
import { PostMeta } from './post-meta.tsx'

const list = css({
  listStyle: 'none',
  paddingBottom: 'var(--content-padding)',
})

const item = css({ paddingBottom: 'var(--content-padding)' })

const title = css({ marginBottom: '0.25em' })

const excerpt = css({
  paddingBottom: '1em',
  lineHeight: '1.5em',
})

const meta = css({ textAlign: 'right' })

export function PostList(handle: Handle<{ posts: Post[] }>) {
  return () => (
    <div>
      <ul mix={list}>
        {handle.props.posts.map((post) => {
          let external = post.crossPostUrl != null
          return (
            <li key={post.permalink} mix={item}>
              <h2 mix={title}>
                <a
                  href={external ? post.crossPostUrl : withBase(post.permalink)}
                  title={post.title}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noopener noreferrer' : undefined}
                >
                  {post.title}
                  {post.crossPostName ? ` (${post.crossPostName}) ↗️` : ''}
                </a>
              </h2>
              <p
                class="u-post-styles"
                mix={excerpt}
                innerHTML={unsafeHTML(prefixSitePaths(post.excerpt))}
              />
              <div mix={meta}>
                <PostMeta post={post} />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
