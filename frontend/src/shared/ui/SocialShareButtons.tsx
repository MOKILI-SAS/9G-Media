import { useState } from 'react'

interface SocialShareProps {
  title: string
  url?: string
}

export function SocialShareButtons({ title, url }: SocialShareProps) {
  const shareUrl = url || (typeof window !== 'undefined' ? window.location.href : '')
  const encodedUrl = encodeURIComponent(shareUrl)
  const encodedTitle = encodeURIComponent(`9G MÉDIA — ${title}`)
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      void navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    }
  }

  return (
    <div className="flex flex-col gap-3 py-5 border-t border-b border-base-300 my-6 bg-base-100/50 p-4 rounded-xl">
      <div className="flex items-center gap-2">
        <span className="flex h-2 w-2 rounded-full bg-teal animate-pulse" />
        <span className="text-xs font-bold uppercase tracking-wider text-neutral/80">Partager cet article & média :</span>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">
        {/* WhatsApp */}
        <a
          href={`https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#25D366] px-3.5 text-xs font-bold text-white shadow-sm hover:bg-[#20ba57] transition"
        >
          <span>💬 WhatsApp</span>
        </a>

        {/* Facebook */}
        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#1877F2] px-3.5 text-xs font-bold text-white shadow-sm hover:bg-[#1464cc] transition"
        >
          <span>👍 Facebook</span>
        </a>

        {/* X / Twitter */}
        <a
          href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-black px-3.5 text-xs font-bold text-white shadow-sm hover:bg-neutral/80 transition"
        >
          <span>𝕏 Twitter</span>
        </a>

        {/* LinkedIn */}
        <a
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#0A66C2] px-3.5 text-xs font-bold text-white shadow-sm hover:bg-[#084e96] transition"
        >
          <span>💼 LinkedIn</span>
        </a>

        {/* Telegram */}
        <a
          href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#229ED9] px-3.5 text-xs font-bold text-white shadow-sm hover:bg-[#1b81b3] transition"
        >
          <span>✈️ Telegram</span>
        </a>

        {/* Copy Link */}
        <button
          onClick={handleCopy}
          type="button"
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-base-300 bg-white px-3.5 text-xs font-bold text-ink shadow-sm hover:bg-base-200 transition"
        >
          <span>{copied ? '✅ Lien Copié !' : '🔗 Copier le lien'}</span>
        </button>
      </div>
    </div>
  )
}
