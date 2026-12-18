import { NextResponse } from "next/server"
import { timingSafeEqual } from "node:crypto"
import sharp from "sharp"
import { getPrismaClient } from "@/lib/db"
import {
  assertPhotoStorageConfigured,
  createDirectPhotoUpload,
  deleteManagedPhotoObject,
  getPhotoObjectBytes,
  getPhotoObjectMetadata,
  resolveR2ObjectReference,
  uniqueManagedPhotoReferences,
  uploadPhotoObject,
} from "@/lib/photo-storage"
import { TECHNICAL_UPLOAD_SAFETY_BYTES } from "@/lib/plans"
import { verifyCurrentImportToken } from "@/lib/import-token"
import { checkRequestRateLimit, requestClientKey } from "@/lib/request-rate-limit"
import { getWorkspaceEntitlement } from "@/lib/subscription-entitlements"
import { subscriptionWriteBlockResponse } from "@/lib/subscription-api"
import { activationEventTypes, recordActivationEvent } from "@/lib/activation-analytics"
import { extractEmbeddedPhotoCaption, resolveImportedCaption } from "@/lib/photo-caption-metadata"
import { processStorageDeletionJobs } from "@/lib/storage-deletion"
import { getNewPortfolioPresentationSettings } from "@/lib/portfolio-groups"
import {
  isLightroomManagedMetadata,
  selectUniqueLightroomRecoveryCandidate,
} from "@/lib/lightroom-publish-recovery"
import {
  generateImportedPhotoVariants,
  type ImportedPhotoVariants,
} from "@/lib/imported-photo-variants"

const ALLOWED_CONTENT_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
  "image/tiff",
])
export const LIGHTROOM_IMPORT_MAX_BYTES = 50 * 1024 ** 2

export type ImportSource = "bridge" | "desktop" | "lightroom" | "smugmug"

type DirectPhotoImportRequest = {
  caption?: string
  captureTime?: string
  clientName?: string
  destinationMode?: string
  fileName?: string
  fileSize?: number
  fileType?: string
  galleryName?: string
  gallerySlug?: string
  makePublic?: boolean
  photoTitle?: string
  publishedPhotoId?: string
  reference?: string
}

function importedPhotoStorageBytes(photo: { bytes: bigint; displayBytes: bigint; thumbnailBytes: bigint }) {
  return Number(photo.bytes + photo.displayBytes + photo.thumbnailBytes)
}

function isLightroomManagedPhoto(metadata: unknown) {
  return isLightroomManagedMetadata(metadata)
}

async function findLightroomPublishedPhoto(workspaceId: string, photoId: string | undefined) {
  if (!photoId?.trim()) return null
  const photo = await getPrismaClient().photo.findFirst({
    select: {
      bytes: true,
      displayBytes: true,
      displayUrl: true,
      downloadUrl: true,
      galleryId: true,
      id: true,
      metadata: true,
      originalUrl: true,
      sourceUrl: true,
      thumbnailBytes: true,
      thumbnailUrl: true,
    },
    where: { id: photoId.trim(), workspaceId },
  })
  return photo && isLightroomManagedPhoto(photo.metadata) ? photo : null
}

async function findLightroomReplacementPhoto(workspaceId: string, body: DirectPhotoImportRequest) {
  const direct = await findLightroomPublishedPhoto(workspaceId, body.publishedPhotoId)
  if (direct || !body.publishedPhotoId?.trim() || body.destinationMode !== "existing") return direct

  const rawFileName = cleanText(body.fileName, "")
  const rawGallerySlug = cleanText(body.gallerySlug, "")
  if (!rawFileName || !rawGallerySlug) return null
  const fileName = sanitizeFileName(rawFileName)
  const gallerySlug = slugify(rawGallerySlug)
  const gallery = await getPrismaClient().gallery.findUnique({
    select: { id: true },
    where: { workspaceId_slug: { slug: gallerySlug, workspaceId } },
  })
  if (!gallery) return null

  const candidates = await getPrismaClient().photo.findMany({
    select: {
      bytes: true,
      displayBytes: true,
      displayUrl: true,
      downloadUrl: true,
      galleryId: true,
      id: true,
      metadata: true,
      originalUrl: true,
      sourceUrl: true,
      thumbnailBytes: true,
      thumbnailUrl: true,
    },
    where: { fileName, galleryId: gallery.id, workspaceId },
  })
  return selectUniqueLightroomRecoveryCandidate(candidates)
}

