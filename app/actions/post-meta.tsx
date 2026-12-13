import { css } from 'remix/component'
import type { Handle } from 'remix/component'

import type { Post } from '../posts.ts'
import { withBase } from '../site-base.ts'

const meta = css({
  lineHeight: '1.5em',
  fontStyle: 'italic',
  '@media (min-width: 768px)': { lineHeight: '1em' },
})

const divider = css({ padding: '0 5px' })

const divider2 = css({
  display: 'none',
  padding: '0 5px',
  '@media (min-width: 768px)': { display: 'inline' },
})

const metaBreak = css({
  '@media (min-width: 768px)': { display: 'none' },
})

const tagLink = css({
  '&:not(:last-child):after': { content: "', '" },
})

export function PostMeta(handle: Handle<{ post: Post }>) {
  return () => {
    let post = handle.props.post
    let external = post.crossPostUrl != null

    return (
      <p mix={meta}>
        <span title={post.displayDate}>{post.displayDate}</span>
        <span mix={divider}>|</span>
        {external ? null : (
          <>
            <span>{post.readingTime}</span>
            <br mix={metaBreak} />
            <span mix={divider2}>|</span>
          </>
        )}
        {post.tags.map((tag) => (
          <span key={tag} mix={tagLink}>
            <a href={withBase(`/tag/${tag}`)} title={tag}>
              {tag}
            </a>
          </span>
        ))}
      </p>
    )
  }
}
