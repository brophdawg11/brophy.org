import { spawnSync } from 'node:child_process'

function git(args) {
  return spawnSync('git', args, { encoding: 'utf8' })
}

const inside = git(['rev-parse', '--is-inside-work-tree'])
if (inside.status !== 0 || inside.stdout.trim() !== 'true') {
  process.exit(0)
}

const hooksPath = git(['config', '--get', 'core.hooksPath'])
if (hooksPath.status === 0 && hooksPath.stdout.trim() !== '') {
  console.log('Leaving core.hooksPath unchanged because it is already set.')
  process.exit(0)
}

const set = git(['config', 'core.hooksPath', '.githooks'])
if (set.status !== 0) {
  process.stderr.write(set.stderr ?? '')
  process.exit(set.status ?? 1)
}
