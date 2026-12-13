import * as fs from 'node:fs'
import * as path from 'node:path'

import { assets } from './assets.ts'

const imageRoot = path.resolve('app/images/public')

function filesIn(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    let full = path.join(dir, entry.name)
    return entry.isDirectory() ? filesIn(full) : [full]
  })
}

const pairs = await Promise.all(
  filesIn(imageRoot).map(async (file) => {
    let rel = path.relative(imageRoot, file).split(path.sep).join('/')
    let href = await assets.getHref(path.join('app/images/public', rel))
    return [`/images/${rel}`, href] as const
  }),
)

const hrefs = new Map<string, string>(pairs)

/** Public URL for a `/images/...` path, including the asset fingerprint in production. */
export function imageHref(sitePath: string): string {
  let href = hrefs.get(sitePath)
  if (!href) throw new Error(`No asset for ${sitePath}`)
  return href
}
