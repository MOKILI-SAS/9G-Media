import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ServiceDto } from '../../shared/types/api'

export function ServiceCard({ service }: { service: ServiceDto }) {
  const { t } = useTranslation()
  return (
    <article className="flex h-full flex-col border-t-2 border-teal bg-white p-6 shadow-[0_1px_0_rgba(4,28,28,0.06)]">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral/45">
          {service.isActive ? t('services.active') : t('services.soon')}
        </span>
      </div>
      <h3 className="font-display mt-4 text-xl font-semibold text-ink">{service.title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-neutral/70">{service.summary}</p>
      <Link
        to={`/services/${service.slug}`}
        className="mt-6 inline-flex text-sm font-semibold text-teal-deep hover:underline"
      >
        {t('services.directLink')} · {service.ctaLabel} →
      </Link>
    </article>
  )
}
