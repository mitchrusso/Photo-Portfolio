import { SafeImage } from "@/components/portfolio/safe-image"
import {
  getWatermarkFontFamily,
  getWatermarkPositionClass,
  type WatermarkFont,
  type WatermarkPosition,
} from "@/lib/watermark-style"

type WatermarkSettingsPreviewProps = {
  color?: string
  coverImage?: string
  font: WatermarkFont
  imageUrl?: string
  mode: "text" | "image" | "both"
  opacity: number
  position: WatermarkPosition
  size: number
  text: string
}

export function WatermarkSettingsPreview({
  color = "#ffffff",
  coverImage,
  font,
  imageUrl,
  mode,
  opacity,
  position,
  size,
  text,
}: WatermarkSettingsPreviewProps) {
  const previewImageSize = Math.max(32, Math.min(92, Math.round(size * 0.42)))
  const previewTextSize = Math.max(10, Math.min(24, Math.round(size / 9)))

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <p className="text-xs font-semibold">Placement preview</p>
        <p className="text-[0.68rem] text-[#756d63]">Public-view approximation</p>
      </div>
      <div className="relative aspect-[16/9] overflow-hidden rounded-md border border-[#d8d0c3] bg-[linear-gradient(135deg,#314339,#8d7659_52%,#d5c5a9)]">
        {coverImage ? (
          <SafeImage
            alt="Watermark placement preview"
            className="object-cover"
            fill
            sizes="(max-width: 640px) 100vw, 440px"
            src={coverImage}
          />
        ) : null}
        <div className="absolute inset-0 bg-black/10" />
        <div
          className={`pointer-events-none absolute flex max-w-[75%] flex-col items-center gap-1 ${getWatermarkPositionClass(position)}`}
          style={{ opacity: Math.max(0.1, Math.min(1, opacity / 100)) }}
        >
          {(mode === "image" || mode === "both") && imageUrl ? (
            <SafeImage
              alt=""
              className="object-contain drop-shadow-[0_2px_5px_rgba(0,0,0,0.7)]"
              height={previewImageSize}
              src={imageUrl}
              unoptimized
              width={previewImageSize}
            />
          ) : null}
          {(mode === "text" || mode === "both") ? (
            <p
              className="max-w-full truncate rounded-sm bg-black/40 px-2 py-1 font-semibold tracking-wide text-white drop-shadow"
              style={{ color, fontFamily: getWatermarkFontFamily(font), fontSize: previewTextSize }}
            >
              {text || "Photo credit"}
            </p>
          ) : null}
          {mode === "image" && !imageUrl ? (
            <p className="rounded-sm bg-black/55 px-2 py-1 text-[10px] font-semibold text-white">Upload a logo</p>
          ) : null}
        </div>
      </div>
      <p className="mt-2 text-[0.68rem] leading-4 text-[#756d63]">
        The published watermark is positioned within each photograph, including portrait and landscape images.
      </p>
    </div>
  )
}
