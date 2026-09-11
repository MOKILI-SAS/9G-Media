interface YouTubePlayerProps {
  url?: string
  youtubeId?: string
  title?: string
  className?: string
}

function extractYouTubeId(urlOrId?: string): string | null {
  if (!urlOrId) return null
  const clean = urlOrId.trim()
  if (/^[a-zA-Z0-9_-]{11}$/.test(clean)) return clean

  const match = clean.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/)
  return match ? match[1] ?? null : null
}

export function YouTubePlayer({ url, youtubeId, title = 'Vidéo 9G MÉDIA', className = '' }: YouTubePlayerProps) {
  const id = youtubeId || extractYouTubeId(url)

  if (!id) return null

  return (
    <div className={`relative aspect-video w-full overflow-hidden rounded-xl bg-ink shadow-lg border border-white/10 ${className}`}>
      <iframe
        className="absolute inset-0 h-full w-full"
        src={`https://www.youtube.com/embed/${id}?autoplay=0&rel=0&modestbranding=1`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  )
}
