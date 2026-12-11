import { withBase } from '../site-base.ts'
import { Document } from './document.tsx'
import { Shell } from './shell.tsx'

export function HomePage() {
  return () => (
    <Document canonicalPath="/">
      <Shell homepage>
        <div class="c-home-content">
          <img
            src={withBase('/images/logo.png')}
            class="c-home-logo"
            alt="Matt Brophy Logo"
            width="75"
            height="101"
          />
          <h1>Matt Brophy</h1>
          <p class="c-home-description">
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
          <p class="c-home-description">
            <span>enjoys sports, beer, coffee, and coding</span>
            <span class="c-home-description-dash">&mdash;</span>
            <br class="c-home-description-break" />
            <span>order of preference depends on day and time</span>
          </p>
        </div>
      </Shell>
    </Document>
  )
}
