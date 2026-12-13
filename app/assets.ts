import { createAssetServer } from 'remix/assets'

import { siteBase } from './site-base.ts'

const rootDir = process.cwd()
const nodeEnv = process.env.NODE_ENV ?? 'development'
const isDevelopment = nodeEnv === 'development'
const isProduction = nodeEnv === 'production'

export const assets = createAssetServer({
  basePath: `${siteBase}/assets`,
  rootDir,

  allowFiles: ['app/routes.ts', 'app/**/public/**'],
  allowPackages: ['remix'],
  denyFiles: ['app/**/*.test.*'],
  files: {
    extensions: ['.png', '.jpg', '.jpeg'],
  },
  sourceMaps: isDevelopment ? 'external' : undefined,
  minify: !isDevelopment,
  fingerprint: isProduction,
  watch: isDevelopment,
})

const entry = 'app/actions/public/entry.ts'

export const scriptEntry = await assets.getScriptEntry(entry)
export const siteCssHref = await assets.getHref('app/styles/public/site.css')
export const markdownCssHref = await assets.getHref('app/styles/public/markdown.css')
