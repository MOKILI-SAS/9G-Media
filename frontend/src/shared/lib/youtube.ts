export function extractYouTubeId(urlOrId?: string | null): string | null {
  if (!urlOrId) return null
  const clean = urlOrId.trim()
  if (!clean) return null
  if (/^[a-zA-Z0-9_-]{11}$/.test(clean)) return clean

  const match = clean.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|live\/|shorts\/|watch\?v=|watch\?.+&v=))([\w-]{11})/,
  )
  return match ? match[1] ?? null : null
}

export function getYouTubeThumbnailUrl(
  urlOrId?: string | null,
  quality: 'hqdefault' | 'mqdefault' | 'sddefault' | 'maxresdefault' = 'hqdefault',
): string {
  const id = extractYouTubeId(urlOrId)
  if (!id) return ''
  return `https://i.ytimg.com/vi/${id}/${quality}.jpg`
}

export function isAutoYouTubeThumbnail(url?: string | null): boolean {
  if (!url) return false
  return /^https?:\/\/(i\.)?ytimg\.com\/vi\/[\w-]{11}\//i.test(url.trim())
}
