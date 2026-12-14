import * as fs from 'node:fs/promises'
import * as path from 'node:path'
import { openLazyFile } from 'remix/fs'
import type { Middleware } from 'remix/router'
import { createFileResponse } from 'remix/response/file'

const publicDir = path.resolve('public')

/**
 * Serves files in `public/`, including the favicons.
 * Stylesheets and images go through the asset server.
 */
export function publicFiles(): Middleware {
  return async (context, next) => {
    if (context.method !== 'GET' && context.method !== 'HEAD') return next()

    let { pathname } = context.url
    if (pathname.endsWith('/')) return next()

    let relative = pathname.slice(1)
    if (relative.includes('\0') || relative.split('/').includes('..')) return next()

    let filePath = path.resolve(publicDir, relative)
    if (filePath !== publicDir && !filePath.startsWith(`${publicDir}${path.sep}`)) return next()

    try {
      let stat = await fs.stat(filePath)
      if (!stat.isFile()) return next()
    } catch {
      return next()
    }

    return createFileResponse(openLazyFile(filePath), context.request)
  }
}
