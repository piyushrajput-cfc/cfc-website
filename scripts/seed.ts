import { getPayload } from 'payload'

import config from '@/payload.config'
import { seed } from '@/seed'

// Default: create missing documents, leave existing ones alone.
// `pnpm seed -- --overwrite` (or SEED_OVERWRITE=1) rewrites seeded documents and the global.
// Optional env: SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD create a first admin when no user exists.
const overwrite = process.argv.includes('--overwrite') || process.env.SEED_OVERWRITE === '1'

const payload = await getPayload({ config })
let exitCode = 0
try {
  const summary = await seed(payload, { overwrite })
  payload.logger.info(`Seed complete (mode: ${overwrite ? 'overwrite' : 'create-missing'})`)
  for (const [name, c] of Object.entries(summary)) {
    payload.logger.info(`  ${name}: created ${c.created}, skipped ${c.skipped}, overwritten ${c.overwritten}`)
  }
} catch (error) {
  exitCode = 1
  payload.logger.error({ err: error }, 'Seed failed')
} finally {
  await payload.destroy()
}
process.exit(exitCode)