export async function listImportPortfolios(request: Request): Promise<NextResponse> {
  const credential = await validateImportKey(request)
  if (credential instanceof NextResponse) return credential

  const limit = await checkRequestRateLimit(`portfolio-list:${credential.workspaceId}:${requestClientKey(request)}`, 30, 60 * 1000)
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Portfolio refresh limit reached. Please retry shortly." },
      { headers: { "Retry-After": String(limit.retryAfterSeconds) }, status: 429 },
    )
  }

  const prisma = getPrismaClient()
  const portfolios = await prisma.gallery.findMany({
    orderBy: [{ updatedAt: "desc" }, { name: "asc" }],
    select: { name: true, slug: true },
    where: { workspaceId: credential.workspaceId },
  })

  return NextResponse.json({ portfolios })
}

export async function handlePhotoImport(request: Request, source: ImportSource): Promise<NextResponse> {
  const credential = await validateImportKey(request)

  if (credential instanceof NextResponse) {
    return credential
  }

  const entitlement = await getWorkspaceEntitlement(credential.workspaceId)
  if (entitlement.mode !== "write") return subscriptionWriteBlockResponse(entitlement)

  const limit = await checkRequestRateLimit(`photo-import:${credential.workspaceId}:${requestClientKey(request)}`, 60, 60 * 1000)
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Import rate limit reached. Please retry shortly." },
      { headers: { "Retry-After": String(limit.retryAfterSeconds) }, status: 429 },
    )
  }

  try {
    assertPhotoStorageConfigured()
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Photo storage is not configured.",
      },
      { status: 500 },
    )
  }

  const formData = await request.formData()
  const file = formData.get("file")

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "A rendered photo file is required." }, { status: 400 })
  }

  if (!ALLOWED_CONTENT_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: `Unsupported image type: ${file.type || "unknown"}` },
      { status: 415 },
    )
  }

  if (file.size > TECHNICAL_UPLOAD_SAFETY_BYTES) {
    return NextResponse.json(
      { error: "This rendered file is too large for the current import method." },
      { status: 413 },
    )
  }

  if (entitlement.storageUsedBytes + file.size > entitlement.storageLimitBytes) {
    return NextResponse.json(
      { error: "This import would exceed the account storage allowance. Upgrade storage before importing." },
      { status: 413 },
    )
  }

  const destinationMode = getFormValue(formData, "destinationMode", "new") === "existing" ? "existing" : "new"
  const galleryName = getFormValue(formData, "galleryName", source === "lightroom" ? "Lightroom Portfolio" : "Desktop Uploads")
  const requestedGallerySlug = getFormValue(formData, "gallerySlug", galleryName)
  const gallerySlug = slugify(requestedGallerySlug)
  const clientName = getFormValue(formData, "clientName", "")
  const makePublic = getFormValue(formData, "makePublic", "false") === "true"
  const originalFileName = getFormValue(formData, "originalFileName", file.name)
  const safeFileName = sanitizeFileName(originalFileName || file.name || "photo-import.jpg")
  const pathname = `imports/${credential.workspaceId}/${source}/${gallerySlug}/${Date.now()}-${safeFileName}`

  let storedPhoto: Awaited<ReturnType<typeof uploadPhotoObject>> | null = null
  let storedVariants: ImportedPhotoVariants | null = null

  try {
    const fileBytes = new Uint8Array(await file.arrayBuffer())
    const imageMetadata = await validateImportedImage(fileBytes, file.type)
    const caption = resolveImportedCaption(getFormValue(formData, "caption", ""), imageMetadata.caption, source)
    storedPhoto = await uploadPhotoObject({
      pathname,
      body: fileBytes,
      contentType: file.type,
      addRandomSuffix: true,
      cacheControlMaxAge: 60 * 60 * 24 * 30,
    })
    storedVariants = await generateImportedPhotoVariants({
      originalPathname: storedPhoto.pathname,
      photoBytes: fileBytes,
    })
    const persisted = await persistImportedPhoto({
      caption,
      captureTime: getFormValue(formData, "captureTime", ""),
      clientName,
      destinationMode,
      displayBytes: storedVariants.display.size,
      displayUrl: storedVariants.display.url,
      fileName: safeFileName,
      galleryLimit: entitlement.galleryLimit,
      galleryName,
      gallerySlug,
      height: imageMetadata.height,
      makePublic,
      photoTitle: getFormValue(formData, "photoTitle", ""),
      size: storedPhoto.size,
      source,
      storageLimitBytes: entitlement.storageLimitBytes,
      storedUrl: storedPhoto.url,
      thumbnailBytes: storedVariants.thumbnail.size,
      thumbnailUrl: storedVariants.thumbnail.url,
      width: imageMetadata.width,
      workspaceId: credential.workspaceId,
    })

    const payload = {
      ok: true,
      source,
      gallery: {
        name: persisted.galleryName,
        slug: gallerySlug,
        clientName,
        public: makePublic,
      },
      photo: {
        id: persisted.photoId,
        url: persisted.deliveryUrl,
        originalUrl: storedPhoto.url,
        downloadUrl: storedPhoto.downloadUrl,
        pathname: storedPhoto.pathname,
        provider: storedPhoto.provider,
        fileName: safeFileName,
        bytes: storedPhoto.size,
        contentType: file.type,
        title: getFormValue(formData, "photoTitle", ""),
        caption,
        captureTime: getFormValue(formData, "captureTime", ""),
      },
    }

    console.info("Photo import completed", {
      bytes: storedPhoto.size,
      gallerySlug,
      photoId: persisted.photoId,
      source,
      workspaceId: credential.workspaceId,
    })

    await recordActivationEvent({
      eventType: activationEventTypes.photoImported,
      metadata: {
        gallerySlug,
        makePublic,
        source,
      },
      path: `/api/import/${source}`,
      workspaceId: credential.workspaceId,
    })

    return NextResponse.json(payload)
  } catch (error) {
    const references = [
      storedPhoto?.url,
      storedVariants?.display.url,
      storedVariants?.thumbnail.url,
    ].filter((reference): reference is string => Boolean(reference))
    await Promise.allSettled(references.map((reference) => deleteManagedPhotoObject(reference)))
    const message = error instanceof Error ? error.message : "Photo import failed"
    return NextResponse.json({ error: message }, { status: 400 })
  }
}

