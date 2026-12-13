import * as fs from 'node:fs/promises'
import * as path from 'node:path'

import { assets } from '../app/assets.ts'
import { router } from '../app/router.ts'
import { prerender } from './run.ts'

const outputDir = path.resolve(process.env.OUTPUT_DIR ?? 'build')

await fs.rm(outputDir, { recursive: true, force: true })

await prerender(router, {
  outputDir,
  publicDirs: [path.resolve('public')],
  paths: ['/'],
  notFoundPath: '/this-page-does-not-exist',
  onFinally: () => assets.close(),
})

await fs.writeFile(path.join(outputDir, '.nojekyll'), '')
