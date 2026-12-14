import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { ServiceCard } from '../features/services/ServiceCard'
import { BookingModal } from '../features/booking/BookingModal'
import { fetchServices } from '../shared/lib/api'
import { usePageSeo } from '../shared/lib/seo'
import type { ServiceDto } from '../shared/types/api'
import { Container, EmptyState, ErrorState, PageHero, Section, Spinner } from '../shared/ui/Section'

export function ServicesPage() {
  const { t, i18n } = useTranslation()
  usePageSeo({
    title: `${t('services.title')} — 9G MÉDIA`,
    description: t('services.lead'),
    path: '/services',
  })
  const query = useQuery({ queryKey: ['services', i18n.language], queryFn: fetchServices })
  const [selectedService, setSelectedService] = useState<ServiceDto | null>(null)

  return (
    <>
      <PageHero kicker={t('services.kicker')} title={t('services.title')} lead={t('services.lead')} />
      <Section>
        <Container>
          {query.isLoading ? <Spinner label={t('common.loading')} /> : null}
          {query.isError ? (
            <ErrorState message={t('common.error')} onRetry={() => void query.refetch()} retryLabel={t('common.retry')} />
          ) : null}
          {query.data && query.data.length === 0 ? <EmptyState title={t('services.empty')} /> : null}
          {query.data ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {query.data.map((s) => (
                <ServiceCard key={s.id} service={s} onBook={(service) => setSelectedService(service)} />
              ))}
            </div>
          ) : null}
        </Container>
      </Section>

      <BookingModal
        isOpen={Boolean(selectedService)}
        service={selectedService}
        onClose={() => setSelectedService(null)}
      />
    </>
  )
}
