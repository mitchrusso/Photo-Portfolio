"use client"

import { Check, ChevronDown, ChevronUp, ImageOff, Palette, Upload } from "lucide-react"
import Image from "next/image"

import {
  normalizeWebsiteBackgroundBrightness,
  normalizeWebsiteBackgroundScreenBack,
} from "@/lib/website-background-style"
import type { WebsiteContentWidthMode, WebsiteFooterSize, WebsiteTemplate } from "@/lib/website-builder-rules"
import {
  MAX_WEBSITE_FONT_SIZE,
  MIN_WEBSITE_FONT_SIZE,
  normalizeWebsiteFontSize,
} from "@/lib/website-font-size"
import type { WebsiteImageFrame } from "@/lib/website-image-frame"
import {
  WEBSITE_ROOM_SCENES,
  type WebsiteRoomArtworkSize,
  type WebsiteRoomFrameStyle,
  type WebsiteRoomScene,
  type WebsiteSignatureRailSide,
  type WebsiteSignatureRailTheme,
  type WebsiteSignatureRailWidth,
} from "@/lib/website-room-scene"

export type WebsiteFontStyle = "clean" | "editorial" | "classic" | "mono"
export type WebsiteImageShape = "square" | "soft" | "pill" | "arch"

export const websiteFontOptions: Array<{ key: WebsiteFontStyle; label: string; note: string }> = [
  { key: "clean", label: "Clean", note: "Modern, simple, easy to scan" },
  { key: "editorial", label: "Editorial", note: "Magazine-like headlines" },
  { key: "classic", label: "Classic", note: "Warmer serif photography feel" },
  { key: "mono", label: "Field notes", note: "Travel journal and archive style" },
]

export const websiteFrameOptions: Array<{ key: WebsiteImageFrame; label: string; note: string }> = [
  { key: "none", label: "None", note: "Images sit directly on the page" },
  { key: "thin", label: "Thin", note: "A quiet gallery border" },
  { key: "gold", label: "Gold", note: "A warm premium frame" },
  { key: "shadow", label: "Shadow", note: "Lifted card presentation" },
  { key: "print", label: "Print", note: "White mat around images" },
]

export const websiteShapeOptions: Array<{ key: WebsiteImageShape; label: string; note: string }> = [
  { key: "square", label: "Square", note: "Sharp editorial edges" },
  { key: "soft", label: "Soft", note: "Small rounded corners" },
  { key: "pill", label: "Rounded", note: "Larger rounded corners" },
  { key: "arch", label: "Arch", note: "Portrait-forward arch shape" },
]

export type WebsiteTemplateControlSettings = {
  contentWidthMode: WebsiteContentWidthMode
  footerSize: WebsiteFooterSize
  hidePhotoNavigationButtons: boolean
  hideWebsitePhotoFileNames: boolean
  includeHomeInFooter: boolean
  imageFrame: WebsiteImageFrame
  imageFrameThickness: number
  imageShape: WebsiteImageShape
  roomArtworkSize: WebsiteRoomArtworkSize
  roomFrameStyle: WebsiteRoomFrameStyle
  roomScene: WebsiteRoomScene
  signatureRailSide: WebsiteSignatureRailSide
  signatureRailTheme: WebsiteSignatureRailTheme
  signatureRailWidth: WebsiteSignatureRailWidth
  preventImageRightClick: boolean
  scrollStackCardHeight: number
  siteAccentColor: string
  siteBackgroundColor: string
  siteBackgroundImageBrightness: number
  siteBackgroundImageLibrary: string[]
  siteBackgroundImageScreenBack: number
  siteBackgroundImageUrl: string
  siteFontSize: number
  siteFontStyle: WebsiteFontStyle
  siteTextColor: string
  template: WebsiteTemplate
}

type UploadStatus = "idle" | "uploading" | "uploaded" | "error"

