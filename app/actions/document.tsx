import type { Handle, RemixNode } from 'remix/component'
import { unsafeHTML } from 'remix/component'
import { ImportMap } from 'remix/component/server'

import { markdownCssHref, scriptEntry, siteCssHref } from '../assets.ts'
import { imageHref } from '../images.ts'
import { absoluteUrl } from '../site-origin.ts'

const defaultTitle = 'Matt Brophy | Web Developer'
const defaultDescription = "Matt Brophy's Personal Website"
const logoUrl = absoluteUrl(imageHref('/images/logo.png'))
const gtagId = 'G-6VHREDE1NE'
const gtagConfig = [
  'window.dataLayer = window.dataLayer || [];',
  'function gtag(){window.dataLayer.push(arguments);}',
  "gtag('js', new Date());",
  `gtag('config', '${gtagId}');`,
].join('\n')

export interface DocumentProps {
  children?: RemixNode
  head?: RemixNode
  title?: string
  description?: string
  /** Site path with no trailing slash. Home is `/`. */
  canonicalPath?: string
  /** Set on a post. Adds the social title and URL tags. Does not add og:description. */
  socialTitle?: string
  /** Loads markdown.css. Set on pages that render post HTML. */
  markdown?: boolean
  /** Tag listings. Search engines follow the post links and do not index the page. */
  noindex?: boolean
}

export function Document(handle: Handle<DocumentProps>) {
  return () => {
    let {
      children,
      head,
      title = defaultTitle,
      description = defaultDescription,
      canonicalPath = '/',
      socialTitle,
      markdown = false,
      noindex = false,
    } = handle.props
    let { href, importMap, preloads } = scriptEntry
    let blockCrawlers = process.env.NOINDEX === 'true'
    let robots = blockCrawlers ? 'noindex, nofollow' : noindex ? 'noindex, follow' : null
    let canonical = absoluteUrl(canonicalPath)

    return (
      <html lang="en">
        <head>
          <meta charSet="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>{title}</title>
          <meta name="description" content={description} />
          {robots ? <meta name="robots" content={robots} /> : null}
          <link rel="canonical" href={canonical} />
          <meta name="og:site_name" content="brophy.org" />
          <meta name="twitter:card" content="summary" />
          <meta name="twitter:creator" content="@brophdawg11" />
          <meta name="image" content={logoUrl} />
          <meta name="og:image" content={logoUrl} />
          <meta name="twitter:image" content={logoUrl} />
          {socialTitle ? (
            <>
              <meta name="og:title" content={socialTitle} />
              <meta name="twitter:title" content={socialTitle} />
              <meta name="og:url" content={canonical} />
              <meta name="twitter:url" content={canonical} />
            </>
          ) : null}
          <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
          <link rel="icon" href="/favicon.ico" />
          <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
          <link rel="stylesheet" href={siteCssHref} />
          {markdown ? <link rel="stylesheet" href={markdownCssHref} /> : null}
          {head}
          <ImportMap value={importMap} />
          {preloads.map((preloadHref) => (
            <link key={preloadHref} rel="modulepreload" href={preloadHref} />
          ))}
          <script type="module" src={href}></script>
        </head>
        <body>
          {blockCrawlers ? null : (
            <>
              <script async src={`https://www.googletagmanager.com/gtag/js?id=${gtagId}`} />
              <script innerHTML={unsafeHTML(gtagConfig)} />
            </>
          )}
          {children}
        </body>
      </html>
    )
  }
}
