// Old site URLs -> new URLs. Order matters only for readability: every source
// is an exact path match, so '/home-renovation-services' never catches its
// children and '/news' never catches '/newsletter'.
export const LEGACY_REDIRECTS: readonly [from: string, to: string][] = [
  ['/home-renovation-services/infrastructure', '/services/infrastructure'],
  ['/home-renovation-services/home-inventory', '/services/home-inventory'],
  ['/home-renovation-services', '/services'],
  ['/portfolio', '/projects'],
  ['/testimonials', '/reviews'],
  ['/career', '/careers'],
  ['/news', '/insights'],
]

// Next's `permanent: true` answers 308, so use statusCode 301 explicitly.
// Both the bare and the trailing-slash form get a source: with
// `skipTrailingSlashRedirect` on (see next.config.ts) Next no longer rewrites
// `/x/` to `/x` before these rules run, so `/x/` needs its own entry to get a
// 301 on the first response. Next carries the query string across redirects.
export function buildRedirects(): { source: string; destination: string; statusCode: 301 }[] {
  return LEGACY_REDIRECTS.flatMap(([from, to]) => [
    { source: from, destination: to, statusCode: 301 as const },
    { source: `${from}/`, destination: to, statusCode: 301 as const },
  ])
}