async function directImportAccess(request: Request, rateLimitAction: string, sourceLabel = "Lightroom") {
  const credential = await validateImportKey(request)
  if (credential instanceof NextResponse) return credential
  const entitlement = await getWorkspaceEntitlement(credential.workspaceId)
  if (entitlement.mode !== "write") return subscriptionWriteBlockResponse(entitlement)
  const limit = await checkRequestRateLimit(
    `${rateLimitAction}:${credential.workspaceId}:${requestClientKey(request)}`,
    120,
    60 * 1000,
  )
  if (!limit.allowed) {
    return NextResponse.json(
      { error: `${sourceLabel} import rate limit reached. Please retry shortly.` },
      { headers: { "Retry-After": String(limit.retryAfterSeconds) }, status: 429 },
    )
  }
  try {
    assertPhotoStorageConfigured()
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Photo storage is not configured." },
      { status: 500 },
    )
  }
  return { credential, entitlement }
}

async function initiateDirectPhotoImport(request: Request, source: "bridge" | "lightroom"): Promise<NextResponse> {
  const sourceLabel = source === "bridge" ? "Adobe Bridge" : "Lightroom"
  const access = await directImportAccess(request, `${source}-import-initiate`, sourceLabel)
  if (access instanceof NextResponse) return access
  const body = await request.json().catch(() => ({})) as DirectPhotoImportRequest
  const fileSize = Number(body.fileSize ?? 0)
  const fileType = body.fileType?.trim().toLowerCase() ?? ""
  if (!ALLOWED_CONTENT_TYPES.has(fileType)) {
    return NextResponse.json({ error: `Unsupported image type: ${fileType || "unknown"}` }, { status: 415 })
  }
  if (!Number.isSafeInteger(fileSize) || fileSize <= 0 || fileSize > LIGHTROOM_IMPORT_MAX_BYTES) {
    return NextResponse.json({ error: `${sourceLabel} images must be no larger than 50 MB.` }, { status: 413 })
  }
  const replacement = source === "lightroom"
    ? await findLightroomReplacementPhoto(access.credential.workspaceId, body)
    : null
  const replacedBytes = replacement ? importedPhotoStorageBytes(replacement) : 0
  if (access.entitlement.storageUsedBytes - replacedBytes + fileSize > access.entitlement.storageLimitBytes) {
    return NextResponse.json(
      { error: "This import would exceed the account storage allowance. Upgrade storage before importing." },
      { status: 413 },
    )
  }
  const galleryName = cleanText(body.galleryName, source === "bridge" ? "Bridge Portfolio" : "Lightroom Portfolio")
  const gallerySlug = slugify(cleanText(body.gallerySlug, galleryName))
  const fileName = sanitizeFileName(cleanText(body.fileName, `${source}-photo.jpg`))
  const pathname = `imports/${access.credential.workspaceId}/${source}/${gallerySlug}/${Date.now()}-${fileName}`
  try {
    const upload = await createDirectPhotoUpload({ contentType: fileType, expiresIn: 15 * 60, pathname })
    return NextResponse.json({ ...upload, maxBytes: LIGHTROOM_IMPORT_MAX_BYTES })
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : `The ${sourceLabel} upload could not be started.` },
      { status: 500 },
    )
  }
}

