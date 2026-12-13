import { Film, Maximize2, Play, ShieldCheck } from "lucide-react"
import Image from "next/image"
import { HomeHeroVideo } from "@/components/site/home-hero-video"

const videoShowcaseThumbnails = [
  { alt: "Myanmar temple photograph", src: "/marketing-preview/myanmar-temple.webp", type: "Photo" },
  { alt: "Night landscape video poster", src: "/marketing-preview/lofoten-aurora.webp", type: "Video" },
  { alt: "Egypt Sphinx photograph", src: "/marketing-preview/egypt-sphinx.webp", type: "Photo" },
  { alt: "Panoramic landscape photograph", src: "/marketing-preview/sunset-panorama.webp", type: "Photo" },
] as const

export function HomeVideoShowcase() {
  return (
    <section
      className="mt-10 overflow-hidden rounded-md border border-[#d8c79f] bg-[#fffdf8] shadow-[0_18px_46px_rgba(80,65,45,0.09)]"
      data-testid="homepage-video-showcase"
    >
      <div className="grid lg:grid-cols-[0.9fr_1.1fr] lg:items-stretch">
        <div className="flex flex-col justify-center p-6 md:p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[#76500b]">See PhotoView in motion</p>
          <h2 className="mt-3 max-w-xl text-3xl font-semibold leading-tight md:text-4xl">
            Your work doesn&apos;t stop when the picture moves.
          </h2>
          <p className="mt-4 max-w-xl text-base leading-7 text-[#5f594f] md:text-lg">
            See how photography, video, portfolio navigation, and mobile presentation work together inside PhotoView. The same workspace also supports blogs, trip reports, gear pages, and social campaigns.
          </p>
          <p className="mt-3 max-w-xl text-sm leading-6 text-[#6f685d]">
            No ads or suggested videos—just a complete photography website that keeps still images and motion together.
          </p>
          <div className="mt-6 grid gap-3 text-sm text-[#4f4a42] sm:grid-cols-2">
            {[
              "Complete photography websites",
              "Photos and video together",
              "Desktop and mobile presentation",
              "Portfolio-first navigation",
            ].map((item) => (
              <div className="flex items-center gap-2" key={item}>
                <ShieldCheck aria-hidden="true" className="size-4 shrink-0 text-[#b58835]" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-[#d8c79f] bg-[#11130f] p-4 text-white lg:border-l lg:border-t-0 md:p-5">
          <div className="flex items-center justify-between border-b border-white/10 pb-3 text-xs text-white/55">
            <span className="flex items-center gap-2">
              <Film aria-hidden="true" className="size-4 text-[#d8a84f]" />
              Mixed-media portfolio
            </span>
            <span className="flex items-center gap-1.5">
              <Maximize2 aria-hidden="true" className="size-3.5" />
              Full screen
            </span>
          </div>

          <div className="mt-4">
            <HomeHeroVideo />
          </div>

          <div className="mt-3 grid grid-cols-4 gap-2" aria-label="Portfolio containing photographs and video">
            {videoShowcaseThumbnails.map((item) => (
              <div className="relative aspect-[16/10] overflow-hidden rounded-sm border border-white/10 bg-black" key={`${item.type}-${item.src}`}>
                <Image alt={item.alt} className="h-full w-full object-cover" height={1000} sizes="140px" src={item.src} width={1600} />
                {item.type === "Video" ? (
                  <span className="absolute inset-0 flex items-center justify-center bg-black/18" aria-label="Video thumbnail">
                    <span className="flex size-7 items-center justify-center rounded-full bg-black/70">
                      <Play aria-hidden="true" className="ml-0.5 size-3.5 fill-white" />
                    </span>
                  </span>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
