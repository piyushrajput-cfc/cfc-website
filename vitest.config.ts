import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    // integration tests share one database and push its schema on init
    fileParallelism: false,
    setupFiles: ['./vitest.setup.ts'],
  },
  resolve: {
    alias: { '@': new URL('./src', import.meta.url).pathname },
  },
})
