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
}: {
  item: NewsDto
  variant?: 'lead' | 'rail' | 'grid'
}) {
  const { t, i18n } = useTranslation()
  const rubric = RUBRICS.find((r) => r.slug === item.rubric)
  const photo = photoForTone(item.coverTone)
  const label = rubric ? t(rubric.navKey) : item.rubric

  if (variant === 'lead') {
    return (
      <article className="flex h-full flex-col">
        <Link to={`/lire/${item.slug}`} className="group block">
          <div className="relative aspect-[16/10] overflow-hidden bg-ink">
            <img src={photo} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
            <span className="absolute bottom-3 left-3 bg-teal px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-ink">
              {label}
            </span>
          </div>
          <h3 className="font-display mt-4 text-2xl font-semibold leading-snug text-ink group-hover:text-teal-deep lg:text-[1.85rem]">
            {item.title}
          </h3>
        </Link>
        <p className="mt-3 flex-1 text-[15px] leading-relaxed text-neutral/70">{item.excerpt}</p>
        <p className="mt-4 text-xs uppercase tracking-wide text-neutral/45">
          {item.author} · {formatDate(item.publishedAt, i18n.language)}
        </p>
      </article>
    )
  }

  if (variant === 'rail') {
    return (
      <article className="flex gap-4 py-4 first:pt-0 last:pb-0">
        <Link to={`/lire/${item.slug}`} className="relative h-[5.5rem] w-[7.5rem] shrink-0 overflow-hidden bg-ink">
          <img src={photo} alt="" className="h-full w-full object-cover" />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-teal">{label}</p>
          <h3 className="font-display mt-1 text-[15px] font-semibold leading-snug text-ink">
            <Link to={`/lire/${item.slug}`} className="hover:text-teal-deep">
              {item.title}
            </Link>
          </h3>
          <p className="mt-1 text-[11px] uppercase tracking-wide text-neutral/45">{formatDate(item.publishedAt, i18n.language)}</p>
        </div>
      </article>
    )
  }

  return (
    <article className="flex h-full flex-col">
      <Link to={`/lire/${item.slug}`} className="group block">
        <div className="relative aspect-[16/10] overflow-hidden bg-ink">
          <img src={photo} alt="" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
        </div>
        <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.16em] text-teal">{label}</p>
        <h3 className={cn('font-display mt-1.5 font-semibold leading-snug text-ink group-hover:text-teal-deep', 'text-lg')}>
          {item.title}
        </h3>
      </Link>
      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-neutral/70">{item.excerpt}</p>
      <p className="mt-3 text-xs uppercase tracking-wide text-neutral/45">{formatDate(item.publishedAt, i18n.language)}</p>
    </article>
  )
}
