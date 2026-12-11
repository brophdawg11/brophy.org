import type { Handle } from 'remix/component'
import { unsafeHTML } from 'remix/component'

import { prefixSitePaths, type Post } from '../posts.ts'
import { withBase } from '../site-base.ts'

export function PostList(handle: Handle<{ posts: Post[] }>) {
  return () => (
    <div>
      <ul class="c-posts__list">
        {handle.props.posts.map((post) => {
          let external = post.crossPostUrl != null
          return (
            <li key={post.permalink} class="c-posts__item">
              <h2 class="c-posts__title">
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
                class="c-posts__excerpt u-post-styles"
                innerHTML={unsafeHTML(prefixSitePaths(post.excerpt))}
              />
              <div class="c-posts__meta">
                <p class="post-meta">
                  <span title={post.displayDate} class="c-meta__date">
                    {post.displayDate}
                  </span>
                  <span class="post-meta__divider1">|</span>
                  {external ? null : (
                    <>
                      <span>{post.readingTime}</span>
                      <br class="post-meta__br" />
                      <span class="post-meta__divider2">|</span>
                    </>
                  )}
                  {post.tags.map((tag) => (
                    <span key={tag} class="post-meta__link">
                      <a href={withBase(`/tag/${tag}/`)} title={tag}>
                        {tag}
                      </a>
                    </span>
                  ))}
                </p>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