async function finalizeDirectPhotoImport(request: Request, source: "bridge" | "lightroom"): Promise<NextResponse> {
  const sourceLabel = source === "bridge" ? "Adobe Bridge" : "Lightroom"
  const access = await directImportAccess(request, `${source}-import-finalize`, sourceLabel)
  if (access instanceof NextResponse) return access
  const body = await request.json().catch(() => ({})) as DirectPhotoImportRequest
  const reference = body.reference?.trim() ?? ""
  const resolved = resolveR2ObjectReference(reference)
  const allowedPrefix = `imports/${access.credential.workspaceId}/${source}/`
  if (!resolved || !resolved.pathname.startsWith(allowedPrefix)) {
    return NextResponse.json({ error: `The ${sourceLabel} upload reference is invalid.` }, { status: 400 })
  }
  const existingImport = await getPrismaClient().photo.findFirst({
    select: { id: true },
    where: { originalUrl: reference, workspaceId: access.credential.workspaceId },
  })
  if (existingImport) {
    return NextResponse.json({ error: `This ${sourceLabel} image has already been saved.` }, { status: 409 })
  }

  let shouldDelete = true
  let storedVariants: ImportedPhotoVariants | null = null
  try {
    const stored = await getPhotoObjectMetadata(reference)
    if (!ALLOWED_CONTENT_TYPES.has(stored.contentType)) throw new Error(`The uploaded ${sourceLabel} file type is not supported.`)
    if (stored.contentLength <= 0 || stored.contentLength > LIGHTROOM_IMPORT_MAX_BYTES) {
      throw new Error(`The uploaded ${sourceLabel} image is empty or exceeds 50 MB.`)
    }
    const replacement = source === "lightroom"
      ? await findLightroomReplacementPhoto(access.credential.workspaceId, body)
      : null
    if (body.publishedPhotoId && !replacement) {
      throw new Error("The Lightroom-published photo no longer exists in this PhotoView account. Mark it to republish as a new photo in Lightroom.")
    }
    const replacedBytes = replacement ? importedPhotoStorageBytes(replacement) : 0
    if (access.entitlement.storageUsedBytes - replacedBytes + stored.contentLength > access.entitlement.storageLimitBytes) {
      throw new Error("This import would exceed the account storage allowance. Upgrade storage before importing.")
    }
    const photoBytes = await getPhotoObjectBytes(reference, LIGHTROOM_IMPORT_MAX_BYTES)
    const imageMetadata = await validateImportedImage(photoBytes, stored.contentType)
    storedVariants = await generateImportedPhotoVariants({
      originalPathname: stored.pathname,
      photoBytes,
    })
    const caption = resolveImportedCaption(cleanText(body.caption, ""), imageMetadata.caption, source)
    const destinationMode = body.destinationMode === "existing" ? "existing" : "new"
    const galleryName = cleanText(body.galleryName, source === "bridge" ? "Bridge Portfolio" : "Lightroom Portfolio")
    const gallerySlug = slugify(cleanText(body.gallerySlug, galleryName))
    const fileName = sanitizeFileName(cleanText(body.fileName, stored.pathname.split("/").pop() || `${source}-photo.jpg`))
    const persisted = await persistImportedPhoto({
      caption,
      captureTime: cleanText(body.captureTime, ""),
      clientName: cleanText(body.clientName, ""),
      destinationMode,
      displayBytes: storedVariants.display.size,
      displayUrl: storedVariants.display.url,
      fileName,
      galleryLimit: access.entitlement.galleryLimit,
      galleryName,
      gallerySlug,
      height: imageMetadata.height,
      makePublic: body.makePublic === true,
      photoTitle: cleanText(body.photoTitle, ""),
      size: stored.contentLength,
      source,
      replacePhotoId: replacement?.id,
      storageLimitBytes: access.entitlement.storageLimitBytes,
      storedUrl: reference,
      thumbnailBytes: storedVariants.thumbnail.size,
      thumbnailUrl: storedVariants.thumbnail.url,
      width: imageMetadata.width,
      workspaceId: access.credential.workspaceId,
    })
    shouldDelete = false
    if (persisted.deletionJobIds.length > 0) {
      await processStorageDeletionJobs({ jobIds: persisted.deletionJobIds }).catch((error) => {
        console.error("Immediate Lightroom replacement cleanup failed; the cleanup worker will retry it", error)
      })
    }
    console.info(`Direct ${sourceLabel} import completed`, {
      bytes: stored.contentLength,
      gallerySlug,
      photoId: persisted.photoId,
      workspaceId: access.credential.workspaceId,
    })
    await recordActivationEvent({
      eventType: activationEventTypes.photoImported,
      metadata: {
        gallerySlug,
        makePublic: body.makePublic === true,
        source: `${source}-direct`,
      },
      path: `/api/${source}/import/finalize`,
      workspaceId: access.credential.workspaceId,
    })
    return NextResponse.json({
      gallery: { clientName: cleanText(body.clientName, ""), name: persisted.galleryName, public: body.makePublic === true, slug: gallerySlug },
      ok: true,
      photo: {
        bytes: stored.contentLength,
        caption,
        captureTime: cleanText(body.captureTime, ""),
        contentType: stored.contentType,
        downloadUrl: reference,
        fileName,
        id: persisted.photoId,
        originalUrl: reference,
        pathname: stored.pathname,
        provider: "r2",
        title: cleanText(body.photoTitle, ""),
        url: persisted.deliveryUrl,
      },
      source,
    })
  } catch (error) {
    const savedImport = shouldDelete
      ? await getPrismaClient().photo.findFirst({
          select: { id: true },
          where: { originalUrl: reference, workspaceId: access.credential.workspaceId },
        }).catch(() => null)
      : null
    if (shouldDelete && !savedImport) {
      const references = [
        reference,
        storedVariants?.display.url,
        storedVariants?.thumbnail.url,
      ].filter((candidate): candidate is string => Boolean(candidate))
      await Promise.allSettled(references.map((candidate) => deleteManagedPhotoObject(candidate)))
    }
    return NextResponse.json(
      { error: error instanceof Error ? error.message : `The ${sourceLabel} image could not be saved.` },
      { status: 400 },
    )
  }
}

