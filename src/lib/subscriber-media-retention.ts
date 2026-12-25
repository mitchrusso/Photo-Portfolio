import { getPrismaClient } from "@/lib/db"
import { isInternalSubscriberEmail } from "@/lib/internal-subscriber"
import { uniqueManagedPhotoReferences } from "@/lib/photo-storage"
import { SUBSCRIBER_RETENTION_DAYS } from "@/lib/subscriber-retention-policy"

function mediaBytes(photo: { bytes: bigint; displayBytes: bigint; thumbnailBytes: bigint }) {
  return photo.bytes + photo.displayBytes + photo.thumbnailBytes
}

function retentionCutoff(now: Date) {
  return new Date(now.getTime() - SUBSCRIBER_RETENTION_DAYS * 24 * 60 * 60 * 1000)
}

async function removeWorkspaceMedia(workspaceId: string) {
  const prisma = getPrismaClient()
  const [photos, archiveAssets, galleries, contentPosts, gearItems, testimonials] = await Promise.all([
    prisma.photo.findMany({
      select: {
        bytes: true,
        displayBytes: true,
        displayUrl: true,
        downloadUrl: true,
        galleryId: true,
        id: true,
        originalUrl: true,
        sourceUrl: true,
        thumbnailBytes: true,
        thumbnailUrl: true,
      },
      where: { workspaceId },
    }),
    prisma.archiveAsset.findMany({
      select: { id: true, primaryReference: true, sizeBytes: true },
      where: { workspaceId },
    }),
    prisma.gallery.findMany({
      select: { coverImageUrl: true, id: true, watermarkImageUrl: true },
      where: { workspaceId },
    }),
    prisma.contentPost.findMany({ select: { heroImageUrl: true, id: true }, where: { workspaceId } }),
    prisma.gearItem.findMany({ select: { id: true, imageUrl: true }, where: { workspaceId } }),
    prisma.testimonial.findMany({ select: { headshotUrl: true, id: true }, where: { workspaceId } }),
  ])

  const references = uniqueManagedPhotoReferences([
    ...photos.flatMap((photo) => [
      photo.originalUrl,
      photo.displayUrl,
      photo.thumbnailUrl,
      photo.downloadUrl,
      photo.sourceUrl,
    ]),
    ...archiveAssets.map((asset) => asset.primaryReference),
    ...galleries.flatMap((gallery) => [gallery.coverImageUrl, gallery.watermarkImageUrl]),
    ...contentPosts.map((post) => post.heroImageUrl),
    ...gearItems.map((item) => item.imageUrl),
    ...testimonials.map((testimonial) => testimonial.headshotUrl),
  ])
  const deletedBytes = photos.reduce((sum, photo) => sum + mediaBytes(photo), BigInt(0))
    + archiveAssets.reduce((sum, asset) => sum + asset.sizeBytes, BigInt(0))

  if (references.length === 0 && photos.length === 0 && archiveAssets.length === 0 && testimonials.length === 0) {
    return { archives: 0, bytes: BigInt(0), photos: 0, queued: 0, testimonials: 0 }
  }

  const [otherPhotos, otherArchives, otherGalleries, otherContent, otherGear, otherTestimonials, marketingArticles, socialDeliveries, existingJobs] = await Promise.all([
    prisma.photo.findMany({
      select: { displayUrl: true, downloadUrl: true, originalUrl: true, sourceUrl: true, thumbnailUrl: true },
      where: {
        workspaceId: { not: workspaceId },
        OR: [
          { displayUrl: { in: references } },
          { downloadUrl: { in: references } },
          { originalUrl: { in: references } },
          { sourceUrl: { in: references } },
          { thumbnailUrl: { in: references } },
        ],
      },
    }),
    prisma.archiveAsset.findMany({
      select: { primaryReference: true },
      where: { primaryReference: { in: references }, workspaceId: { not: workspaceId } },
    }),
    prisma.gallery.findMany({
      select: { coverImageUrl: true, watermarkImageUrl: true },
      where: {
        workspaceId: { not: workspaceId },
        OR: [{ coverImageUrl: { in: references } }, { watermarkImageUrl: { in: references } }],
      },
    }),
    prisma.contentPost.findMany({
      select: { heroImageUrl: true },
      where: { heroImageUrl: { in: references }, workspaceId: { not: workspaceId } },
    }),
    prisma.gearItem.findMany({
      select: { imageUrl: true },
      where: { imageUrl: { in: references }, workspaceId: { not: workspaceId } },
    }),
    prisma.testimonial.findMany({
      select: { headshotUrl: true },
      where: { headshotUrl: { in: references }, workspaceId: { not: workspaceId } },
    }),
    prisma.marketingArticle.findMany({ select: { heroImageUrl: true }, where: { heroImageUrl: { in: references } } }),
    prisma.socialDelivery.findMany({
      select: { imageUrl: true },
      where: { imageUrl: { in: references }, workspaceId: { not: workspaceId } },
    }),
    prisma.storageDeletionJob.findMany({ select: { reference: true }, where: { reference: { in: references } } }),
  ])

  const shared = new Set(uniqueManagedPhotoReferences([
    ...otherPhotos.flatMap((photo) => [
      photo.originalUrl,
      photo.displayUrl,
      photo.thumbnailUrl,
      photo.downloadUrl,
      photo.sourceUrl,
    ]),
    ...otherArchives.map((asset) => asset.primaryReference),
    ...otherGalleries.flatMap((gallery) => [gallery.coverImageUrl, gallery.watermarkImageUrl]),
    ...otherContent.map((post) => post.heroImageUrl),
    ...otherGear.map((item) => item.imageUrl),
    ...otherTestimonials.map((testimonial) => testimonial.headshotUrl),
    ...marketingArticles.map((article) => article.heroImageUrl),
    ...socialDeliveries.map((delivery) => delivery.imageUrl),
  ]))
  const alreadyQueued = new Set(existingJobs.map((job) => job.reference))
  const queue = references.filter((reference) => !shared.has(reference) && !alreadyQueued.has(reference))

  await prisma.$transaction(async (tx) => {
    if (queue.length > 0) {
      await tx.storageDeletionJob.createMany({
        data: queue.map((reference) => ({ reference, workspaceId })),
      })
    }

    await tx.photo.deleteMany({ where: { workspaceId } })
    await tx.archiveAsset.deleteMany({ where: { workspaceId } })
    await tx.gallery.updateMany({
      data: { coverImageUrl: null, storageUsedBytes: BigInt(0), watermarkImageUrl: null },
      where: { workspaceId },
    })
    await tx.contentPost.updateMany({ data: { heroImageUrl: null }, where: { workspaceId } })
    await tx.gearItem.updateMany({ data: { imageUrl: null }, where: { workspaceId } })
    await tx.testimonial.deleteMany({ where: { workspaceId } })
    await tx.workspace.update({ data: { storageUsedBytes: BigInt(0) }, where: { id: workspaceId } })
    if (deletedBytes > BigInt(0)) {
      await tx.storageUsageEvent.create({
        data: { bytesDelta: -deletedBytes, type: "FILE_DELETED", workspaceId },
      })
    }
  }, { isolationLevel: "Serializable", timeout: 120_000 })

  return { archives: archiveAssets.length, bytes: deletedBytes, photos: photos.length, queued: queue.length, testimonials: testimonials.length }
}

