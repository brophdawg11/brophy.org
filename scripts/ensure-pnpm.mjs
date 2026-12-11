const agent = process.env.npm_config_user_agent ?? ''

if (!agent.startsWith('pnpm/')) {
  console.error('This repo uses pnpm, not npm or yarn.')
  console.error('Install the pinned version, then install dependencies:')
  console.error('  npm install -g pnpm@10.33.4')
  console.error('  pnpm install')
  process.exit(1)
}
