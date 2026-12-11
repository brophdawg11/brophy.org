import type { Handle } from 'remix/component'

import type { Post } from '../posts.ts'
import { withBase } from '../site-base.ts'

export function PostMeta(handle: Handle<{ post: Post }>) {
  return () => {
    let post = handle.props.post
    let external = post.crossPostUrl != null

    return (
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
    )
  }
}
