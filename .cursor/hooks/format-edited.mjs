import { spawnSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

const formatted = new Set([
  '.cjs',
  '.cts',
  '.css',
  '.graphql',
  '.html',
  '.js',
  '.json',
  '.jsonc',
  '.jsx',
  '.mjs',
  '.mts',
  '.toml',
  '.ts',
  '.tsx',
  '.yaml',
  '.yml',
])

let input = {}
try {
  let raw = readFileSync(0, 'utf8')
  input = raw.trim() === '' ? {} : JSON.parse(raw)
} catch {
  process.exit(0)
}

let filePath = input.file_path
if (typeof filePath !== 'string' || filePath === '' || !existsSync(filePath)) {
  process.exit(0)
}

let relative = path.relative(process.cwd(), filePath)
if (relative.startsWith('..') || path.isAbsolute(relative)) process.exit(0)
if (
  relative.startsWith('old/') ||
  relative.startsWith('.agents/') ||
  relative.startsWith('node_modules/') ||
  relative.startsWith('build/') ||
  relative === 'pnpm-lock.yaml'
) {
  process.exit(0)
}
if (!formatted.has(path.extname(filePath))) process.exit(0)

spawnSync('pnpm', ['exec', 'oxfmt', '--write', filePath], {
  stdio: ['ignore', 'ignore', 'inherit'],
})
process.exit(0)
