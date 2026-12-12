/** Pure checks shared by the asset script, the seed and their tests. */

const GENERIC = new Set(['before', 'after'])

/** Alt text is usable when it is a real description: not empty, not "Before"/"After", not a file name, 15+ characters. */
export const isUsableAlt = (alt: unknown, file: string): boolean => {
  if (typeof alt !== 'string') return false
  const text = alt.trim()
  if (text.length < 15) return false
  if (GENERIC.has(text.toLowerCase())) return false
  if (text === file || /^\S+\.(jpe?g|png|webp|gif|avif)$/i.test(text)) return false
  return true
}

export type CrossCheck = {
  /** Manifest entries whose file is not on disk. */
  missing: string[]
  /** Image files on disk that the manifest does not list. */
  unlisted: string[]
  /** True when a logo and at least one portfolio photo from the manifest are on disk. */
  ok: boolean
}

export const crossCheck = (
  manifest: { file: string; kind: string }[],
  filesOnDisk: string[],
): CrossCheck => {
  const disk = new Set(filesOnDisk)
  const listed = new Set(manifest.map((m) => m.file))
  const present = (kind: string) => manifest.some((m) => m.kind === kind && disk.has(m.file))
  return {
    missing: manifest.filter((m) => !disk.has(m.file)).map((m) => m.file),
    unlisted: filesOnDisk.filter((f) => !f.startsWith('_') && !listed.has(f)),
    ok: present('logo') && present('portfolio'),
  }
}