export async function processExpiredSubscriberMediaDeletions({
  limit = 10,
  now = new Date(),
}: {
  limit?: number
  now?: Date
} = {}) {
  if (!process.env.DATABASE_URL) return { archives: 0, bytes: 0, photos: 0, processed: 0, queued: 0, testimonials: 0 }

  const prisma = getPrismaClient()
  const cutoff = retentionCutoff(now)
  const candidates = await prisma.workspace.findMany({
    orderBy: { updatedAt: "asc" },
    select: {
      id: true,
      members: {
        select: { user: { select: { email: true } } },
        where: { role: "OWNER" },
      },
    },
    take: Math.max(1, Math.min(limit, 50)),
    where: {
      AND: [
        {
          OR: [
            { accessDisabledAt: { lte: cutoff } },
            { subscription: { currentPeriodEnd: { lte: cutoff }, status: "CANCELED" } },
            { subscription: { currentPeriodEnd: null, status: "CANCELED", trialEndsAt: { lte: cutoff } } },
            { subscription: { status: "TRIALING", trialEndsAt: { lte: cutoff } } },
          ],
        },
        {
          OR: [
            { content: { some: { heroImageUrl: { not: null } } } },
            { archiveAssets: { some: {} } },
            { galleries: { some: { OR: [
              { coverImageUrl: { not: null } },
              { photos: { some: {} } },
              { watermarkImageUrl: { not: null } },
            ] } } },
            { gearItems: { some: { imageUrl: { not: null } } } },
            { testimonials: { some: {} } },
          ],
        },
      ],
    },
  })

  let bytes = BigInt(0)
  let archives = 0
  let photos = 0
  let processed = 0
  let queued = 0
  let testimonials = 0

  for (const workspace of candidates) {
    if (workspace.members.some(({ user }) => isInternalSubscriberEmail(user.email))) continue
    const result = await removeWorkspaceMedia(workspace.id)
    archives += result.archives
    bytes += result.bytes
    photos += result.photos
    queued += result.queued
    testimonials += result.testimonials
    processed += 1
  }

  return { archives, bytes: Number(bytes), photos, processed, queued, testimonials }
}
