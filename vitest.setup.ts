import 'dotenv/config'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

// Each test file gets its own throwaway media folder, removed on exit. Sharing the dev `media/`
// folder (or a fixed one) makes Payload rename uploads whose file name is already taken.
if (!process.env.MEDIA_STATIC_DIR) {
  const dir = mkdtempSync(path.join(tmpdir(), 'cfc-website-test-media-'))
  process.env.MEDIA_STATIC_DIR = dir
  process.on('exit', () => rmSync(dir, { recursive: true, force: true }))
}
