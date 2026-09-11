import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { ServiceDto } from '../../shared/types/api'

export function ServiceCard({
  service,
  onBook,
}: {
  service: ServiceDto
  onBook?: (service: ServiceDto) => void
}) {
  const { t } = useTranslation()
  return (
    <article className="flex h-full flex-col rounded-xl border border-base-300 bg-white p-6 shadow-sm hover:shadow-md transition">
      <div className="flex items-center justify-between gap-3">
        <span className="rounded bg-teal/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal-deep">
          {service.isActive ? t('services.active') : t('services.soon')}
        </span>
      </div>
      <h3 className="font-display mt-3 text-xl font-bold text-ink">{service.title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-neutral/70">{service.summary}</p>
      
      <div className="mt-6 flex flex-col gap-2">
        <button
          type="button"
          onClick={() => {
            if (onBook) onBook(service)
            else window.location.href = `/services/${service.slug}`
          }}
          className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-teal px-4 text-sm font-bold text-ink shadow-sm hover:bg-teal-light transition"
        >
          Réserver
        </button>
        <Link
          to={`/services/${service.slug}`}
          className="text-center text-xs font-semibold text-neutral/60 hover:text-teal-deep hover:underline py-1"
        >
          Détails & Tarification →
        </Link>
      </div>
    </article>
  )
}
