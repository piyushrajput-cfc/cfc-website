import type { Access, AccessArgs, FieldAccess } from 'payload'
import { describe, expect, test } from 'vitest'
import {
  anyone,
  isAdmin,
  isAdminOrEditor,
  isAdminOrFirstUser,
  isAdminOrFirstUserField,
  publishedOrLoggedIn,
} from '@/access/roles'

type TestUser = { role: 'admin' | 'editor' } | undefined
type TestPayload = { count: (args: { collection: string }) => Promise<{ totalDocs: number }> }

const argsFor = (user: TestUser, payload?: TestPayload) => ({ req: { user, payload } }) as unknown as AccessArgs
const fieldArgsFor = (user: TestUser, payload?: TestPayload) =>
  ({ req: { user, payload } }) as unknown as Parameters<FieldAccess>[0]
const payloadWithUsers = (totalDocs: number): TestPayload => ({
  count: async () => ({ totalDocs }),
})

const run = (access: Access, user: TestUser) => access(argsFor(user))

describe('role access', () => {
  test('isAdmin is true only for admins', async () => {
    expect(await run(isAdmin, undefined)).toBe(false)
    expect(await run(isAdmin, { role: 'editor' })).toBe(false)
    expect(await run(isAdmin, { role: 'admin' })).toBe(true)
  })

  test('isAdminOrEditor is true for any logged-in user', async () => {
    expect(await run(isAdminOrEditor, undefined)).toBe(false)
    expect(await run(isAdminOrEditor, { role: 'editor' })).toBe(true)
    expect(await run(isAdminOrEditor, { role: 'admin' })).toBe(true)
  })

  test('anyone is always true', async () => {
    expect(await run(anyone, undefined)).toBe(true)
    expect(await run(anyone, { role: 'editor' })).toBe(true)
    expect(await run(anyone, { role: 'admin' })).toBe(true)
  })

  test('publishedOrLoggedIn limits anonymous visitors to published documents', async () => {
    expect(await run(publishedOrLoggedIn, undefined)).toEqual({ _status: { equals: 'published' } })
    expect(await run(publishedOrLoggedIn, { role: 'editor' })).toBe(true)
    expect(await run(publishedOrLoggedIn, { role: 'admin' })).toBe(true)
  })
})

describe('first user bootstrap', () => {
  test('anonymous request is allowed only while no users exist', async () => {
    expect(await isAdminOrFirstUser(argsFor(undefined, payloadWithUsers(0)))).toBe(true)
    expect(await isAdminOrFirstUser(argsFor(undefined, payloadWithUsers(1)))).toBe(false)
  })

  test('admins are always allowed, editors never are once a user exists', async () => {
    expect(await isAdminOrFirstUser(argsFor({ role: 'admin' }, payloadWithUsers(3)))).toBe(true)
    expect(await isAdminOrFirstUser(argsFor({ role: 'editor' }, payloadWithUsers(3)))).toBe(false)
  })

  test('field-level version follows the same rule', async () => {
    expect(await isAdminOrFirstUserField(fieldArgsFor(undefined, payloadWithUsers(0)))).toBe(true)
    expect(await isAdminOrFirstUserField(fieldArgsFor(undefined, payloadWithUsers(2)))).toBe(false)
    expect(await isAdminOrFirstUserField(fieldArgsFor({ role: 'admin' }, payloadWithUsers(2)))).toBe(true)
    expect(await isAdminOrFirstUserField(fieldArgsFor({ role: 'editor' }, payloadWithUsers(2)))).toBe(false)
  })
})
