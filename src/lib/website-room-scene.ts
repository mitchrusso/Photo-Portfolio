export type WebsiteRoomScene = "quiet-bedroom" | "warm-modern" | "wood-minimal"
export type WebsiteRoomArtworkSize = "small" | "medium" | "large"
export type WebsiteRoomFrameStyle = "black" | "frameless" | "natural" | "white"
export type WebsiteSignatureRailSide = "left" | "right"
export type WebsiteSignatureRailTheme = "dark" | "light"
export type WebsiteSignatureRailWidth = "narrow" | "standard" | "wide"

export const DEFAULT_WEBSITE_ROOM_SCENE: WebsiteRoomScene = "warm-modern"
export const DEFAULT_WEBSITE_ROOM_ARTWORK_SIZE: WebsiteRoomArtworkSize = "medium"
export const DEFAULT_WEBSITE_ROOM_FRAME_STYLE: WebsiteRoomFrameStyle = "black"
export const DEFAULT_WEBSITE_SIGNATURE_RAIL_SIDE: WebsiteSignatureRailSide = "left"
export const DEFAULT_WEBSITE_SIGNATURE_RAIL_THEME: WebsiteSignatureRailTheme = "light"
export const DEFAULT_WEBSITE_SIGNATURE_RAIL_WIDTH: WebsiteSignatureRailWidth = "standard"

export const WEBSITE_ROOM_SCENES: Array<{
  artCenterX: number
  artCenterY: number
  artMaxHeight: number
  artMaxWidth: number
  id: WebsiteRoomScene
  imageUrl: string
  label: string
  note: string
}> = [
  {
    artCenterX: 50,
    artCenterY: 17,
    artMaxHeight: 21,
    artMaxWidth: 30,
    id: "warm-modern",
    imageUrl: "/room-scenes/warm-modern.jpg",
    label: "Warm modern",
    note: "A warm living room with a broad central wall.",
  },
  {
    artCenterX: 75,
    artCenterY: 30,
    artMaxHeight: 34,
    artMaxWidth: 27,
    id: "wood-minimal",
    imageUrl: "/room-scenes/wood-minimal.jpg",
    label: "Wood minimal",
    note: "A quiet bedroom with a natural wood display wall.",
  },
  {
    artCenterX: 82,
    artCenterY: 32,
    artMaxHeight: 38,
    artMaxWidth: 18,
    id: "quiet-bedroom",
    imageUrl: "/room-scenes/quiet-bedroom.jpg",
    label: "Quiet bedroom",
    note: "A bright neutral room with an open white wall.",
  },
]

export function getWebsiteRoomArtworkGeometry(
  photo: { height?: number | null; width?: number | null },
  scene: (typeof WEBSITE_ROOM_SCENES)[number],
  size: WebsiteRoomArtworkSize,
) {
  const validWidth = typeof photo.width === "number" && Number.isFinite(photo.width) && photo.width > 0
    ? photo.width
    : null
  const validHeight = typeof photo.height === "number" && Number.isFinite(photo.height) && photo.height > 0
    ? photo.height
    : null
  const measuredAspectRatio = validWidth && validHeight ? validWidth / validHeight : 4 / 3
  const aspectRatio = Number.isFinite(measuredAspectRatio) && measuredAspectRatio > 0
    ? measuredAspectRatio
    : 4 / 3
  const sizeScale = size === "small" ? 0.72 : size === "large" ? 1.22 : 1
  const maxWidth = scene.artMaxWidth * sizeScale
  const maxHeight = scene.artMaxHeight * sizeScale
  // Width and height percentages use different axes of the 3:2 room image.
  const width = Math.min(maxWidth, maxHeight * aspectRatio / 1.5)
  const height = Math.min(maxHeight, maxWidth * 1.5 / aspectRatio)

  return { aspectRatio, height, width }
}

export function getWebsiteRoomFramePresentation(
  style: WebsiteRoomFrameStyle,
  compact: boolean,
) {
  if (style === "frameless") return { boxShadow: "none" }

  const color = style === "white"
    ? "#f8f6f1"
    : style === "natural"
      ? "#a77a48"
      : "#171716"
  const thickness = compact ? 3 : 6

  return { boxShadow: `inset 0 0 0 ${thickness}px ${color}` }
}

export function normalizeWebsiteRoomScene(value: unknown): WebsiteRoomScene {
  return WEBSITE_ROOM_SCENES.some((scene) => scene.id === value)
    ? value as WebsiteRoomScene
    : DEFAULT_WEBSITE_ROOM_SCENE
}

export function normalizeWebsiteRoomArtworkSize(value: unknown): WebsiteRoomArtworkSize {
  return value === "small" || value === "large" ? value : DEFAULT_WEBSITE_ROOM_ARTWORK_SIZE
}

export function normalizeWebsiteRoomFrameStyle(value: unknown): WebsiteRoomFrameStyle {
  return value === "white" || value === "natural" || value === "frameless"
    ? value
    : DEFAULT_WEBSITE_ROOM_FRAME_STYLE
}

export function normalizeWebsiteSignatureRailSide(value: unknown): WebsiteSignatureRailSide {
  return value === "right" ? "right" : DEFAULT_WEBSITE_SIGNATURE_RAIL_SIDE
}

export function normalizeWebsiteSignatureRailTheme(value: unknown): WebsiteSignatureRailTheme {
  return value === "dark" ? "dark" : DEFAULT_WEBSITE_SIGNATURE_RAIL_THEME
}

export function normalizeWebsiteSignatureRailWidth(value: unknown): WebsiteSignatureRailWidth {
  return value === "narrow" || value === "wide" ? value : DEFAULT_WEBSITE_SIGNATURE_RAIL_WIDTH
}
