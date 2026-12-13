import { css } from 'remix/component'
import type { Handle } from 'remix/component'

import { Document } from './document.tsx'
import { Shell } from './shell.tsx'

const notFound = css({ textAlign: 'center' })

export function NotFoundPage(handle: Handle<{ path?: string }>) {
  return () => (
    <Document canonicalPath={handle.props.path ?? '/'}>
      <Shell>
        <div class="c-not-found" mix={notFound}>
          <h1>Not found</h1>
          <p>This page does not exist.</p>
        </div>
      </Shell>
    </Document>
  )
}