export function initiateDirectLightroomImport(request: Request): Promise<NextResponse> {
  return initiateDirectPhotoImport(request, "lightroom")
}

export function finalizeDirectLightroomImport(request: Request): Promise<NextResponse> {
  return finalizeDirectPhotoImport(request, "lightroom")
}

export function initiateDirectBridgeImport(request: Request): Promise<NextResponse> {
  return initiateDirectPhotoImport(request, "bridge")
}

export function finalizeDirectBridgeImport(request: Request): Promise<NextResponse> {
  return finalizeDirectPhotoImport(request, "bridge")
}

async function validateImportKey(request: Request): Promise<NextResponse | { workspaceId: string }> {
  const requiredKey = process.env.PHOTOVIEWPRO_IMPORT_API_KEY
  const providedKey = request.headers.get("x-photoviewpro-key")
  const tokenClaims = await verifyCurrentImportToken(providedKey ?? undefined)
  if (tokenClaims) return { workspaceId: tokenClaims.workspaceId }

  if (!requiredKey) return NextResponse.json({ error: "Invalid or expired PhotoView.io import key." }, { status: 401 })

  const providedBuffer = Buffer.from(providedKey ?? "")
  const requiredBuffer = Buffer.from(requiredKey)
  if (providedBuffer.length !== requiredBuffer.length || !timingSafeEqual(providedBuffer, requiredBuffer)) {
    return NextResponse.json({ error: "Invalid PhotoView.io import API key." }, { status: 401 })
  }

  const legacyWorkspaceId = process.env.PHOTOVIEWPRO_IMPORT_WORKSPACE_ID
  if (!legacyWorkspaceId) {
    return NextResponse.json(
      { error: "This legacy import key is not assigned to a subscriber. Generate a fresh import token in PhotoView.io Settings." },
      { status: 401 },
    )
  }

  return { workspaceId: legacyWorkspaceId }
}

