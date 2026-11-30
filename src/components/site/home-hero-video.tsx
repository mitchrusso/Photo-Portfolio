"use client"

import { Play } from "lucide-react"
import { useRef, useState } from "react"

export function HomeHeroVideo() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)

  const playVideo = async () => {
    try {
      await videoRef.current?.play()
    } catch {
      // Native controls remain available if the browser blocks scripted playback.
    }
  }

  return (
    <div className="relative overflow-hidden rounded-md border border-[#d8a84f]/70 bg-black shadow-2xl shadow-[#d8a84f]/10 ring-1 ring-[#d8a84f]/25">
      <video
        aria-label="PhotoView.io overview film"
        className="aspect-video h-auto w-full bg-black object-contain"
        controls
        onEnded={() => setIsPlaying(false)}
        onPause={() => setIsPlaying(false)}
        onPlay={() => setIsPlaying(true)}
        playsInline
        poster="/marketing-preview/myanmar-temple.webp"
        preload="metadata"
        ref={videoRef}
        src="/videos/photoview-home-film.mp4"
      >
        Your browser does not support embedded video.
      </video>

      {!isPlaying ? (
        <button
          aria-label="Play the PhotoView overview video"
          className="group absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-3 bg-black/18 text-white transition hover:bg-black/28 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#ffd86a]"
          onClick={playVideo}
          type="button"
        >
          <span className="flex size-20 items-center justify-center rounded-full border-2 border-white/90 bg-[#17241d]/90 shadow-2xl ring-4 ring-black/20 transition group-hover:scale-105 group-hover:bg-[#24372b] md:size-24">
            <Play aria-hidden="true" className="ml-1 size-9 fill-[#ffd86a] text-[#ffd86a] md:size-11" />
          </span>
          <span className="rounded-full bg-black/75 px-4 py-1.5 text-sm font-semibold tracking-wide shadow-lg">
            Play video
          </span>
        </button>
      ) : null}
    </div>
  )
}
