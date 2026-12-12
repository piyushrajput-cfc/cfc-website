import 'dotenv/config'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

// Tests must never touch real services. `.env` may hold live Blob / Resend secrets, and the Payload
// config reads them when it is evaluated, so clear them before anything imports it.
delete process.env.BLOB_READ_WRITE_TOKEN
delete process.env.RESEND_API_KEY

// Each test file gets its own throwaway media folder, removed on exit. Sharing the dev `media/`
// folder (or a fixed one) makes Payload rename uploads whose file name is already taken.
if (!process.env.MEDIA_STATIC_DIR) {
  const dir = mkdtempSync(path.join(tmpdir(), 'cfc-website-test-media-'))
  process.env.MEDIA_STATIC_DIR = dir
  process.on('exit', () => rmSync(dir, { recursive: true, force: true }))
}