async function validateImportedImage(bytes: Uint8Array, contentType: string) {
  if (bytes.byteLength === 0) throw new Error("The imported file is empty.")
  let metadata: Awaited<ReturnType<ReturnType<typeof sharp>["metadata"]>>
  try {
    metadata = await sharp(bytes, { limitInputPixels: 100_000_000 }).metadata()
  } catch {
    throw new Error("The imported file is not a valid image.")
  }

  const expectedFormats: Record<string, string[]> = {
    "image/heic": ["heif"],
    "image/heif": ["heif"],
    "image/jpeg": ["jpeg"],
    "image/png": ["png"],
    "image/tiff": ["tiff"],
    "image/webp": ["webp"],
  }
  if (!metadata.format || !expectedFormats[contentType]?.includes(metadata.format)) {
    throw new Error("The imported file contents do not match its declared type.")
  }

  return {
    caption: extractEmbeddedPhotoCaption(metadata),
    height: metadata.height ?? null,
    width: metadata.width ?? null,
  }
}

type PersistImportedPhotoInput = {
  caption: string
  captureTime: string
  clientName: string
  destinationMode: "existing" | "new"
  displayBytes?: number
  displayUrl?: string | null
  fileName: string
  galleryLimit: number | null
  galleryName: string
  gallerySlug: string
  height: number | null
  makePublic: boolean
  photoTitle: string
  size: number
  source: ImportSource
  storageLimitBytes: number
  storedUrl: string
  thumbnailBytes?: number
  thumbnailUrl?: string | null
  width: number | null
  workspaceId: string
  externalId?: string
  replacePhotoId?: string
  sourceUrl?: string
}

