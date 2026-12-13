import { ImageResponse } from "next/og"

export const alt = "PhotoView.io photography website and portfolio builder"
export const size = {
  height: 630,
  width: 1200,
}
export const contentType = "image/png"

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "linear-gradient(118deg, #f2faf7 0%, #fbf7f0 62%, #fffaf1 100%)",
          color: "#1f211e",
          display: "flex",
          flexDirection: "column",
          height: "100%",
          justifyContent: "space-between",
          padding: "54px 64px 50px",
          width: "100%",
        }}
      >
        <div style={{ alignItems: "center", display: "flex", justifyContent: "space-between" }}>
          <div style={{ alignItems: "center", display: "flex", gap: 14 }}>
            <div style={{ background: "#dcae4e", borderRadius: 999, display: "flex", height: 14, width: 14 }} />
            <div style={{ display: "flex", fontSize: 34, fontWeight: 750 }}>PhotoView.io</div>
          </div>
          <div
            style={{
              alignItems: "center",
              background: "#1d2b22",
              border: "2px solid #dcae4e",
              borderRadius: 999,
              color: "#f5cf66",
              display: "flex",
              fontSize: 20,
              fontWeight: 750,
              letterSpacing: "0.14em",
              padding: "15px 24px",
              textTransform: "uppercase",
            }}
          >
            Portfolios&nbsp; · &nbsp;Stories&nbsp; · &nbsp;Reach
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", maxWidth: 1040 }}>
          <div
            style={{
              display: "flex",
              fontSize: 70,
              fontWeight: 780,
              letterSpacing: "-0.045em",
              lineHeight: 1.04,
            }}
          >
            A portfolio website as passionate as your photography.
          </div>
          <div
            style={{
              color: "#625d54",
              display: "flex",
              fontSize: 25,
              lineHeight: 1.45,
              marginTop: 28,
              maxWidth: 980,
            }}
          >
            Publish finished photographs and video with portfolios, blogs, trip reports, gear pages, social campaigns, and 31 responsive designs.
          </div>
        </div>

        <div style={{ alignItems: "center", color: "#6b665c", display: "flex", fontSize: 21, justifyContent: "space-between" }}>
          <div style={{ display: "flex" }}>Plans from $39.99 annually · 14-day trial</div>
          <div style={{ color: "#1d2b22", display: "flex", fontWeight: 700 }}>photoview.io</div>
        </div>
      </div>
    ),
    size,
  )
}
