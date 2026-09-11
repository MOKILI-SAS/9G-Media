import { useState } from 'react'

interface SocialShareProps {
  title: string
  url?: string
  className?: string
}

export function SocialShareButtons({ title, url, className = '' }: SocialShareProps) {
  const shareUrl = url || (typeof window !== 'undefined' ? window.location.href : '')
  const encodedUrl = encodeURIComponent(shareUrl)
  const encodedTitle = encodeURIComponent(`9G MÉDIA — ${title}`)
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2400)
    }
  }

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      {/* WhatsApp */}
      <a
        href={`https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Partager sur WhatsApp"
        className="group inline-flex h-9 items-center gap-2 rounded-full bg-[#25D366]/10 px-3.5 text-xs font-semibold text-[#128C7E] transition hover:bg-[#25D366] hover:text-white hover:shadow-md"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current shrink-0">
          <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.842-.981z" />
        </svg>
        <span className="font-medium">WhatsApp</span>
      </a>

      {/* Facebook */}
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Partager sur Facebook"
        className="group inline-flex h-9 items-center gap-2 rounded-full bg-[#1877F2]/10 px-3.5 text-xs font-semibold text-[#1877F2] transition hover:bg-[#1877F2] hover:text-white hover:shadow-md"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current shrink-0">
          <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
        <span className="font-medium">Facebook</span>
      </a>

      {/* X / Twitter */}
      <a
        href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Partager sur X (Twitter)"
        className="group inline-flex h-9 items-center gap-2 rounded-full bg-slate-900/10 dark:bg-white/10 px-3.5 text-xs font-semibold text-ink dark:text-white transition hover:bg-black hover:text-white hover:shadow-md"
      >
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current shrink-0">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
        <span className="font-medium">X</span>
      </a>

      {/* LinkedIn */}
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Partager sur LinkedIn"
        className="group inline-flex h-9 items-center gap-2 rounded-full bg-[#0A66C2]/10 px-3.5 text-xs font-semibold text-[#0A66C2] transition hover:bg-[#0A66C2] hover:text-white hover:shadow-md"
      >
        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current shrink-0">
          <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
        </svg>
        <span className="font-medium">LinkedIn</span>
      </a>

      {/* Copy Link */}
      <button
        onClick={handleCopy}
        type="button"
        aria-label="Copier le lien"
        className={`group inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-xs font-semibold transition ${
          copied
            ? 'border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300'
            : 'border-base-300 bg-base-100 text-neutral/80 hover:border-teal hover:text-teal-deep hover:shadow-sm'
        }`}
      >
        {copied ? (
          <>
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            <span className="font-semibold">Lien copié !</span>
          </>
        ) : (
          <>
            <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current stroke-2">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
              />
            </svg>
            <span className="font-medium">Copier</span>
          </>
        )}
      </button>
    </div>
  )
}