export async function persistImportedPhoto(input: PersistImportedPhotoInput) {
  const prisma = getPrismaClient()
  const replacementPhoto = input.replacePhotoId ? await prisma.photo.findFirst({
    select: {
      bytes: true,
      displayBytes: true,
      displayUrl: true,
      downloadUrl: true,
      fileName: true,
      gallery: { select: { coverImageUrl: true, coverPhotoId: true, id: true, name: true } },
      galleryId: true,
      id: true,
      metadata: true,
      originalUrl: true,
      sortOrder: true,
      sourceUrl: true,
      thumbnailBytes: true,
      thumbnailUrl: true,
    },
    where: { id: input.replacePhotoId, workspaceId: input.workspaceId },
  }) : null
  if (input.replacePhotoId && (!replacementPhoto || !isLightroomManagedPhoto(replacementPhoto.metadata))) {
    throw new Error("The Lightroom-published photo could not be matched for replacement.")
  }
  const existingGallery = replacementPhoto?.gallery ?? await prisma.gallery.findUnique({
    select: { coverImageUrl: true, coverPhotoId: true, id: true, name: true },
    where: { workspaceId_slug: { slug: input.gallerySlug, workspaceId: input.workspaceId } },
  })

  if (input.destinationMode === "existing" && !existingGallery) {
    throw new Error("The selected portfolio no longer exists. Refresh the portfolio list in Lightroom and choose again.")
  }

  if (!existingGallery && input.galleryLimit !== null) {
    const galleryCount = await prisma.gallery.count({ where: { workspaceId: input.workspaceId } })
    if (galleryCount >= input.galleryLimit) {
      throw new Error(`This plan allows ${input.galleryLimit} portfolios. Upgrade before importing into a new portfolio.`)
    }
  }
  const newGallerySettings = existingGallery
    ? null
    : await getNewPortfolioPresentationSettings(input.workspaceId)

  return prisma.$transaction(async (tx) => {
    const workspace = await tx.workspace.findUnique({
      select: { storageUsedBytes: true },
      where: { id: input.workspaceId },
    })
    if (!workspace) throw new Error("The subscriber workspace could not be found.")
    const replacementBytes = replacementPhoto ? BigInt(importedPhotoStorageBytes(replacementPhoto)) : BigInt(0)
    const importedBytes = BigInt(input.size + (input.displayBytes ?? 0) + (input.thumbnailBytes ?? 0))
    if (workspace.storageUsedBytes - replacementBytes + importedBytes > BigInt(input.storageLimitBytes)) {
      throw new Error("This import would exceed the account storage allowance. Upgrade storage before importing.")
    }

    let clientId: string | undefined
    if (input.clientName) {
      const existingClient = await tx.client.findFirst({
        select: { id: true },
        where: { name: input.clientName, workspaceId: input.workspaceId },
      })
      clientId = existingClient?.id ?? (await tx.client.create({
        data: { name: input.clientName, workspaceId: input.workspaceId },
        select: { id: true },
      })).id
    }

    const resolvedGalleryName = input.destinationMode === "existing" && existingGallery
      ? existingGallery.name
      : input.galleryName
    const gallery = replacementPhoto ? replacementPhoto.gallery : await tx.gallery.upsert({
      create: {
        clientId,
        name: resolvedGalleryName,
        privacy: input.makePublic ? "PUBLIC" : "PRIVATE",
        settings: newGallerySettings ?? undefined,
        slug: input.gallerySlug,
        status: "DRAFT",
        workspaceId: input.workspaceId,
      },
      update: {
        ...(clientId ? { clientId } : {}),
        ...(input.destinationMode === "new" ? { name: resolvedGalleryName } : {}),
      },
      where: { workspaceId_slug: { slug: input.gallerySlug, workspaceId: input.workspaceId } },
    })
    const currentSort = await tx.photo.aggregate({
      _max: { sortOrder: true },
      where: { galleryId: gallery.id },
    })
    const title = input.photoTitle || input.fileName.replace(/\.[^/.]+$/, "") || input.fileName
    const photoData = {
        bytes: BigInt(input.size),
        caption: input.caption || null,
        downloadUrl: input.storedUrl,
        displayBytes: BigInt(input.displayBytes ?? 0),
        displayUrl: input.displayUrl ?? null,
        fileName: input.fileName,
        galleryId: gallery.id,
        height: input.height,
        metadata: {
          captureTime: input.captureTime || null,
          ...(input.externalId ? { externalId: input.externalId } : {}),
          importedAt: new Date().toISOString(),
          importSource: input.source,
        },
        originalUrl: input.storedUrl,
        sortOrder: replacementPhoto?.sortOrder ?? (currentSort._max.sortOrder ?? -1) + 1,
        sourceUrl: input.sourceUrl || input.storedUrl,
        title,
        thumbnailBytes: BigInt(input.thumbnailBytes ?? 0),
        thumbnailUrl: input.thumbnailUrl ?? null,
        width: input.width,
        workspaceId: input.workspaceId,
      }
    const photo = replacementPhoto
      ? await tx.photo.update({
          data: {
            ...photoData,
            displayBytes: BigInt(input.displayBytes ?? 0),
            displayUrl: input.displayUrl ?? null,
            thumbnailBytes: BigInt(input.thumbnailBytes ?? 0),
            thumbnailUrl: input.thumbnailUrl ?? null,
          },
          where: { id: replacementPhoto.id },
        })
      : await tx.photo.create({ data: photoData })
    if (!gallery.coverPhotoId && !gallery.coverImageUrl) {
      await tx.gallery.update({ data: { coverPhotoId: photo.id }, where: { id: gallery.id } })
    }
    await tx.storageUsageEvent.create({
      data: {
        bytesDelta: importedBytes - replacementBytes,
        galleryId: gallery.id,
        photoId: photo.id,
        type: replacementPhoto ? "ADJUSTMENT" : "IMPORTED",
        workspaceId: input.workspaceId,
      },
    })
    const galleryStorage = await tx.photo.aggregate({
      _sum: { bytes: true, displayBytes: true, thumbnailBytes: true },
      where: { galleryId: gallery.id },
    })
    const galleryBytes = (galleryStorage._sum.bytes ?? BigInt(0)) +
      (galleryStorage._sum.displayBytes ?? BigInt(0)) +
      (galleryStorage._sum.thumbnailBytes ?? BigInt(0))
    await tx.gallery.update({ data: { storageUsedBytes: galleryBytes }, where: { id: gallery.id } })
    const workspaceStorage = await tx.gallery.aggregate({
      _sum: { storageUsedBytes: true },
      where: { workspaceId: input.workspaceId },
    })
    await tx.workspace.update({
      data: { storageUsedBytes: workspaceStorage._sum.storageUsedBytes ?? BigInt(0) },
      where: { id: input.workspaceId },
    })

    const previousReferences = replacementPhoto
      ? uniqueManagedPhotoReferences([
          replacementPhoto.originalUrl,
          replacementPhoto.displayUrl,
          replacementPhoto.thumbnailUrl,
          replacementPhoto.downloadUrl,
          replacementPhoto.sourceUrl,
        ]).filter((reference) => ![
          input.storedUrl,
          input.displayUrl,
          input.thumbnailUrl,
        ].includes(reference))
      : []
    const deletionJobs = await Promise.all(previousReferences.map((reference) => tx.storageDeletionJob.create({
      data: {
        galleryId: gallery.id,
        photoId: photo.id,
        reference,
        workspaceId: input.workspaceId,
      },
      select: { id: true },
    })))

    return {
      deletionJobIds: deletionJobs.map((job) => job.id),
      deliveryUrl: `/api/media/${encodeURIComponent(gallery.id)}/${encodeURIComponent(photo.id)}`,
      galleryName: gallery.name,
      photoId: photo.id,
    }
  }, { isolationLevel: "Serializable" })
}

