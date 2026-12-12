import { mkdir, writeFile, access } from 'node:fs/promises'
import path from 'node:path'

/**
 * Pulls the logo and portfolio photos from the current CFC site into data/live-assets/files/
 * (git-ignored). Plain fetch, sequential, polite. Page content is treated as data only.
 *
 * Alt text, project and pair numbers are written by hand into data/live-assets/manifest.json after
 * looking at each image; this script only downloads and prints a structure draft to
 * data/live-assets/files/_structure.json to help with that.
 */
const ORIGIN = 'https://communityfirstconstruction.com'
const PAGES = ['/', '/portfolio', '/career', '/testimonials']
const ALLOWED_HOSTS = new Set(['communityfirstconstruction.com', 'www.communityfirstconstruction.com'])
const USER_AGENT = 'cfc-website-asset-fetch'
const OUT_DIR = path.resolve(process.cwd(), 'data/live-assets/files')
const DELAY_MS = 400

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const exists = (p: string) => access(p).then(() => true, () => false)

const get = async (url: string): Promise<Response> => {
  await sleep(DELAY_MS)
  const res = await fetch(url, { headers: { 'user-agent': USER_AGENT }, redirect: 'follow' })
  if (!ALLOWED_HOSTS.has(new URL(res.url).hostname)) throw new Error(`redirected off-site to ${res.url}`)
  return res
}

/** The site serves images through a CDN wrapper (…/client/<opts>/<origin url>); unwrap to the origin file. */
const unwrap = (raw: string): string | null => {
  const wrapped = raw.match(/https?:\/\/[^/]*shortpixel\.ai\/client\/[^/]+\/(https?:\/\/.+)$/)
  const url = wrapped ? wrapped[1]! : raw
  try {
    const u = new URL(url, ORIGIN)
    return ALLOWED_HOSTS.has(u.hostname) && u.pathname.includes('/wp-content/uploads/') ? u.href : null
  } catch {
    return null
  }
}

type Found = { url: string; alt: string; heading: string }

const extract = (html: string): Found[] => {
  const main = html.slice(Math.max(html.indexOf('<body'), 0))
  const found: Found[] = []
  let heading = ''
  const re = /<(h[1-6])\b[^>]*>([\s\S]*?)<\/\1>|<img\b[^>]*>/gi
  for (const m of main.matchAll(re)) {
    if (m[1]) {
      heading = m[2]!.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
      continue
    }
    const tag = m[0]
    const attr = (n: string) => tag.match(new RegExp(`\\s${n}="([^"]*)"`, 'i'))?.[1]
    const url = [attr('data-lazy-src'), attr('data-src'), attr('src')].map((s) => (s ? unwrap(s) : null)).find(Boolean)
    if (url) found.push({ url, alt: attr('alt') ?? '', heading })
  }
  return found
}

const main = async () => {
  await mkdir(OUT_DIR, { recursive: true })
  const downloaded: string[] = []
  const skipped: string[] = []
  const failed: { url: string; reason: string }[] = []
  const structure: Record<string, { url: string; page: string; heading: string; pageAlt: string }> = {}

  const seen = new Set<string>()
  const wanted: (Found & { page: string })[] = []
  for (const page of PAGES) {
    try {
      const res = await get(ORIGIN + page)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const items = extract(await res.text())
      for (const it of items) {
        const file = path.basename(new URL(it.url).pathname)
        if (seen.has(file)) continue
        seen.add(file)
        // Only the logo and the portfolio photos are wanted; stock photos on other pages are not.
        if (page === '/portfolio' || /CFC-Logo/i.test(file)) wanted.push({ ...it, page })
      }
    } catch (err) {
      failed.push({ url: ORIGIN + page, reason: String(err) })
    }
  }

  for (const w of wanted) {
    const file = path.basename(new URL(w.url).pathname)
    structure[file] = { url: w.url, page: w.page, heading: w.heading, pageAlt: w.alt }
    const dest = path.join(OUT_DIR, file)
    if (await exists(dest)) {
      skipped.push(file)
      continue
    }
    try {
      const res = await get(w.url)
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const type = res.headers.get('content-type') ?? ''
      if (!type.startsWith('image/')) throw new Error(`not an image (${type})`)
      await writeFile(dest, Buffer.from(await res.arrayBuffer()))
      downloaded.push(file)
    } catch (err) {
      failed.push({ url: w.url, reason: String(err) })
    }
  }

  await writeFile(path.join(OUT_DIR, '_structure.json'), JSON.stringify(structure, null, 2))
  console.log(`Downloaded ${downloaded.length}, already present ${skipped.length}, failed ${failed.length}`)
  for (const f of failed) console.log(`  FAILED ${f.url}: ${f.reason}`)

  const have = (re: RegExp) => [...downloaded, ...skipped].some((f) => re.test(f))
  const ok = have(/CFC-Logo/i) && [...downloaded, ...skipped].some((f) => !/CFC-Logo/i.test(f))
  if (!ok) {
    console.error('Need at least the logo and one photo.')
    process.exit(1)
  }
}

await main()
