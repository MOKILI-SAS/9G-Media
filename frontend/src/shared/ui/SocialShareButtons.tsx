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
    <div className="flex flex-col gap-3 py-4 border-t border-b border-gray-200 my-6">
      <span className="text-xs font-bold uppercase tracking-wider text-muted">Partager cet article & média :</span>
      <div className="flex flex-wrap items-center gap-2">
        {/* WhatsApp */}
        <a
          href={`https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-xs bg-[#25D366] text-white hover:bg-[#20ba57] border-none font-medium flex items-center gap-1.5"
        >
          <span>💬 WhatsApp</span>
        </a>

        {/* Facebook */}
        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-xs bg-[#1877F2] text-white hover:bg-[#1464cc] border-none font-medium flex items-center gap-1.5"
        >
          <span>👍 Facebook</span>
        </a>

        {/* X / Twitter */}
        <a
          href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-xs bg-black text-white hover:bg-gray-800 border-none font-medium flex items-center gap-1.5"
        >
          <span>𝕏 Twitter</span>
        </a>

        {/* LinkedIn */}
        <a
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-xs bg-[#0A66C2] text-white hover:bg-[#084e96] border-none font-medium flex items-center gap-1.5"
        >
          <span>💼 LinkedIn</span>
        </a>

        {/* Telegram */}
        <a
          href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-xs bg-[#229ED9] text-white hover:bg-[#1b81b3] border-none font-medium flex items-center gap-1.5"
        >
          <span>✈️ Telegram</span>
        </a>

        {/* Copy Link */}
        <button
          onClick={handleCopy}
          type="button"
          className="btn btn-xs btn-outline font-medium flex items-center gap-1.5"
        >
          <span>{copied ? '✅ Lien Copié !' : '🔗 Copier le lien'}</span>
        </button>
      </div>
    </div>
  )
}
