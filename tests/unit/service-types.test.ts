import { describe, expect, test } from 'vitest'
import { LEGEND_GROUPS, SERVICE_TYPES, SERVICE_TYPES_BY_SLUG } from '@/lib/service-types'

describe('service types', () => {
  test('service pages filter to the right job types', () => {
    expect(SERVICE_TYPES_BY_SLUG).toEqual({
      renovation: ['renovation'],
      'home-inventory': ['home-set', 'infill', 'skirting-decks'],
      infrastructure: ['infrastructure', 'storm-response'],
    })
  })

  test('legend has five groups covering all six types once', () => {
    expect(LEGEND_GROUPS.map((g) => g.label)).toEqual([
      'Renovation',
      'Home set / infill',
      'Infrastructure',
      'Skirting and decks',
      'Storm response',
    ])
    expect(LEGEND_GROUPS.flatMap((g) => [...g.types]).sort()).toEqual([...SERVICE_TYPES].sort())
  })
})
