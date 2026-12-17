import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { RUBRICS } from '../../shared/config/site'
import { photoForTone } from '../../shared/config/media'
import { resolveMediaUrl } from '../../shared/lib/api'
import { getYouTubeThumbnailUrl } from '../../shared/lib/youtube'
import { formatDate } from '../../shared/lib/format'
import type { NewsDto } from '../../shared/types/api'
import { cn } from '../../shared/lib/cn'

export function ArticleCard({
  item,
  variant = 'grid',
}: {
  item: NewsDto
  variant?: 'lead' | 'rail' | 'grid'
  onOpen?: (item: NewsDto) => void
}) {
  const { t, i18n } = useTranslation()
  const rubric = RUBRICS.find((r) => r.slug === item.rubric)
  const ytThumb = getYouTubeThumbnailUrl(item.youtubeUrl)
  const fallbackPhoto = ytThumb || photoForTone(item.coverTone)
  const photo = resolveMediaUrl(item.imageUrl) || fallbackPhoto
  const handleImgError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const img = e.currentTarget
    if (img.dataset.fallbackApplied === '1') return
    img.dataset.fallbackApplied = '1'
    img.src = fallbackPhoto
  }
  const label = rubric ? t(rubric.navKey) : item.rubric
  const isVideo = Boolean(item.youtubeUrl)
  const articleUrl = `/lire/${item.slug}`

  if (variant === 'lead') {
    return (
      <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-base-300/80 bg-base-100 p-4 transition-all duration-300 hover:border-teal/50 hover:shadow-xl sm:p-5">
        <Link to={articleUrl} className="block overflow-hidden rounded-xl bg-ink">
          <div className="relative aspect-[16/10] overflow-hidden">
            <img
              src={photo}
              alt={item.title}
              onError={handleImgError}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
            <div className="absolute bottom-3 left-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-teal px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-ink shadow-sm">
                {label}
              </span>
              {isVideo && (
                <span className="flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-sm">
                  <svg viewBox="0 0 24 24" className="h-3 w-3 fill-current">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  <span>Vidéo</span>
                </span>
              )}
            </div>
            {isVideo && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-600/90 text-white shadow-2xl backdrop-blur-sm transition duration-300 group-hover:scale-110 group-hover:bg-red-600">
                  <svg className="ml-1 h-6 w-6 fill-current" viewBox="0 0 24 24">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                </div>
              </div>
            )}
          </div>
        </Link>

        <div className="flex flex-1 flex-col pt-5">
          <h3 className="font-display text-2xl font-bold leading-snug tracking-tight text-ink transition-colors group-hover:text-teal-deep sm:text-3xl">
            <Link to={articleUrl}>{item.title}</Link>
          </h3>
          <p className="mt-3 flex-1 text-sm leading-relaxed text-neutral/75 sm:text-base">{item.excerpt}</p>
          <div className="mt-5 flex items-center justify-between border-t border-base-200 pt-4">
            <span className="text-xs font-medium text-neutral/60">
              {item.author} · {formatDate(item.publishedAt, i18n.language)}
            </span>
            <Link
              to={articleUrl}
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-teal-deep transition-transform group-hover:translate-x-1"
            >
              <span>Lire l'article</span>
              <span>→</span>
            </Link>
          </div>
        </div>
      </article>
    )
  }

  if (variant === 'rail') {
    return (
      <article className="group flex gap-4 py-4 first:pt-0 last:pb-0 transition-colors">
        <Link
          to={articleUrl}
          className="relative h-24 w-32 shrink-0 overflow-hidden rounded-xl bg-ink shadow-sm"
        >
          <img
            src={photo}
            alt={item.title}
            onError={handleImgError}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          {isVideo && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/25">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-red-600 text-white shadow">
                <svg className="ml-0.5 h-3.5 w-3.5 fill-current" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            </div>
          )}
        </Link>
        <div className="flex min-w-0 flex-1 flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-widest text-teal-deep">{label}</span>
              {isVideo && <span className="text-[10px] font-bold text-red-600">· Vidéo</span>}
            </div>
            <h3 className="font-display mt-1 text-sm font-bold leading-snug text-ink transition-colors group-hover:text-teal-deep sm:text-base">
              <Link to={articleUrl} className="line-clamp-2">
                {item.title}
              </Link>
            </h3>
          </div>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-[11px] text-neutral/55">{formatDate(item.publishedAt, i18n.language)}</span>
            <Link
              to={articleUrl}
              className="text-[11px] font-bold uppercase tracking-wider text-teal-deep hover:text-teal transition"
            >
              Lire →
            </Link>
          </div>
        </div>
      </article>
    )
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-base-300/80 bg-base-100 p-4 transition-all duration-300 hover:border-teal/50 hover:shadow-lg">
      <Link to={articleUrl} className="block overflow-hidden rounded-xl bg-ink">
        <div className="relative aspect-[16/10] overflow-hidden">
          <img
            src={photo}
            alt={item.title}
            onError={handleImgError}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          {isVideo && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/35 transition">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-red-600/90 text-white shadow-lg transition duration-300 group-hover:scale-110 group-hover:bg-red-600">
                <svg className="ml-0.5 h-5 w-5 fill-current" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            </div>
          )}
          <div className="absolute top-2.5 right-2.5">
            {isVideo && (
              <span className="rounded-full bg-black/75 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-red-400 backdrop-blur-sm">
                YouTube
              </span>
            )}
          </div>
        </div>
      </Link>

      <div className="flex flex-1 flex-col pt-3.5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-bold uppercase tracking-widest text-teal-deep">{label}</span>
          <span className="text-[11px] text-neutral/50">{formatDate(item.publishedAt, i18n.language)}</span>
        </div>

        <h3 className={cn('font-display mt-2 font-bold leading-snug text-ink transition-colors group-hover:text-teal-deep', 'text-lg sm:text-xl')}>
          <Link to={articleUrl} className="line-clamp-2">
            {item.title}
          </Link>
        </h3>

        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-neutral/70">{item.excerpt}</p>

        <div className="mt-4 flex items-center justify-between border-t border-base-200 pt-3">
          <span className="text-xs text-neutral/50">{item.author}</span>
          <Link
            to={articleUrl}
            className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-teal-deep transition-transform group-hover:translate-x-1"
          >
            <span>Lire</span>
            <span>→</span>
          </Link>
        </div>
      </div>
    </article>
  )
}
