import type { Handle, RemixNode } from 'remix/component'

import { routes } from '../routes.ts'

export function Shell(handle: Handle<{ children?: RemixNode; homepage?: boolean }>) {
  return () => {
    let { children, homepage = false } = handle.props
    let year = new Date().getFullYear()

    return (
      <div class={homepage ? 'page-content-wrapper s-homepage' : 'page-content-wrapper'}>
        <header class="page-header">
          <nav class="circle-links">
            <CircleAnchor href={routes.home.href()} icon="home" title="Home" />
            <CircleAnchor href={routes.posts.href()} icon="chat" title="Blog" />
            <CircleAnchor href={routes.resume.href()} icon="doc-text-inv" title="Resume" />
          </nav>
        </header>

        <div class="page-content">{children}</div>

        <footer class="page-footer">
          <nav class="circle-links page-footer__links">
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
            <p class="page-footer-line">
              built with <ExternalLink href="https://remix.run/">remix</ExternalLink>
            </p>
            <p class="page-footer-line">
              stored in{' '}
              <ExternalLink href="https://www.github.com/brophdawg11/brophy.org">
                github
              </ExternalLink>
              {', hosted on '}
              <ExternalLink href="https://pages.github.com/">GitHub Pages</ExternalLink>
            </p>
            <p class="page-footer-line">
              icons from <ExternalLink href="https://fontawesome.com/">font-awesome</ExternalLink>
              {' via '}
              <ExternalLink href="http://fontello.com/">fontello</ExternalLink>
            </p>
            <p class="page-footer-line">&copy; Copyright {year} Matt Brophy</p>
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
        class="circle-links__a"
        href={href}
        title={title}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
      >
        <span class={`fa fa-${icon}`} />
        <span class="circle-links__p">{title}</span>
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
