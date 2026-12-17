import type { ReactNode } from 'react'
import { COVER_TONES } from '../config/site'
import { photoForTone } from '../config/media'
import { resolveMediaUrl } from '../lib/api'
import { getYouTubeThumbnailUrl } from '../lib/youtube'
import { cn } from '../lib/cn'

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('mx-auto w-full max-w-7xl px-4 sm:px-6', className)}>{children}</div>
}

export function Section({ children, className, id }: { children: ReactNode; className?: string; id?: string }) {
  return (
    <section id={id} className={cn('py-12 sm:py-16 lg:py-[4.5rem]', className)}>
      {children}
    </section>
  )
}

export function SectionHeading({
  kicker,
  title,
  lead,
  action,
}: {
  kicker?: string
  title: string
  lead?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 border-b border-ink/10 pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {kicker ? <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-teal">{kicker}</p> : null}
        <h2 className="font-display mt-1 text-3xl font-semibold tracking-tight text-ink sm:text-[2.15rem]">{title}</h2>
        {lead ? <p className="mt-2 text-sm leading-relaxed text-neutral/60">{lead}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  )
}

export function PageHero({ kicker, title, lead }: { kicker?: string; title: string; lead?: string }) {
  return (
    <div className="relative overflow-hidden bg-ink text-white">
      <img src={photoForTone('forest')} alt="" className="absolute inset-0 h-full w-full object-cover opacity-35" />
      <div className="absolute inset-0 bg-gradient-to-r from-ink via-ink/85 to-ink/55" />
      <Container className="relative py-14 sm:py-16">
        {kicker ? <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-teal">{kicker}</p> : null}
        <h1 className="font-display mt-3 max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-5xl">{title}</h1>
        {lead ? <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80">{lead}</p> : null}
      </Container>
    </div>
  )
}

export function Spinner({ label }: { label: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-ink" role="status">
      <span className="loading loading-spinner loading-md" />
      <span>{label}</span>
    </div>
  )
}

export function EmptyState({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="border border-base-300 bg-base-200 px-6 py-12 text-center">
      <p className="text-ink/80">{title}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  )
}

export function ErrorState({ message, onRetry, retryLabel }: { message: string; onRetry: () => void; retryLabel: string }) {
  return (
    <EmptyState
      title={message}
      action={
        <button
          type="button"
          className="inline-flex h-10 items-center rounded-sm bg-teal px-4 text-sm font-semibold text-ink"
          onClick={onRetry}
        >
          {retryLabel}
        </button>
      }
    />
  )
}

export function CoverPanel({
  tone,
  imageUrl,
  youtubeUrl,
  className,
  children,
}: {
  tone?: string
  imageUrl?: string
  youtubeUrl?: string
  className?: string
  children?: ReactNode
}) {
  const gradient = COVER_TONES[tone ?? 'teal'] ?? 'from-teal to-teal-deep'
  const fallbackPhoto = getYouTubeThumbnailUrl(youtubeUrl) || photoForTone(tone)
  const photo = resolveMediaUrl(imageUrl) || fallbackPhoto
  return (
    <div className={cn('relative overflow-hidden bg-gradient-to-br', gradient, className)}>
      <img
        src={photo}
        alt=""
        onError={(e) => {
          const img = e.currentTarget
          if (img.dataset.fallbackApplied === '1') return
          img.dataset.fallbackApplied = '1'
          img.src = fallbackPhoto
        }}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-ink/35" />
      <div className="relative h-full p-6 text-white sm:p-8">{children}</div>
    </div>
  )
}

export function AfricaMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 220" className={className} aria-hidden="true" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M108 12c8 6 18 10 22 22 3 9-2 16 4 24 6 8 16 8 20 16 5 10-2 18 2 28 3 8 14 12 12 22-2 12-16 14-18 24-2 8 6 16 2 24-5 10-18 10-24 18-6 8-4 18-12 24-10 8-22 6-32 12-8 5-10 16-20 16s-16-12-26-12c-10 0-16 10-26 8-8-2-10-14-8-22 2-10 12-14 14-24 2-8-6-14-4-22 3-12 16-14 20-24 3-8-2-16 4-24 5-7 16-6 20-14 5-10-2-18 4-26 5-8 16-8 22-16 4-6 4-14 12-18 6-3 10 2 16 4z"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function renderInlineFormatting(str: string): ReactNode[] {
  const parts: ReactNode[] = []
  const regex = /(\*\*.*?\*\*|\*.*?\*|\[.*?\]\(.*?\))/g
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = regex.exec(str)) !== null) {
    if (match.index > lastIndex) {
      parts.push(str.substring(lastIndex, match.index))
    }
    const token = match[0]
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={match.index} className="font-bold text-ink">
          {token.slice(2, -2)}
        </strong>
      )
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={match.index} className="italic">
          {token.slice(1, -1)}
        </em>
      )
    } else if (token.startsWith('[') && token.includes('](') && token.endsWith(')')) {
      const closingBracket = token.indexOf('](')
      const label = token.slice(1, closingBracket)
      const url = token.slice(closingBracket + 2, -1)
      parts.push(
        <a
          key={match.index}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-teal-deep underline hover:text-teal"
        >
          {label}
        </a>
      )
    }
    lastIndex = regex.lastIndex
  }
  if (lastIndex < str.length) {
    parts.push(str.substring(lastIndex))
  }
  return parts.length > 0 ? parts : [str]
}

