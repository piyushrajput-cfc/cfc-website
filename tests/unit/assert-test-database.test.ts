import { describe, expect, it } from 'vitest'

import { assertTestDatabase } from '../int/assert-test-database'

describe('assertTestDatabase', () => {
  it('rejects the dev database', () => {
    expect(() => assertTestDatabase('postgres://localhost:5432/cfc_website')).toThrow()
  })
  it('rejects undefined', () => {
    expect(() => assertTestDatabase(undefined)).toThrow()
  })
  it('rejects garbage', () => {
    expect(() => assertTestDatabase('not a url')).toThrow()
  })
  it('accepts a _test database', () => {
    expect(() => assertTestDatabase('postgres://localhost:5432/cfc_website_test')).not.toThrow()
  })
  it('accepts a _test database with a query string', () => {
    expect(() => assertTestDatabase('postgres://u:p@localhost:5432/cfc_website_test?sslmode=x')).not.toThrow()
  })
})
