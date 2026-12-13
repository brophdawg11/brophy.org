import { css } from 'remix/component'
import type { Handle } from 'remix/component'
import { unsafeHTML } from 'remix/component'

import { prefixSitePaths, type Post } from '../posts.ts'
import { withBase } from '../site-base.ts'
import { PostMeta } from './post-meta.tsx'

export function PostList(handle: Handle<{ posts: Post[] }>) {
  return () => (
    <div>
      <ul mix={css({ listStyle: 'none', paddingBottom: 'var(--content-padding)' })}>
        {handle.props.posts.map((post) => {
          let external = post.crossPostUrl != null
          return (
            <li key={post.permalink} mix={css({ paddingBottom: 'var(--content-padding)' })}>
              <h2 mix={css({ marginBottom: '0.25em' })}>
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
                mix={css({ paddingBottom: '1em', lineHeight: '1.5em' })}
                innerHTML={unsafeHTML(prefixSitePaths(post.excerpt))}
              />
              <div mix={css({ textAlign: 'right' })}>
                <PostMeta post={post} />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
