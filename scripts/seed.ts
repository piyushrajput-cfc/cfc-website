import { getPayload } from 'payload'

import config from '@/payload.config'
import { seed } from '@/seed'

const payload = await getPayload({ config })
await seed(payload)
payload.logger.info('Seed complete')
await payload.destroy()
process.exit(0)
