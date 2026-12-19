// The retired marketing URL is only redirected on the public apex.
// Published subscriber and custom domains must retain their existing 404.
export const dynamic = "force-dynamic"

export function GET(request: Request): Response {
  if (request.headers.get("host")?.toLowerCase() !== "photoview.io") {
    return new Response(null, { status: 404 })
  }
  const destination = new URL("https://photoview.io/solutions")
  destination.search = new URL(request.url).search
  return Response.redirect(destination, 308)
}

export const HEAD = GET
