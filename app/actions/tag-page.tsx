import type { Handle } from 'remix/component'

import { getPublishedPosts } from '../posts.ts'
import { Document } from './document.tsx'
import { PostList } from './post-list.tsx'
import { Shell } from './shell.tsx'

export function TagPage(handle: Handle<{ tag: string }>) {
  return () => {
    let tag = handle.props.tag
    let posts = getPublishedPosts().filter((post) => post.tags.includes(tag))

    return (
      <Document canonicalPath={`/tag/${tag}/`}>
        <Shell>
          <div>
            <h1 class="tag__title">
              Posts tagged with <span class="tag__tag">{tag}</span>
            </h1>
            <PostList posts={posts} />
          </div>
        </Shell>
      </Document>
    )
  }
}