export async function deleteLightroomPublishedPhotos(request: Request): Promise<NextResponse> {
  const access = await directImportAccess(request, "lightroom-publish-delete", "Lightroom")
  if (access instanceof NextResponse) return access
  const body = await request.json().catch(() => ({})) as { photoId?: unknown; photoIds?: unknown }
  const requestedIds = Array.from(new Set([
    ...(typeof body.photoId === "string" ? [body.photoId] : []),
    ...(Array.isArray(body.photoIds) ? body.photoIds.filter((value): value is string => typeof value === "string") : []),
  ].map((value) => value.trim()).filter(Boolean))).slice(0, 250)
  if (requestedIds.length === 0) return NextResponse.json({ error: "At least one published Lightroom photo ID is required." }, { status: 400 })

  const prisma = getPrismaClient()
  const candidates = await prisma.photo.findMany({
    select: {
      bytes: true,
      displayBytes: true,
      displayUrl: true,
      downloadUrl: true,
      gallery: { select: { coverPhotoId: true, id: true } },
      galleryId: true,
      id: true,
      metadata: true,
      originalUrl: true,
      sourceUrl: true,
      thumbnailBytes: true,
      thumbnailUrl: true,
    },
    where: { id: { in: requestedIds }, workspaceId: access.credential.workspaceId },
  })
  const photos = candidates.filter((photo) => isLightroomManagedPhoto(photo.metadata))
  const jobIds = await prisma.$transaction(async (tx) => {
    const jobs: string[] = []
    for (const photo of photos) {
      for (const reference of uniqueManagedPhotoReferences([photo.originalUrl, photo.displayUrl, photo.thumbnailUrl, photo.downloadUrl, photo.sourceUrl])) {
        const job = await tx.storageDeletionJob.create({
          data: { galleryId: photo.galleryId, photoId: photo.id, reference, workspaceId: access.credential.workspaceId },
          select: { id: true },
        })
        jobs.push(job.id)
      }
      await tx.photo.delete({ where: { id: photo.id } })
      if (photo.gallery.coverPhotoId === photo.id) await tx.gallery.update({ data: { coverPhotoId: null }, where: { id: photo.galleryId } })
      await tx.storageUsageEvent.create({
        data: {
          bytesDelta: BigInt(-importedPhotoStorageBytes(photo)),
          galleryId: photo.galleryId,
          photoId: photo.id,
          type: "FILE_DELETED",
          workspaceId: access.credential.workspaceId,
        },
      })
    }
    for (const galleryId of new Set(photos.map((photo) => photo.galleryId))) {
      const totals = await tx.photo.aggregate({ _sum: { bytes: true, displayBytes: true, thumbnailBytes: true }, where: { galleryId } })
      await tx.gallery.update({
        data: { storageUsedBytes: (totals._sum.bytes ?? BigInt(0)) + (totals._sum.displayBytes ?? BigInt(0)) + (totals._sum.thumbnailBytes ?? BigInt(0)) },
        where: { id: galleryId },
      })
    }
    const workspaceTotals = await tx.gallery.aggregate({ _sum: { storageUsedBytes: true }, where: { workspaceId: access.credential.workspaceId } })
    await tx.workspace.update({ data: { storageUsedBytes: workspaceTotals._sum.storageUsedBytes ?? BigInt(0) }, where: { id: access.credential.workspaceId } })
    return jobs
  }, { isolationLevel: "Serializable" })

  await processStorageDeletionJobs({ jobIds }).catch((error) => {
    console.error("Immediate Lightroom removal cleanup failed; the cleanup worker will retry it", error)
  })
  return NextResponse.json({ alreadyDeleted: requestedIds.length - photos.length, deleted: photos.map((photo) => photo.id), ok: true })
}

function getFormValue(formData: FormData, key: string, fallback: string): string {
  const value = formData.get(key)
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : fallback
}

function cleanText(value: unknown, fallback: string): string {
  return typeof value === "string" && value.trim().length > 0 ? value.trim() : fallback
}

function slugify(value: string): string {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "")

  return slug || "photo-import"
}

function sanitizeFileName(value: string): string {
  const parts = value.split(".")
  const extension = parts.length > 1 ? parts.pop() : "jpg"
  const baseName = parts.join(".") || "photo-import"
  const safeBaseName =
    baseName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+/, "")
      .replace(/-+$/, "") || "photo-import"

  return `${safeBaseName}.${(extension || "jpg").toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg"}`
}
