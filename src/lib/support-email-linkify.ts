const HTTPS_URL_PATTERN = /https:\/\/[^\s<]+/g
const TRAILING_SENTENCE_PUNCTUATION = /[.,!?;:]+$/

export function linkifySupportEmailHtml(value: string) {
  return value.replace(HTTPS_URL_PATTERN, (candidate) => {
    const punctuation = candidate.match(TRAILING_SENTENCE_PUNCTUATION)?.[0] ?? ""
    const url = punctuation ? candidate.slice(0, -punctuation.length) : candidate
    if (!url) return candidate
    return `<a href="${url}" style="color:#1769aa;text-decoration:underline;">${url}</a>${punctuation}`
  })
}
