import { css } from 'remix/component'
import type { Handle, RemixNode } from 'remix/component'

import { routes } from '../routes.ts'

const footerLine = css({
  lineHeight: '1.5em',
  padding: '0.25em',
})

export function Shell(handle: Handle<{ children?: RemixNode; homepage?: boolean }>) {
  return () => {
    let { children, homepage = false } = handle.props
    let year = new Date().getFullYear()

    return (
      <div
        mix={css({
          display: 'flex',
          flexDirection: 'column',
          minHeight: '100vh',
          padding: '0 var(--content-padding)',
        })}
      >
        <header
          mix={css(chrome('var(--content-padding) 0 calc(2 * var(--content-padding))', homepage))}
        >
          <nav mix={css({ textAlign: 'center', color: 'var(--orange)' })}>
            <CircleAnchor href={routes.home.href()} icon="home" title="Home" />
            <CircleAnchor href={routes.posts.href()} icon="chat" title="Blog" />
            <CircleAnchor href={routes.resume.href()} icon="doc-text-inv" title="Resume" />
          </nav>
        </header>

        <div mix={css(column(homepage))}>{children}</div>

        <footer
          mix={css(chrome('calc(2 * var(--content-padding)) 0 var(--content-padding)', homepage))}
        >
          <nav
            mix={css({
              textAlign: 'center',
              color: 'var(--orange)',
              marginBottom: 'calc(6 * var(--base-link-unit))',
            })}
          >
            <CircleAnchor
              href="https://www.github.com/brophdawg11"
              icon="github-circled"
              title="GitHub"
              external
            />
            <CircleAnchor
              href="https://www.instagram.com/brophdawg11"
              icon="instagram"
              title="Instagram"
              external
            />
            <CircleAnchor
              href="https://www.twitter.com/brophdawg11"
              icon="twitter"
              title="Twitter"
              external
            />
          </nav>
          <div>
            <p mix={footerLine}>
              built with <ExternalLink href="https://remix.run/">remix</ExternalLink>
            </p>
            <p mix={footerLine}>
              stored in{' '}
              <ExternalLink href="https://www.github.com/brophdawg11/brophy.org">
                github
              </ExternalLink>
              {', hosted on '}
              <ExternalLink href="https://pages.github.com/">GitHub Pages</ExternalLink>
            </p>
            <p mix={footerLine}>
              icons from <ExternalLink href="https://fontawesome.com/">font-awesome</ExternalLink>
              {' via '}
              <ExternalLink href="http://fontello.com/">fontello</ExternalLink>
            </p>
            <p mix={footerLine}>&copy; Copyright {year} Matt Brophy</p>
          </div>
        </footer>
      </div>
    )
  }
}

function CircleAnchor(
  handle: Handle<{ href: string; icon: string; title: string; external?: boolean }>,
) {
  return () => {
    let { href, icon, title, external = false } = handle.props

    return (
      <a
        mix={css({
          position: 'relative',
          display: 'inline-block',
          margin: '0 var(--base-link-unit)',
          backgroundColor: 'var(--offwhite)',
          border: '2px solid var(--orange)',
          borderRadius: '50%',
          transition: 'all var(--transition-duration)',
          padding: 'calc(2 * var(--base-link-unit)) calc(1.5 * var(--base-link-unit))',
          textDecoration: 'none',
          fontFamily: 'var(--sans-serif)',
          '&:first-child': { marginLeft: 0 },
          '&:last-child': { marginRight: 0 },
          '& .fa': { fontSize: 'calc(3 * var(--base-link-unit))' },
          '&:link, &:active, &:visited, &:hover': {
            color: 'inherit',
            textDecoration: 'none',
          },
          '&:hover, &:focus': {
            backgroundColor: 'var(--orange)',
            color: 'var(--offwhite)',
          },
        })}
        href={href}
        title={title}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
      >
        <span class={`fa fa-${icon}`} />
        <span
          mix={css({
            display: 'none',
            '@media screen and (min-width: 1024px)': {
              display: 'block',
              color: 'var(--orange)',
              opacity: 0,
              position: 'absolute',
              bottom: 0,
              left: 0,
              width: '100%',
              marginBottom: 'calc(-4 * var(--base-link-unit))',
              textAlign: 'center',
              transition: 'opacity var(--transition-duration)',
              fontSize: '0.8em',
              ':where(a:hover) &, :where(a:focus) &': { opacity: 1 },
            },
          })}
        >
          {title}
        </span>
      </a>
    )
  }
}

function ExternalLink(handle: Handle<{ href: string; children?: RemixNode }>) {
  return () => (
    <a href={handle.props.href} target="_blank" rel="noopener noreferrer">
      {handle.props.children}
    </a>
  )
}

function chrome(padding: string, homepage: boolean) {
  return {
    padding,
    textAlign: 'center' as const,
    '@media screen and (min-width: 1024px)': homepage
      ? { opacity: 1 }
      : {
          opacity: 0.2,
          transition: 'opacity 500ms ease',
          '&:hover': { opacity: 1 },
        },
  }
}

function column(homepage: boolean) {
  return {
    paddingBottom: homepage ? 0 : 'calc(2 * var(--content-padding))',
    width: '100%',
    maxWidth: '45em',
    margin: 'auto',
    flex: '1',
    display: 'flex',
    flexDirection: 'column' as const,
    justifyContent: homepage ? 'center' : 'flex-start',
  }
}
