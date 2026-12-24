import { timingSafeEqual } from 'node:crypto'
import { OWNER, routes, validPublication } from './edge-publication-contract.mjs'
import type { getPublishedWebsiteByCustomDomain, getPublishedWebsiteImageProtection, getPublishedWebsitePhotoNavigationPreference, getPublishedWebsitePhotoFileNamePreference } from './website-publication'
import type { getPublicPortfolioGallery } from './portfolio-persistence'
type Dependencies = {
  enabled: () => boolean
  token: () => string | undefined
  currentWebsite: () => Promise<{publishedAt: Date | null; updatedAt: Date; subdomain: string | null} | null>
  website: typeof getPublishedWebsiteByCustomDomain
  gallery: typeof getPublicPortfolioGallery
  hideNavigation: typeof getPublishedWebsitePhotoNavigationPreference
  hideFileNames: typeof getPublishedWebsitePhotoFileNamePreference
  imageProtection: typeof getPublishedWebsiteImageProtection
}
const noStore = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow', 'X-Content-Type-Options': 'nosniff' }
const respond = (body: unknown, status = 200) => Response.json(body, { status, headers: noStore })
const missing = () => respond({ error: 'Not found' }, 404)
function authorized(request: Request, enabled: boolean, secret: string | undefined) {
  if (!enabled || !secret || secret.length < 32) return false
  const observed = Buffer.from(request.headers.get('authorization') ?? '')
  const expected = Buffer.from(`Bearer ${secret}`)
  return observed.length === expected.length && timingSafeEqual(observed, expected)
}
function publicGallery<T extends { revenue: string; socialSchedule?: unknown; galleryPresentationPrevious?: unknown; password?: unknown }>(gallery: T) {
  // Omit management-only fields that the public renderer does not need.
  const { socialSchedule, galleryPresentationPrevious, password, ...rest } = gallery
  void socialSchedule; void galleryPresentationPrevious; void password
  return { ...rest, revenue: '$0' }
}
export function createOwnerPublicationHandler(deps: Dependencies) {
 return async function GET(request: Request) {
  if (!authorized(request, deps.enabled(), deps.token())) return missing()
  const query = new URL(request.url).searchParams
  if ([...query.keys()].length !== 1 || query.getAll('route').length !== 1) return missing()
  const route = query.get('route') ?? ''
  if (!routes.has(route)) return missing()
  try {
    const before = await deps.currentWebsite()
    if (!before?.publishedAt || before.subdomain !== 'mitchrusso') return missing()
    const base = { schema: 1, workspace: OWNER.workspace, domain: OWNER.domain, website: OWNER.website, route, publishedAt: before.publishedAt.toISOString() }
    let publication: unknown
    if (route === '/') {
      const website = await deps.website(OWNER.domain)
      if (!website || website.canonicalDomain !== OWNER.domain || website.publishedAt?.getTime() !== before.publishedAt.getTime()) return missing()
      const settings = { ...website.settings }
      if (settings.tripSecureShareUrls && Object.keys(settings.tripSecureShareUrls as object).length) return respond({ error: 'Publication requires origin-rendered secure share links' }, 409)
      delete settings.tripSecureShareUrls
      delete settings.lightroomImport
      // The existing renderer tests contactEmail for truthiness; actual routing remains in the origin contact service.
      settings.contactEmail = settings.contactEmail ? 'contact-enabled@invalid.example' : ''
      publication = { ...base, kind: 'home', publicUrl: `https://${OWNER.domain}`, settings, galleries: website.galleries.map(publicGallery) }
    } else {
      const slug = route.split('/').at(-1)!
      const gallery = await deps.gallery(slug, OWNER.workspace, { includeProtectedGroup: false })
      if (!gallery || gallery.privacy !== 'Public' || gallery.parentGalleryProtection || gallery.workspaceSlug !== OWNER.workspace) return missing()
      const [hidePhotoNavigationButtons, hidePhotoFileNames, preventImageRightClick] = await Promise.all([
        deps.hideNavigation(OWNER.workspace), deps.hideFileNames(OWNER.workspace), deps.imageProtection(OWNER.workspace),
      ])
      publication = { ...base, kind: 'gallery', gallery: publicGallery(gallery), gridHref: `/portfolio/${OWNER.workspace}`, hidePhotoNavigationButtons, hidePhotoFileNames, preventImageRightClick }
    }
    const after = await deps.currentWebsite()
    if (!after || after.updatedAt.getTime() !== before.updatedAt.getTime() || after.publishedAt?.getTime() !== before.publishedAt.getTime()) return respond({ error: 'Publication changed during request' }, 409)
    // Serialize exactly once; undefined in the typed React props is omitted as in the public page.
    const serialized = JSON.stringify(publication)
    if (serialized.length > 1_500_000 || !validPublication(JSON.parse(serialized), route)) return respond({ error: 'Publication is not eligible for edge rendering' }, 409)
    return new Response(serialized, { status: 200, headers: { ...noStore, 'Content-Type': 'application/json; charset=utf-8' } })
  } catch {
    return respond({ error: 'Publication service unavailable' }, 503)
  }
}

}
