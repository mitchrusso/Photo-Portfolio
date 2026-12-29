import { getPrismaClient } from "../src/lib/db"
async function main() {
  const url = new URL(process.env.DATABASE_URL || "")
  if(url.hostname !== "127.0.0.1" || url.port !== "55439") throw new Error("Isolated local database only")
  const db = getPrismaClient()
  const workspace = await db.workspace.create({ data: { name: "PhotoView isolated review preview", slug: "client-review-preview", subscription: { create: { status: "ACTIVE", plan: { create: { name: "Preview", slug: "client-review-preview", monthlyPriceCents: 0, storageLimitBytes: 1000000000 } } } } } })
  const gallery = await db.gallery.create({ data: { workspaceId: workspace.id, slug: "client-proofs", name: "Client proofs — feature preview", privacy: "PUBLIC", settings: { clientSelectionsEnabled: true, clientSelectionNotesEnabled: true, photoLabelFields: ["title"] }, photos: { create: [
    { workspaceId: workspace.id, title: "Greenland", fileName: "greenland-proof.jpg", originalUrl: "https://photoview.io/marketing-preview/gallery-greenland.webp", width: 1200, height: 800 },
    { workspaceId: workspace.id, title: "Sunset", fileName: "sunset-proof.jpg", originalUrl: "https://photoview.io/marketing-preview/sunset-panorama.webp", width: 1200, height: 800 },
  ] } }, include: { photos: true } })
  console.log(JSON.stringify({workspaceId:workspace.id,galleryId:gallery.id,photoIds:gallery.photos.map(p=>p.id)}))
  await db.$disconnect()
}
void main()
