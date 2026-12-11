import type { Handle, RemixNode } from 'remix/component'
import { ImportMap } from 'remix/component/server'

import { scriptEntry } from '../assets.ts'
import { withBase } from '../site-base.ts'

const defaultTitle = 'Matt Brophy | Web Developer'
const defaultDescription = "Matt Brophy's Personal Website"

export interface DocumentProps {
  children?: RemixNode
  head?: RemixNode
  title?: string
  description?: string
}

export function Document(handle: Handle<DocumentProps>) {
  return () => {
    let { children, head, title = defaultTitle, description = defaultDescription } = handle.props
    let { href, importMap, preloads } = scriptEntry
    let noindex = process.env.NOINDEX === 'true'

    return (
      <html lang="en">
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>{title}</title>
          <meta name="description" content={description} />
          {noindex ? <meta name="robots" content="noindex, nofollow" /> : null}
          <link rel="icon" href={withBase('/favicon.ico')} />
          <link rel="stylesheet" href={withBase('/site.css')} />
          {head}
          <ImportMap value={importMap} />
          {preloads.map((preloadHref) => (
            <link key={preloadHref} rel="modulepreload" href={preloadHref} />
          ))}
          <script type="module" src={href}></script>
        </head>
        <body>{children}</body>
      </html>
    )
  }
}
