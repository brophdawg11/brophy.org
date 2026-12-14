import { css } from 'remix/component'

import { imageHref } from '../images.ts'
import { Document } from './document.tsx'
import { Shell } from './shell.tsx'

const description = css({
  padding: '1em',
  lineHeight: '1.5em',
})

export function HomePage() {
  return () => (
    <Document canonicalPath="/">
      <Shell homepage>
        <div mix={css({ textAlign: 'center', paddingTop: '1.5em' })}>
          <img
            src={imageHref('/images/logo.png')}
            mix={css({
              width: '75px',
              paddingBottom: '1em',
              // Black glyph on a transparent background.
              '@media screen and (prefers-color-scheme: dark)': { filter: 'invert(1)' },
            })}
            alt="Matt Brophy Logo"
            width="75"
            height="101"
          />
          <h1>Matt Brophy</h1>
          <p mix={description}>
            web developer
            <br />
            working on{' '}
            <a href="https://remix.run" target="_blank" rel="noopener noreferrer">
              remix
            </a>{' '}
            💿 at{' '}
            <a href="https://shopify.engineering/" target="_blank" rel="noopener noreferrer">
              shopify
            </a>
          </p>
          <p mix={description}>
            <span>enjoys sports, beer, coffee, and coding</span>
            <span
              mix={css({
                display: 'inline',
                '@media all and (min-width: 500px)': { display: 'none' },
              })}
            >
              &mdash;
            </span>
            <br
              mix={css({
                display: 'none',
                '@media all and (min-width: 500px)': { display: 'block' },
              })}
            />
            <span>order of preference depends on day and time</span>
          </p>
        </div>
      </Shell>
    </Document>
  )
}