type WebsiteTemplateControlsProps = {
  fieldClass: string
  frameThickness: number
  isDark: boolean
  isOpen: boolean
  mutedTextClass: string
  onClose: () => void
  onToggle: () => void
  onUpdate: (patch: Partial<WebsiteTemplateControlSettings>) => void
  onUploadBackground: (file: File) => void
  onUseSolidColor: () => void
  settings: WebsiteTemplateControlSettings
  uploadError: string
  uploadStatus: UploadStatus
}

const contentWidthOptions: Array<{ key: WebsiteContentWidthMode; label: string; note: string }> = [
  {
    key: "adaptive",
    label: "Adaptive Width",
    note: "Comfortable reading width on large screens; automatically fills phones and tablets.",
  },
  {
    key: "full",
    label: "Full Screen",
    note: "Uses the available browser width while keeping safe margins on small screens.",
  },
]

const footerSizeOptions: Array<{ key: WebsiteFooterSize; label: string; note: string }> = [
  { key: "compact", label: "Compact", note: "Tight, efficient spacing" },
  { key: "standard", label: "Standard", note: "Balanced default spacing" },
  { key: "spacious", label: "Spacious", note: "More breathing room" },
]

const colorOptions = [
  { label: "Background", key: "siteBackgroundColor" as const },
  { label: "Text", key: "siteTextColor" as const },
  { label: "Accent", key: "siteAccentColor" as const },
]

const fixedSignatureImagePresentationTemplates = new Set<WebsiteTemplate>([
  "acclaim-portfolio",
  "atelier-split",
  "cinematic-chapters",
  "commercial-casebook",
  "coral-panorama",
  "dark-filmstrip",
  "editorial-rail",
  "editorial-story",
  "gallery-room",
  "kinetic-headline",
  "masonry-journal",
  "museum-index",
  "object-stage",
  "quiet-sequence",
  "scroll-stack",
  "specimen-wall",
  "studio-split",
  "swiss-sequence",
  "triptych-stage",
])

