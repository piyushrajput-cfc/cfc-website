/** Throws unless the database named in `url` ends in `_test`. Runs before Payload initialises. */
export const assertTestDatabase = (url: string | undefined): void => {
  let name = ''
  try {
    name = url ? new URL(url).pathname.replace(/^\//, '') : ''
  } catch {
    name = ''
  }
  if (!name.endsWith('_test')) {
    throw new Error(
      `Refusing to run integration tests: DATABASE_URL must point at a database whose name ends in "_test" (got "${name || 'none'}"). Use pnpm test:int.`,
    )
  }
}
