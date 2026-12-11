import type { Handle } from 'remix/component'

import { Document } from './document.tsx'
import { Shell } from './shell.tsx'

/** Stand-in for a route the crawl must be able to fetch. Later issues replace it. */
export function PlaceholderPage(handle: Handle<{ title: string }>) {
  return () => (
    <Document title={handle.props.title}>
      <Shell>
        <h1>{handle.props.title}</h1>
        <p>This page is not written yet.</p>
      </Shell>
    </Document>
  )
}
