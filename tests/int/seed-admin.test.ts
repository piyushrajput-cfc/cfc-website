import type { Payload } from 'payload'
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { seed } from '@/seed'

import { closeTestPayload, getTestPayload, resetCollections } from './helpers'

const SLUGS = ['services', 'case-studies', 'testimonials', 'team', 'roles', 'articles', 'jobs', 'users'] as const

describe('seed bootstrap admin', () => {
  let payload: Payload
  const saved = { email: process.env.SEED_ADMIN_EMAIL, password: process.env.SEED_ADMIN_PASSWORD }
  const users = async () => (await payload.find({ collection: 'users', depth: 0, overrideAccess: true })).docs

  beforeAll(async () => {
    payload = await getTestPayload()
  })
  beforeEach(async () => {
    await resetCollections(payload, [...SLUGS])
  })
  afterEach(() => {
    for (const [k, v] of [['SEED_ADMIN_EMAIL', saved.email], ['SEED_ADMIN_PASSWORD', saved.password]] as const) {
      if (v === undefined) delete process.env[k]
      else process.env[k] = v
    }
  })
  afterAll(async () => {
    await resetCollections(payload, [...SLUGS])
    await closeTestPayload()
  })

  it('creates exactly one admin on an empty database, and none on a second run', async () => {
    process.env.SEED_ADMIN_EMAIL = 'seed-admin@example.test'
    process.env.SEED_ADMIN_PASSWORD = 'seed-test-pass-1'
    await seed(payload)
    const first = await users()
    expect(first).toHaveLength(1)
    expect(first[0]!.role).toBe('admin')
    expect(first[0]!.email).toBe('seed-admin@example.test')

    await seed(payload)
    expect(await users()).toHaveLength(1)
  })

  it('creates the admin even when a later seed step throws', async () => {
    process.env.SEED_ADMIN_EMAIL = 'seed-admin@example.test'
    process.env.SEED_ADMIN_PASSWORD = 'seed-test-pass-1'
    const broken = new Proxy(payload, {
      get(target, prop) {
        if (prop === 'findGlobal') return () => Promise.reject(new Error('boom'))
        const value = Reflect.get(target, prop, target)
        return typeof value === 'function' ? value.bind(target) : value
      },
    })
    await expect(seed(broken)).rejects.toThrow('boom')
    const created = await users()
    expect(created).toHaveLength(1)
    expect(created[0]!.role).toBe('admin')
  })

  it('creates no user when the variables are unset', async () => {
    delete process.env.SEED_ADMIN_EMAIL
    delete process.env.SEED_ADMIN_PASSWORD
    await seed(payload)
    expect(await users()).toHaveLength(0)
  })
})
