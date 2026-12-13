import { getPublishedPosts } from '../posts.ts'
import { Document } from './document.tsx'
import { PostList } from './post-list.tsx'
import { Shell } from './shell.tsx'

export function PostsPage() {
  let posts = getPublishedPosts()

  return () => (
    <Document canonicalPath="/posts" markdown>
      <Shell>
        <PostList posts={posts} />
      </Shell>
    </Document>
  )
}
