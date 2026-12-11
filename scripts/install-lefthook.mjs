import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const lefthook = path.join(root, 'node_modules', '.bin', 'lefthook')

const result = spawnSync(lefthook, ['install'], { encoding: 'utf8' })
const output = `${result.stdout ?? ''}${result.stderr ?? ''}`

if (result.status === 0) {
  process.stdout.write(output)
  process.exit(0)
}

// A checkout that already points git at another hooks directory (for example a
// cloud agent) keeps that path. Lefthook still installs on a normal clone,
// where core.hooksPath is unset. Do not pass --force or --reset-hooks-path:
// those would replace the existing hooks.
if (output.includes('Custom hooks paths are not supported')) {
  console.log(
    'Skipping Lefthook install because core.hooksPath is already set. A normal clone still gets the pre-commit hook.',
  )
  process.exit(0)
}

process.stderr.write(output)
process.exit(result.status ?? 1)
