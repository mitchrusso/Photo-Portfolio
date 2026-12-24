import { createHash } from 'node:crypto'
import { getPrismaClient } from '@/lib/db'
import { getPublishedWebsiteByCustomDomain, getPublishedWebsiteImageProtection, getPublishedWebsitePhotoNavigationPreference, getPublishedWebsitePhotoFileNamePreference } from '@/lib/website-publication'
import { getPublicPortfolioGallery } from '@/lib/portfolio-persistence'
import { OWNER } from '@/lib/edge-publication-contract.mjs'
import { createOwnerPublicationHandler } from '@/lib/edge-publication-service'
export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'
async function currentWebsite() {
  const website = await getPrismaClient().website.findFirst({
    where: {
      isPrimary: true, status: 'ACTIVE', disabledAt: null, deletedAt: null,
      publishedBody: { not: null }, customDomain: OWNER.domain, customDomainVerifiedAt: { not: null },
      workspace: { slug: OWNER.workspace, accessDisabledAt: null, deletionScheduledAt: null },
    },
    select: { id: true, workspaceId: true, publishedAt: true, updatedAt: true, subdomain: true },
  })
  // Bind to the exact original owner and website without committing raw internal identifiers.
  const fingerprint = (value: string) => createHash('sha256').update(value).digest('hex')
  if (!website || fingerprint(website.id) !== '345307cb791f64d20a17cf74818488587a86f0129e5d141f75b3482db65239be' || fingerprint(website.workspaceId) !== '3c34f43916b1cb9a5c29a6cccd5ba9e90725b364f4eca57a2f0af16b26820634') return null
  return website
}
export const GET = createOwnerPublicationHandler({
  enabled: () => process.env.PHOTOVIEW_EDGE_PUBLICATION_ENABLED === 'true',
  token: () => process.env.PHOTOVIEW_EDGE_PUBLICATION_TOKEN,
  currentWebsite,
  website: getPublishedWebsiteByCustomDomain,
  gallery: getPublicPortfolioGallery,
  hideNavigation: getPublishedWebsitePhotoNavigationPreference,
  hideFileNames: getPublishedWebsitePhotoFileNamePreference,
  imageProtection: getPublishedWebsiteImageProtection,
})