export function WebsiteTemplateControls({
  fieldClass,
  frameThickness,
  isDark,
  isOpen,
  mutedTextClass,
  onClose,
  onToggle,
  onUpdate,
  onUploadBackground,
  onUseSolidColor,
  settings,
  uploadError,
  uploadStatus,
}: WebsiteTemplateControlsProps) {
  const supportsImagePresentationControls = !fixedSignatureImagePresentationTemplates.has(settings.template)

  return (
    <div
      className={`w-full min-w-0 max-w-full shrink-0 overflow-hidden rounded-md border transition ${isOpen ? "border-[#d8a84f] bg-[#fff8e8] text-[#1e211d] shadow-[0_8px_24px_rgba(96,66,23,0.12)]" : isDark ? "border-white/10 bg-white/[0.04]" : "border-[#ded8cc] bg-white"}`}
      data-testid="website-template-controls-card"
    >
      <button
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-3 px-3 py-3 text-left text-sm font-semibold"
        onClick={onToggle}
        title="Open responsive width, colors, multiple saved backgrounds, fonts, frames, and image-shape controls"
        type="button"
      >
        <span className="flex min-w-0 items-center gap-3">
          <Palette className="size-4 shrink-0 text-[#99702d]" />
          <span className="min-w-0">
            <span className="block">Template controls</span>
            <span className={`mt-0.5 block text-[11px] font-normal leading-4 ${isOpen ? "text-[#735223]" : mutedTextClass}`}>
              Customize colors, fonts, image frames, and shapes; choose responsive width and visitor protections
            </span>
          </span>
        </span>
        <ChevronDown className={`size-4 shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen ? (
        <div
          aria-label="Template controls options"
          className={`min-w-0 max-w-full space-y-5 border-t p-3 ${isDark ? "border-white/10" : "border-[#e0bd69]"}`}
          data-testid="website-template-controls-panel"
        >
          <div className="grid gap-2">
            <p className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${mutedTextClass}`}>Colors</p>
            {colorOptions.map((color) => (
              <label className="flex items-center justify-between gap-3 text-xs font-semibold" key={color.key}>
                {color.label}
                <span className="flex items-center gap-2">
                  <input
                    aria-label={`${color.label} color`}
                    className="size-8 cursor-pointer rounded border border-current/20 bg-transparent p-0"
                    onChange={(event) => onUpdate({ [color.key]: event.target.value })}
                    type="color"
                    value={settings[color.key]}
                  />
                  <input
                    aria-label={`${color.label} hex value`}
                    className={`h-8 w-24 rounded-md border px-2 font-mono text-[11px] font-normal uppercase outline-none ${fieldClass}`}
                    maxLength={7}
                    onChange={(event) => {
                      const value = event.target.value
                      if (/^#[0-9a-f]{6}$/i.test(value)) onUpdate({ [color.key]: value })
                    }}
                    value={settings[color.key]}
                  />
                </span>
              </label>
            ))}
          </div>

          <div>
            <p className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${mutedTextClass}`}>Content width</p>
            <div
              aria-label="Website content width"
              className="mt-2 grid grid-cols-2 gap-2"
              role="group"
              title="Choose how much horizontal space the website uses. Both choices automatically adapt to phones and tablets."
            >
              {contentWidthOptions.map((option) => (
                <button
                  aria-pressed={settings.contentWidthMode === option.key}
                  className={`rounded-md border p-2 text-left ${
                    settings.contentWidthMode === option.key
                      ? "border-[#b08336] bg-[#fff8e8] text-[#1e211d]"
                      : isDark ? "border-white/10" : "border-[#ded8cc]"
                  }`}
                  key={option.key}
                  onClick={() => onUpdate({ contentWidthMode: option.key })}
                  title={option.note}
                  type="button"
                >
                  <span className="block text-xs font-semibold">{option.label}</span>
                  <span className="mt-1 block text-[10px] font-normal leading-4 opacity-70">{option.note}</span>
                </button>
              ))}
            </div>
          </div>

          {settings.template === "editorial-rail" ? (
            <div className="rounded-md border border-[#ded8cc] bg-white p-3 text-[#1e211d]" data-testid="signature-rail-controls">
              <p className="text-xs font-semibold">Signature rail</p>
              <p className="mt-1 text-[11px] leading-4 text-[#756c60]">Choose where the identity rail sits and how strongly it frames the photographs.</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {(["left", "right"] as const).map((side) => (
                  <button
                    aria-pressed={settings.signatureRailSide === side}
                    className={`rounded-md border px-2 py-2 text-xs font-semibold capitalize ${settings.signatureRailSide === side ? "border-[#b08336] bg-[#fff8e8]" : "border-[#ded8cc]"}`}
                    key={side}
                    onClick={() => onUpdate({ signatureRailSide: side })}
                    type="button"
                  >
                    {side} side
                  </button>
                ))}
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(["narrow", "standard", "wide"] as const).map((width) => (
                  <button
                    aria-pressed={settings.signatureRailWidth === width}
                    className={`rounded-md border px-2 py-2 text-[11px] font-semibold capitalize ${settings.signatureRailWidth === width ? "border-[#b08336] bg-[#fff8e8]" : "border-[#ded8cc]"}`}
                    key={width}
                    onClick={() => onUpdate({ signatureRailWidth: width })}
                    type="button"
                  >
                    {width}
                  </button>
                ))}
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {(["light", "dark"] as const).map((theme) => (
                  <button
                    aria-pressed={settings.signatureRailTheme === theme}
                    className={`rounded-md border px-2 py-2 text-xs font-semibold capitalize ${settings.signatureRailTheme === theme ? "border-[#b08336] bg-[#fff8e8]" : "border-[#ded8cc]"}`}
                    key={theme}
                    onClick={() => onUpdate({ signatureRailTheme: theme })}
                    type="button"
                  >
                    {theme} rail
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          {settings.template === "gallery-room" ? (
            <div className="rounded-md border border-[#ded8cc] bg-white p-3 text-[#1e211d]" data-testid="gallery-room-controls">
              <p className="text-xs font-semibold">Gallery room</p>
              <p className="mt-1 text-[11px] leading-4 text-[#756c60]">Select a real room setting, then tune the artwork presentation. Visitors can always switch to an unobstructed artwork view.</p>
              <div className="mt-3 grid grid-cols-3 gap-2" role="group" aria-label="Room setting">
                {WEBSITE_ROOM_SCENES.map((scene) => (
                  <button
                    aria-label={`Use ${scene.label} room`}
                    aria-pressed={settings.roomScene === scene.id}
                    className={`overflow-hidden rounded-md border-2 text-left ${settings.roomScene === scene.id ? "border-[#b08336] ring-2 ring-[#f2d28d]" : "border-[#ded8cc]"}`}
                    key={scene.id}
                    onClick={() => onUpdate({ roomScene: scene.id })}
                    title={scene.note}
                    type="button"
                  >
                    <span className="relative block aspect-[4/3] bg-[#eee8dd]">
                      <Image alt="" className="object-cover" fill sizes="96px" src={scene.imageUrl} />
                    </span>
                    <span className="block px-1.5 py-1 text-[10px] font-semibold leading-4">{scene.label}</span>
                  </button>
                ))}
              </div>
              <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#756c60]">Artwork size</p>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {(["small", "medium", "large"] as const).map((size) => (
                  <button
                    aria-pressed={settings.roomArtworkSize === size}
                    className={`rounded-md border px-2 py-2 text-[11px] font-semibold capitalize ${settings.roomArtworkSize === size ? "border-[#b08336] bg-[#fff8e8]" : "border-[#ded8cc]"}`}
                    key={size}
                    onClick={() => onUpdate({ roomArtworkSize: size })}
                    type="button"
                  >
                    {size}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#756c60]">Frame</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {([
                  ["black", "Black"],
                  ["white", "White"],
                  ["natural", "Natural wood"],
                  ["frameless", "Frameless"],
                ] as const).map(([frame, label]) => (
                  <button
                    aria-pressed={settings.roomFrameStyle === frame}
                    className={`rounded-md border px-2 py-2 text-[11px] font-semibold ${settings.roomFrameStyle === frame ? "border-[#b08336] bg-[#fff8e8]" : "border-[#ded8cc]"}`}
                    key={frame}
                    onClick={() => onUpdate({ roomFrameStyle: frame })}
                    type="button"
                  >
                    {label}
                  </button>
                ))}
              </div>
              <p className="mt-3 text-[10px] leading-4 text-[#756c60]">Room previews are illustrative and do not promise exact print-to-wall scale.</p>
            </div>
          ) : null}

          <div>
            <p className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${mutedTextClass}`}>Footer size</p>
            <div
              aria-label="Website footer size"
              className="mt-2 grid grid-cols-3 gap-2"
              role="group"
            >
              {footerSizeOptions.map((option) => (
                <button
                  aria-pressed={settings.footerSize === option.key}
                  className={`rounded-md border px-2 py-2 text-center ${
                    settings.footerSize === option.key
                      ? "border-[#b08336] bg-[#fff8e8] text-[#1e211d]"
                      : isDark ? "border-white/10" : "border-[#ded8cc]"
                  }`}
                  key={option.key}
                  onClick={() => onUpdate({ footerSize: option.key })}
                  title={option.note}
                  type="button"
                >
                  <span className="block text-xs font-semibold">{option.label}</span>
                </button>
              ))}
            </div>
            <p className={`mt-2 text-[11px] leading-4 ${mutedTextClass}`}>
              Changes footer height and spacing without removing navigation, attribution, or policy links.
            </p>
          </div>

          <label
            className="flex items-start gap-3 rounded-md border border-[#ded8cc] bg-white p-3 text-[#1e211d]"
            data-testid="include-home-in-footer-control"
          >
            <input
              aria-label="Include Home link in website footer"
              checked={settings.includeHomeInFooter}
              className="mt-0.5 size-4 accent-[#d8a84f]"
              onChange={(event) => onUpdate({ includeHomeInFooter: event.target.checked })}
              type="checkbox"
            />
            <span>
              <span className="block text-xs font-semibold">Include Home in footer</span>
              <span className="mt-1 block text-[11px] leading-4 text-[#756c60]">
                Adds a Home link before the other footer navigation without changing the top menu.
              </span>
            </span>
          </label>

          <label
            className="flex items-start gap-3 rounded-md border border-[#ded8cc] bg-white p-3 text-[#1e211d]"
            data-testid="hide-website-photo-file-names-control"
          >
            <input
              aria-label="Hide photo file names across website"
              checked={settings.hideWebsitePhotoFileNames}
              className="mt-0.5 size-4 accent-[#d8a84f]"
              onChange={(event) => onUpdate({ hideWebsitePhotoFileNames: event.target.checked })}
              type="checkbox"
            />
            <span>
              <span className="block text-xs font-semibold">Hide photo file names</span>
              <span className="mt-1 block text-[11px] leading-4 text-[#756c60]">
                Removes filename labels from every website image on desktop and mobile. Captions and portfolio titles still display.
              </span>
            </span>
          </label>

          <label
            className="flex items-start gap-3 rounded-md border border-[#ded8cc] bg-white p-3 text-[#1e211d]"
            data-testid="hide-photo-navigation-buttons-control"
          >
            <input
              aria-label="Hide onscreen photo navigation arrows"
              checked={settings.hidePhotoNavigationButtons}
              className="mt-0.5 size-4 accent-[#d8a84f]"
              onChange={(event) => onUpdate({ hidePhotoNavigationButtons: event.target.checked })}
              type="checkbox"
            />
            <span>
              <span className="block text-xs font-semibold">Hide onscreen photo navigation arrows</span>
              <span className="mt-1 block text-[11px] leading-4 text-[#756c60]">
                Removes the visible previous and next buttons. Desktop left/right arrow keys and mobile swiping continue to work.
              </span>
            </span>
          </label>

          <label
            className="flex items-start gap-3 rounded-md border border-[#ded8cc] bg-white p-3 text-[#1e211d]"
            data-testid="prevent-image-right-click-control"
          >
            <input
              aria-label="Prevent right click on portfolio images"
              checked={settings.preventImageRightClick}
              className="mt-0.5 size-4 accent-[#d8a84f]"
              onChange={(event) => onUpdate({ preventImageRightClick: event.target.checked })}
              type="checkbox"
            />
            <span>
              <span className="block text-xs font-semibold">Prevent right click to copy image</span>
              <span className="mt-1 block text-[11px] leading-4 text-[#756c60]">
                Blocks the image right-click menu across every portfolio on this website, on desktop and mobile. This discourages casual copying but cannot prevent screenshots or determined downloads.
              </span>
            </span>
          </label>

          <div className="rounded-md border border-[#ded8cc] bg-white p-3 text-[#1e211d]">
            <p className="text-xs font-semibold">Background image <span className="font-normal text-[#756c60]">(optional)</span></p>
            <p className="mt-1 text-[11px] leading-4 text-[#756c60]">Save up to 12 backgrounds and switch among them whenever you like. Choosing Solid hides the active image without deleting it.</p>
            {settings.siteBackgroundImageUrl ? (
              <div className="relative mt-3 aspect-[16/7] overflow-hidden rounded-md border border-[#ded8cc] bg-[#f4efe6]">
                <Image
                  alt="Current website background"
                  className="object-cover"
                  fill
                  sizes="320px"
                  src={settings.siteBackgroundImageUrl}
                  unoptimized
                />
                {settings.siteBackgroundImageScreenBack > 0 ? (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      backgroundColor: settings.siteBackgroundColor,
                      opacity: settings.siteBackgroundImageScreenBack / 100,
                    }}
                  />
                ) : null}
                {settings.siteBackgroundImageBrightness !== 100 ? (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      backgroundColor: settings.siteBackgroundImageBrightness < 100 ? "#000000" : "#ffffff",
                      opacity: settings.siteBackgroundImageBrightness < 100
                        ? 1 - settings.siteBackgroundImageBrightness / 100
                        : (settings.siteBackgroundImageBrightness - 100) / 100,
                    }}
                  />
                ) : null}
              </div>
            ) : null}

            <div className="mt-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#756c60]">Saved backgrounds</p>
              <div
                aria-label="Saved website backgrounds"
                className="mt-2 grid grid-cols-3 gap-2"
                role="group"
                title="Select any saved image to use it again. Choosing Solid keeps every uploaded background available."
              >
                <button
                  aria-pressed={!settings.siteBackgroundImageUrl}
                  className={`relative aspect-[4/3] overflow-hidden rounded-md border-2 ${
                    !settings.siteBackgroundImageUrl
                      ? "border-[#b08336] ring-2 ring-[#f2d28d]"
                      : "border-[#ded8cc]"
                  }`}
                  onClick={onUseSolidColor}
                  style={{ backgroundColor: settings.siteBackgroundColor }}
                  title="Use the selected solid background color without deleting saved images"
                  type="button"
                >
                  <span className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-white/20 text-[10px] font-semibold">
                    <ImageOff className="size-4" />
                    Solid
                  </span>
                  {!settings.siteBackgroundImageUrl ? (
                    <span className="absolute right-1 top-1 rounded-full bg-[#1f2a24] p-0.5 text-white">
                      <Check className="size-3" />
                    </span>
                  ) : null}
                </button>
                {settings.siteBackgroundImageLibrary.map((imageUrl, index) => {
                  const isSelected = settings.siteBackgroundImageUrl === imageUrl

                  return (
                    <button
                      aria-label={`Use saved background ${index + 1}`}
                      aria-pressed={isSelected}
                      className={`relative aspect-[4/3] overflow-hidden rounded-md border-2 ${
                        isSelected
                          ? "border-[#b08336] ring-2 ring-[#f2d28d]"
                          : "border-[#ded8cc]"
                      }`}
                      key={imageUrl}
                      onClick={() => onUpdate({ siteBackgroundImageUrl: imageUrl })}
                      title={`Switch to saved background ${index + 1}. Other uploaded backgrounds remain saved.`}
                      type="button"
                    >
                      <Image
                        alt=""
                        className="object-cover"
                        fill
                        sizes="96px"
                        src={imageUrl}
                        unoptimized
                      />
                      {isSelected ? (
                        <span className="absolute right-1 top-1 rounded-full bg-[#1f2a24] p-0.5 text-white">
                          <Check className="size-3" />
                        </span>
                      ) : null}
                    </button>
                  )
                })}
              </div>
              <p className="mt-2 text-[11px] leading-4 text-[#756c60]">PhotoView keeps your 12 most recently uploaded backgrounds with this website.</p>
            </div>

            <label className={`mt-3 block rounded-md border border-[#ded8cc] p-3 ${settings.siteBackgroundImageUrl ? "bg-[#fbfaf7]" : "bg-[#f3f1ec] opacity-60"}`}>
              <span className="flex items-center justify-between gap-3 text-xs font-semibold">
                Screen back image
                <span>{settings.siteBackgroundImageScreenBack}%</span>
              </span>
              <input
                aria-label="Screen back website background image"
                className="mt-2 w-full accent-[#d8a84f]"
                disabled={!settings.siteBackgroundImageUrl}
                max="100"
                min="0"
                onChange={(event) => onUpdate({
                  siteBackgroundImageScreenBack: normalizeWebsiteBackgroundScreenBack(event.target.value),
                })}
                step="5"
                title="Fade the selected background image toward the website background color"
                type="range"
                value={settings.siteBackgroundImageScreenBack}
              />
              <span className="mt-1 block text-[11px] font-normal leading-4 text-[#756c60]">Move right to fade the image toward the selected background color. At 0% the image is fully visible; at 100% only the color remains.</span>
            </label>

            <label className={`mt-3 block rounded-md border border-[#ded8cc] p-3 ${settings.siteBackgroundImageUrl ? "bg-[#fbfaf7]" : "bg-[#f3f1ec] opacity-60"}`}>
              <span className="flex items-center justify-between gap-3 text-xs font-semibold">
                Brightness
                <span>{settings.siteBackgroundImageBrightness}%</span>
              </span>
              <input
                aria-label="Website background image brightness"
                className="mt-2 w-full accent-[#d8a84f]"
                disabled={!settings.siteBackgroundImageUrl}
                max="175"
                min="25"
                onChange={(event) => onUpdate({
                  siteBackgroundImageBrightness: normalizeWebsiteBackgroundBrightness(event.target.value),
                })}
                step="5"
                title="Darken or brighten the selected background image without changing the uploaded file"
                type="range"
                value={settings.siteBackgroundImageBrightness}
              />
              <span className="mt-1 block text-[11px] font-normal leading-4 text-[#756c60]">100% keeps the original brightness. Move left to darken the image or right to brighten it.</span>
            </label>

            <div className="mt-3 flex flex-wrap gap-2">
              <label
                className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-md bg-[#1f2a24] px-3 text-xs font-semibold text-white"
                title="Upload another website background and keep the existing saved backgrounds available"
              >
                <Upload className="size-4" />
                {uploadStatus === "uploading"
                  ? "Uploading…"
                  : settings.siteBackgroundImageLibrary.length > 0
                    ? "Add background"
                    : "Upload background"}
                <input
                  accept="image/avif,image/jpeg,image/png,image/webp"
                  className="sr-only"
                  disabled={uploadStatus === "uploading"}
                  onChange={(event) => {
                    const file = event.target.files?.[0]
                    if (file) onUploadBackground(file)
                    event.currentTarget.value = ""
                  }}
                  type="file"
                />
              </label>
              {settings.siteBackgroundImageUrl ? (
                <button
                  className="h-10 rounded-md border border-[#d8cfc1] bg-white px-3 text-xs font-semibold text-[#8f2019]"
                  onClick={onUseSolidColor}
                  title="Show only the selected background color and keep this image saved"
                  type="button"
                >
                  Use solid color
                </button>
              ) : null}
            </div>
            <p className="mt-2 text-[11px] leading-4 text-[#756c60]">For the best result, use a high-resolution landscape image with enough contrast for your text.</p>
            {uploadStatus === "error" ? <p className="mt-2 text-xs font-semibold text-[#b42318]">{uploadError}</p> : null}
          </div>

          <div>
            <p className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${mutedTextClass}`}>Font</p>
            <div className="mt-2 grid min-w-0 grid-cols-2 gap-2">
              {websiteFontOptions.map((option) => (
                <button
                  className={`rounded-md border px-2 py-2 text-left text-xs ${settings.siteFontStyle === option.key ? "border-[#b08336] bg-[#fff8e8] text-[#1e211d]" : isDark ? "border-white/10" : "border-[#ded8cc]"}`}
                  key={option.key}
                  onClick={() => onUpdate({ siteFontStyle: option.key })}
                  type="button"
                >
                  {option.label}
                </button>
              ))}
            </div>
            <label className="mt-4 grid min-w-0 gap-2 text-xs">
              <span className="flex items-center justify-between gap-3">
                <span className="font-semibold">Site font size</span>
                <span className="font-mono">{normalizeWebsiteFontSize(settings.siteFontSize)}%</span>
              </span>
              <input
                aria-label="Website font size"
                className="w-full min-w-0 max-w-full accent-[#d8a84f]"
                max={MAX_WEBSITE_FONT_SIZE}
                min={MIN_WEBSITE_FONT_SIZE}
                onChange={(event) => {
                  const siteFontSize = Number(event.target.value)
                  onUpdate({ siteFontSize })
                }}
                step="5"
                title="Change the size of website navigation, body copy, captions, and standard headings with any selected font"
                type="range"
                value={normalizeWebsiteFontSize(settings.siteFontSize)}
              />
              <span className={`text-[11px] leading-4 ${mutedTextClass}`}>
                Works with every font. Hero templates with a separate headline-size control keep their own headline setting.
              </span>
            </label>
          </div>

          {supportsImagePresentationControls ? <div>
            <p className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${mutedTextClass}`}>Image frame</p>
            <div className="mt-2 grid min-w-0 grid-cols-2 gap-2">
              {websiteFrameOptions.map((option) => (
                <button
                  className={`min-w-0 rounded-md border px-2 py-2 text-left text-xs ${settings.imageFrame === option.key ? "border-[#b08336] bg-[#fff8e8] text-[#1e211d]" : isDark ? "border-white/10" : "border-[#ded8cc]"}`}
                  key={option.key}
                  onClick={() => onUpdate({ imageFrame: option.key })}
                  title={option.key === "none"
                    ? "Remove the gold box, border, mat, or shadow from the Hero and other website images"
                    : `${option.label}: ${option.note}`}
                  type="button"
                >
                  {option.label}
                </button>
              ))}
            </div>
            <label className={`mt-3 grid min-w-0 gap-2 text-xs ${settings.imageFrame === "none" ? "opacity-45" : ""}`}>
              <span className="flex min-w-0 justify-between gap-3"><span>Thickness</span><span className="shrink-0">{frameThickness}px</span></span>
              <input
                aria-label="Image frame line thickness"
                className="w-full min-w-0 max-w-full accent-[#d8a84f]"
                disabled={settings.imageFrame === "none"}
                max="16"
                min="1"
                onChange={(event) => onUpdate({ imageFrameThickness: Number(event.target.value) })}
                onInput={(event) => {
                  const nextImageFrameThickness = Number(event.currentTarget.value)
                  onUpdate({ imageFrameThickness: nextImageFrameThickness })
                }}
                step="1"
                title={settings.imageFrame === "none" ? "Choose a frame style before adjusting thickness" : "Adjust the website image-frame line from 1 to 16 pixels"}
                type="range"
                value={frameThickness || 1}
              />
            </label>
          </div> : null}

          {supportsImagePresentationControls ? <div>
            <p className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${mutedTextClass}`}>Image shape</p>
            <div className="mt-2 grid min-w-0 grid-cols-2 gap-2">
              {websiteShapeOptions.map((option) => (
                <button
                  className={`min-w-0 rounded-md border px-2 py-2 text-left text-xs ${settings.imageShape === option.key ? "border-[#b08336] bg-[#fff8e8] text-[#1e211d]" : isDark ? "border-white/10" : "border-[#ded8cc]"}`}
                  key={option.key}
                  onClick={() => onUpdate({ imageShape: option.key })}
                  type="button"
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div> : (
            <div className={`rounded-md border p-3 text-xs leading-5 ${isDark ? "border-white/10 bg-white/[0.04]" : "border-[#ded8cc] bg-[#fbfaf7]"}`}>
              This signature template controls its own image framing and shape so its composition stays intact.
            </div>
          )}

          <button
            aria-label="Close Template controls"
            className={`flex h-11 w-full items-center justify-center gap-2 rounded-md border text-sm font-semibold ${isDark ? "border-white/15 bg-white/[0.06]" : "border-[#cfc5b5] bg-white"}`}
            onClick={onClose}
            type="button"
          >
            <ChevronUp className="size-4" />
            Close section
          </button>
        </div>
      ) : null}
    </div>
  )
}
