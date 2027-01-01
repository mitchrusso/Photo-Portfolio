// Only fixed platform codes and public post dates may cross the analytics boundary.
export function validPost(value: unknown): string {
  return typeof value === "string" && /^(ig|fb)-(2[7-9]|[3-9][0-9])(0[1-9]|1[0-2])(0[1-9]|[12][0-9]|3[01])$/.test(value) ? value : ""
}

export function landingPost() {
  const q = new URLSearchParams(window.location.search)
  if (!q.has("utm_source") && !q.has("utm_campaign")) return undefined
  if (q.get("utm_medium") !== "organic_social" || q.get("utm_campaign") !== "photoview_pressmaster") return ""
  const source = q.get("utm_source")
  return validPost((source === "instagram" ? "ig" : source === "facebook" ? "fb" : "") + "-" + q.get("utm_content"))
}

export function postProperties(post: string) {
  return { social_channel: post.startsWith("ig-") ? "instagram" : "facebook", social_post: post.slice(3) }
}
