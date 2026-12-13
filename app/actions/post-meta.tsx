import { css } from 'remix/component'
import type { Handle } from 'remix/component'

import type { Post } from '../posts.ts'
import { withBase } from '../site-base.ts'

export function PostMeta(handle: Handle<{ post: Post }>) {
  return () => {
    let post = handle.props.post
    let external = post.crossPostUrl != null

    return (
      <p
        mix={css({
          lineHeight: '1.5em',
          fontStyle: 'italic',
          '@media (min-width: 768px)': { lineHeight: '1em' },
        })}
      >
        <span title={post.displayDate}>{post.displayDate}</span>
        <span mix={css({ padding: '0 5px' })}>|</span>
        {external ? null : (
          <>
            <span>{post.readingTime}</span>
            <br mix={css({ '@media (min-width: 768px)': { display: 'none' } })} />
            <span
              mix={css({
                display: 'none',
                padding: '0 5px',
                '@media (min-width: 768px)': { display: 'inline' },
              })}
            >
              |
            </span>
          </>
        )}
        {post.tags.map((tag) => (
          <span key={tag} mix={css({ '&:not(:last-child):after': { content: "', '" } })}>
            <a href={withBase(`/tag/${tag}`)} title={tag}>
              {tag}
            </a>
          </span>
        ))}
      </p>
    )
  }
}
