import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { RUBRICS } from '../../shared/config/site'
import { photoForTone } from '../../shared/config/media'
import { formatDate } from '../../shared/lib/format'
import type { NewsDto } from '../../shared/types/api'
import { cn } from '../../shared/lib/cn'

export function ArticleCard({
  item,
  variant = 'grid',
  onOpen,
}: {
  item: NewsDto
  variant?: 'lead' | 'rail' | 'grid'
  onOpen?: (item: NewsDto) => void
}) {
  const { t, i18n } = useTranslation()
  const rubric = RUBRICS.find((r) => r.slug === item.rubric)
  const photo = item.imageUrl || photoForTone(item.coverTone)
  const label = rubric ? t(rubric.navKey) : item.rubric
  const isVideo = Boolean(item.youtubeUrl)

  const handleCardClick = (e: React.MouseEvent) => {
    if (onOpen) {
      e.preventDefault()
      onOpen(item)
    }
  }

  if (variant === 'lead') {
    return (
      <article className="flex h-full flex-col">
        <Link to={`/lire/${item.slug}`} onClick={handleCardClick} className="group block">
          <div className="relative aspect-[16/10] overflow-hidden bg-ink rounded-lg">
            <img src={photo} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3 flex items-center gap-2">
              <span className="bg-teal px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-ink rounded-sm">
                {label}
              </span>
              {isVideo && (
                <span className="bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white rounded-sm flex items-center gap-1 shadow">
                  ▶ Vidéo
                </span>
              )}
            </div>
            {isVideo && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-600/90 text-white shadow-xl backdrop-blur-sm transition duration-300 group-hover:scale-110 group-hover:bg-red-600">
                  <svg className="ml-1 h-6 w-6 fill-current" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              </div>
            )}
          </div>
          <h3 className="font-display mt-4 text-2xl font-semibold leading-snug text-ink group-hover:text-teal-deep lg:text-[1.85rem]">
            {item.title}
          </h3>
        </Link>
        <p className="mt-3 flex-1 text-[15px] leading-relaxed text-neutral/70">{item.excerpt}</p>
        <div className="mt-4 flex items-center justify-between">
          <p className="text-xs uppercase tracking-wide text-neutral/45">
            {item.author} · {formatDate(item.publishedAt, i18n.language)}
          </p>
          <button
            type="button"
            onClick={handleCardClick}
            className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-teal-deep hover:text-teal transition"
          >
            <span>Voir plus</span>
            <span>→</span>
          </button>
        </div>
      </article>
    )
  }

  if (variant === 'rail') {
    return (
      <article className="flex gap-4 py-4 first:pt-0 last:pb-0">
        <Link to={`/lire/${item.slug}`} onClick={handleCardClick} className="relative h-[5.5rem] w-[7.5rem] shrink-0 overflow-hidden rounded-md bg-ink group">
          <img src={photo} alt="" className="h-full w-full object-cover" />
          {isVideo && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/30">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-white shadow">
                <svg className="ml-0.5 h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            </div>
          )}
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-teal">{label}</p>
            {isVideo && <span className="text-[10px] font-bold text-red-600">· Vidéo</span>}
          </div>
          <h3 className="font-display mt-1 text-[15px] font-semibold leading-snug text-ink">
            <Link to={`/lire/${item.slug}`} onClick={handleCardClick} className="hover:text-teal-deep">
              {item.title}
            </Link>
          </h3>
          <div className="mt-1 flex items-center justify-between">
            <p className="text-[11px] uppercase tracking-wide text-neutral/45">{formatDate(item.publishedAt, i18n.language)}</p>
            <button
              type="button"
              onClick={handleCardClick}
              className="text-[11px] font-bold uppercase tracking-wider text-teal-deep hover:text-teal transition"
            >
              Lire →
            </button>
          </div>
        </div>
      </article>
    )
  }

  return (
    <article className="flex h-full flex-col">
      <Link to={`/lire/${item.slug}`} onClick={handleCardClick} className="group block">
        <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-ink">
          <img src={photo} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
          {isVideo && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/35 transition">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600/90 text-white shadow-lg transition duration-300 group-hover:scale-110 group-hover:bg-red-600">
                <svg className="ml-0.5 h-5 w-5 fill-current" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            </div>
          )}
          <div className="absolute top-2.5 right-2.5">
            {isVideo && (
              <span className="rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-red-400 backdrop-blur-sm">
                YouTube
              </span>
            )}
          </div>
        </div>
        <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.16em] text-teal">{label}</p>
        <h3 className={cn('font-display mt-1.5 font-semibold leading-snug text-ink group-hover:text-teal-deep', 'text-lg')}>
          {item.title}
        </h3>
      </Link>
      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-neutral/70">{item.excerpt}</p>
      <div className="mt-4 pt-3 border-t border-base-300/60 flex items-center justify-between">
        <p className="text-xs uppercase tracking-wide text-neutral/45">{formatDate(item.publishedAt, i18n.language)}</p>
        <button
          type="button"
          onClick={handleCardClick}
          className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-teal-deep hover:text-teal transition"
        >
          <span>Voir plus</span>
          <span>→</span>
        </button>
      </div>
    </article>
  )
}