export function BodyText({ text, className }: { text: string; className?: string }) {
  if (!text) return null
  const blocks = text.split(/\n\s*\n/)

  return (
    <div className={cn('space-y-5 text-base leading-relaxed text-neutral/85', className)}>
      {blocks.map((block, idx) => {
        const trimmed = block.trim()
        if (!trimmed) return null

        // Inline Image: ![alt](url)
        const imgMatch = trimmed.match(/^!\[(.*?)\]\((.*?)\)$/)
        if (imgMatch) {
          const alt = imgMatch[1]
          const src = resolveMediaUrl(imgMatch[2])
          return (
            <figure key={idx} className="my-6 overflow-hidden rounded-xl border border-base-300 bg-base-200 shadow-sm">
              <img src={src} alt={alt || 'Illustration'} className="max-h-[520px] w-full object-cover" />
              {alt ? <figcaption className="p-3 text-center text-xs italic text-neutral/60">{alt}</figcaption> : null}
            </figure>
          )
        }

        // Heading 2: ## ...
        if (trimmed.startsWith('## ')) {
          return (
            <h2 key={idx} className="font-display pt-4 text-2xl font-bold text-ink sm:text-3xl">
              {trimmed.replace(/^##\s+/, '')}
            </h2>
          )
        }

        // Heading 3: ### ...
        if (trimmed.startsWith('### ')) {
          return (
            <h3 key={idx} className="font-display pt-2 text-xl font-bold text-ink sm:text-2xl">
              {trimmed.replace(/^###\s+/, '')}
            </h3>
          )
        }

        // Blockquote: > ...
        if (trimmed.startsWith('>')) {
          const quoteText = trimmed.replace(/^>\s*/gm, '')
          return (
            <blockquote
              key={idx}
              className="my-4 rounded-r border-l-4 border-teal bg-teal/5 py-2 pl-4 italic text-neutral/90"
            >
              {renderInlineFormatting(quoteText)}
            </blockquote>
          )
        }

        // List: - ... or * ...
        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          const items = trimmed.split(/\n/).filter((l) => l.trim())
          return (
            <ul key={idx} className="my-4 list-disc space-y-2 pl-6 text-neutral/85">
              {items.map((it, iIdx) => (
                <li key={iIdx}>{renderInlineFormatting(it.replace(/^[-*]\s+/, ''))}</li>
              ))}
            </ul>
          )
        }

        // Standard paragraph
        return <p key={idx}>{renderInlineFormatting(trimmed)}</p>
      })}
    </div>
  )
}
