import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'

function respond(message) {
  let payload = message ? { followup_message: message } : {}
  process.stdout.write(`${JSON.stringify(payload)}\n`)
}

let input = {}
try {
  let raw = readFileSync(0, 'utf8')
  input = raw.trim() === '' ? {} : JSON.parse(raw)
} catch {
  respond()
  process.exit(0)
}

if (input.status !== 'completed') {
  respond()
  process.exit(0)
}

let result = spawnSync('pnpm', ['check'], { encoding: 'utf8' })
if (result.status === 0) {
  respond()
  process.exit(0)
}

let output = `${result.stdout ?? ''}${result.stderr ?? ''}`.trim()
let tail = output.split('\n').slice(-80).join('\n').slice(-4000)
respond(
  `pnpm check failed. Fix the failures and run pnpm check until it exits 0. CI requires this.\n\n${tail}`,
)
process.exit(0)
