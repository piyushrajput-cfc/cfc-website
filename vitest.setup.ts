import 'dotenv/config'
import { tmpdir } from 'node:os'
import path from 'node:path'

// Keep test uploads out of the dev `media/` folder: a shared folder makes Payload rename
// uploads whose file name already exists, which breaks lookups by file name.
process.env.MEDIA_STATIC_DIR ||= path.join(tmpdir(), 'cfc-website-test-media')
