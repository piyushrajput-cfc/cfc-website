export const SERVICE_TYPES = [
  'renovation',
  'home-set',
  'infill',
  'infrastructure',
  'skirting-decks',
  'storm-response',
] as const
export type ServiceType = (typeof SERVICE_TYPES)[number]

export const SERVICE_SLUGS = ['renovation', 'home-inventory', 'infrastructure'] as const
export type ServiceSlug = (typeof SERVICE_SLUGS)[number]

export const SERVICE_TYPES_BY_SLUG: Record<ServiceSlug, readonly ServiceType[]> = {
  renovation: ['renovation'],
  'home-inventory': ['home-set', 'infill', 'skirting-decks'],
  infrastructure: ['infrastructure', 'storm-response'],
}

export const LEGEND_GROUPS: readonly {
  key: string
  label: string
  types: readonly ServiceType[]
}[] = [
  { key: 'renovation', label: 'Renovation', types: ['renovation'] },
  { key: 'home-set-infill', label: 'Home set / infill', types: ['home-set', 'infill'] },
  { key: 'infrastructure', label: 'Infrastructure', types: ['infrastructure'] },
  { key: 'skirting-decks', label: 'Skirting and decks', types: ['skirting-decks'] },
  { key: 'storm-response', label: 'Storm response', types: ['storm-response'] },
]
