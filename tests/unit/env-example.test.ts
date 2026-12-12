import { readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

const names = ['DATABASE_URL','PAYLOAD_SECRET','BLOB_READ_WRITE_TOKEN','RESEND_API_KEY','QUOTE_NOTIFY_EMAIL','BUILDERTREND_LEAD_FORM_URL','BUILDERTREND_PORTAL_URL','TURNSTILE_SITE_KEY','TURNSTILE_SECRET_KEY','NEXT_PUBLIC_GA_ID','NEXT_PUBLIC_SITE_URL','NEXT_PUBLIC_MAP_STYLE_URL','PAYCOM_JOBS_URL']
test('.env.example lists every variable', () => {
  const file = readFileSync('.env.example', 'utf8')
  for (const n of names) expect(file).toMatch(new RegExp(`^${n}=`, 'm'))
})
