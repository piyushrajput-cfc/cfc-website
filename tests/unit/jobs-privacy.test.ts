import { describe, expect, it } from 'vitest'

import config from '@/payload.config'

type AnyField = {
  name?: string
  type?: string
  fields?: AnyField[]
  tabs?: { fields?: AnyField[] }[]
  blocks?: { fields?: AnyField[] }[]
}

const FORBIDDEN = /street|address|addr/i

/** Collect the dotted path of every named field, descending through arrays, groups, rows, collapsibles, tabs and blocks. */
const collectPaths = (fields: AnyField[], prefix = ''): string[] => {
  const out: string[] = []
  for (const field of fields) {
    // Presentational wrappers (row, collapsible, unnamed tabs) have no name and add no path segment.
    const path = field.name ? (prefix ? `${prefix}.${field.name}` : field.name) : prefix
    if (field.name) out.push(path)
    if (field.fields) out.push(...collectPaths(field.fields, path))
    for (const tab of field.tabs ?? []) out.push(...collectPaths(tab.fields ?? [], path))
    for (const block of field.blocks ?? []) out.push(...collectPaths(block.fields ?? [], path))
  }
  return out
}

describe('resident privacy', () => {
  it('no collection or global has a street-address style field', async () => {
    const c = await config
    const offenders: string[] = []
    for (const col of c.collections) {
      for (const p of collectPaths(col.fields as AnyField[])) {
        if (FORBIDDEN.test(p)) offenders.push(`${col.slug}.${p}`)
      }
    }
    for (const g of c.globals ?? []) {
      for (const p of collectPaths(g.fields as AnyField[])) {
        // The only allowed address is CFC's own office.
        if (FORBIDDEN.test(p) && `${g.slug}.${p}` !== 'site-settings.address') offenders.push(`${g.slug}.${p}`)
      }
    }
    expect(offenders).toEqual([])
  })

  it('the walker reaches nested fields and the globals list is checked', async () => {
    const nested: AnyField[] = [
      { type: 'collapsible', fields: [{ name: 'a', type: 'array', fields: [{ type: 'row', fields: [{ name: 'streetLine', type: 'text' }] }] }] },
      { type: 'tabs', tabs: [{ fields: [{ name: 'g', type: 'group', fields: [{ name: 'homeAddress', type: 'text' }] }] }] },
    ]
    expect(collectPaths(nested).filter((p) => FORBIDDEN.test(p))).toEqual(['a.streetLine', 'g.homeAddress'])
    const c = await config
    expect(Array.isArray(c.globals)).toBe(true)
  })
})
