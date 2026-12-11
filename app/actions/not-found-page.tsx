import { routes } from '../routes.ts'
import { Document } from './document.tsx'
import { Shell } from './shell.tsx'

export function NotFoundPage() {
  return () => (
    <Document>
      <Shell>
        <h1>Not found</h1>
        <p>This page does not exist.</p>
        <p>
          <a href={routes.home.href()}>Home</a>
        </p>
      </Shell>
    </Document>
  )
}
