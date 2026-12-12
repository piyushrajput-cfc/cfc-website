import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

import { buildRedirects } from './src/redirects'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const nextConfig: NextConfig = {
  // Lets the e2e server run beside a developer's own `next dev` (which locks .next).
  distDir: process.env.NEXT_DIST_DIR || '.next',
  // Next otherwise answers `/x/` with its own 308 to `/x` before redirects()
  // runs. Skipping that hop lets the legacy table answer 301 on the first response.
  skipTrailingSlashRedirect: true,
  redirects: async () => buildRedirects(),
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
    ],
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
